import {
	selectRoundDifficulty,
	selectPlayerPlacement,
	selectIsPlayerInGame,
	selectPlayersInMatch,
	selectEventCooldown,
	selectReadyPlayers,
	selectTotalPlayers,
	selectStateTimer,
	selectRoundPhase,
} from "shared/store/round/round-selector";
import { MINIMUM_PLAYERS_REQUIRED, INTERMISSION_TIME, PART_SIZE } from "shared/constants/game";
import { OnPlayerUnready, OnPlayerReady, OnPlayerLeave, OnPlayerDied } from "server/hooks";
import { selectLoadedPlayers } from "server/store/server/server-selectors";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { playerNameToPlayer } from "shared/utils/playerutil";
import { EventService } from "server/services/event-service";
import { calculateLuckMultiplier } from "shared/utils/math";
import { PartService } from "server/services/part-service";
import { Constructor } from "@flamework/core/out/utility";
import { PlayerPart } from "shared/classes/player-part";
import { Service, OnStart } from "@flamework/core";
import { shuffle } from "shared/utils/table";
import { Players } from "@rbxts/services";
import { remotes } from "shared/remotes";
import { store } from "server/store";
import { Trove } from "@rbxts/trove";

@Service()
export class RoundService implements OnPlayerUnready, OnPlayerReady, OnPlayerLeave, OnPlayerDied, OnStart {
	constructor(
		private partService: PartService,
		private eventService: EventService,
	) {}

	onStart() {
		const {
			resetPlayersInMatch: resetPlayersInGame,
			addPlayerToMatch: addPlayerToGame,
			setEventCooldown,
			setTotalPlayers,
			resetPlacements,
			tickStopwatch,
			resetReadyUp,
			changePhase,
			tickTimer,
			setTimer,
		} = store;

		store.subscribe(selectRoundDifficulty(), (difficulty) => {
			if (!difficulty) return;
			switch (difficulty) {
				case "Intense":
					setEventCooldown(2);
					break;
				case "Normal":
					setEventCooldown(5);
					break;
				case "Hard":
					setEventCooldown(3);
					break;
				case "???":
					setEventCooldown(1);
					break;
				default:
					break;
			}
		});

		while (true) {
			new Promise<void>((resolve) => {
				changePhase("Intermission");
				resolve();
			})
				.andThenCall(waitForEnoughPlayers)
				.andThen(() => {
					setTimer(INTERMISSION_TIME);
				})
				.andThen(() => {
					// Wait for countdown, or wait for all players to be ready.
					return Promise.any([
						createCountdownPromise(tickTimer, () => store.getState(selectStateTimer) === -1, 1),
						waitForPlayersToBeReady(),
					]);
				})
				.andThen(() => {
					const loadedPlayers = store.getState(selectLoadedPlayers);

					if (loadedPlayers.size() >= MINIMUM_PLAYERS_REQUIRED) {
						return Promise.reject("Not enough players");
					}
					resetReadyUp();
					resetPlayersInGame();
					resetPlacements();

					changePhase("Pregame");
					setEventCooldown(5);

					this.partService.resetParts();
					this.partService.setCenterPart();

					const players = store.getState(selectLoadedPlayers);

					// const playerCount = Players.GetPlayers().size();
					const playerCount = players.size();

					// for (const player of Players.GetPlayers()) {
					for (const player of players) {
						this.partService.iteratePartGrid(playerCount);
						addPlayerToGame(player.Name);
					}
					setTotalPlayers(playerCount);
					for (let index = 0; index < playerCount; index++) {
						// const player = Players.GetPlayers()[index];
						const player = players[index];

						assert(
							player,
							"PLAYER SHOULD NOT BE UNDEFINED IN ANY CASE, unless of a frame perfect timing... uhh i think lol",
						);

						const character = player.Character || player.CharacterAdded.Wait()[0];

						const targetPart = this.partService.getParts()[index];
						this.partService.setPartOwnerIndex(index, player);
						character.PivotTo(targetPart.model.PrimaryPart!.CFrame.add(new Vector3(0, PART_SIZE.Y + 3, 0)));
					}
				})
				.andThen(() => {
					setTimer(5);
					return createCountdownPromise(tickTimer, () => store.getState(selectStateTimer) === -1, 1);
				})
				.andThen(() => {
					changePhase("Started");
					setTimer(0);
					return Promise.any([
						waitForLastManStanding(),
						createEventExecutor(this.eventService, this.partService),
						createCountdownPromise(tickStopwatch, () => false, 1),
					]);
				})
				.andThen(() => {
					this.eventService.stopAllEvents();
					const winner = store.getState(selectPlayersInMatch);
					const winnerPlayer = playerNameToPlayer(winner[0]);
					store.addPlacement(tostring(winnerPlayer?.UserId));
					print(`${winnerPlayer?.Name} won`);
					remotes.gui.openLeaderboard.fireAll();
					if (winnerPlayer) {
						this.rewardPlayer(winnerPlayer);
					}
				})
				.catch((reason) => {
					warn(reason);
				})
				.await();
		}
	}
	onPlayerReady(player: Player): void {
		store.playerReady(player.Name);
		print(`${player.Name} is ready`);
	}

	onPlayerUnready(player: Player): void {
		store.playerUnready(player.Name);
		print(`${player.Name} is unready`);
	}

	onPlayerLeave(player: Player): void {
		store.removeFromMatch(player.Name);
	}
	onPlayerDied(player: Player): void {
		if (!store.getState(selectIsPlayerInGame(player.Name))) return;

		store.removeFromMatch(player.Name);
		store.addPlacement(tostring(player.UserId));
		this.rewardPlayer(player);
	}

	rewardPlayer(player: Player) {
		const baseBits = 1000;
		const baseXp = 250;

		const placement = store.getState(selectPlayerPlacement(tostring(player.UserId)));
		const playersInRound = store.getState(selectTotalPlayers);
		if (placement === -1) return;

		const playerName = player.Name;
		const luck = calculateLuckMultiplier(playersInRound, placement);
		store.addBalance(playerName, "bits", baseBits * luck);
		store.addXp(playerName, baseXp * luck);
	}
}

function createCountdownPromise(
	tickFn: () => void,
	checkConditionFn: () => boolean,
	tickInterval: number = 1,
	whenTicked: () => void = () => {},
): Promise<void> {
	return new Promise<void>((resolve, _, onCancel) => {
		const trove = new Trove();
		function tickAndCheck(ticked: number = 0): void {
			if (ticked !== 0) {
				tickFn();
				whenTicked();
			}
			trove.clean();

			if (checkConditionFn()) {
				resolve();
			} else {
				trove.addPromise(Promise.delay(tickInterval).andThen(() => tickAndCheck(ticked + 1)));
			}
		}

		onCancel(() => {
			trove.clean();
		});

		tickAndCheck();
	});
}

function waitForEnoughPlayers() {
	return new Promise<void>((resolve, reject, onCancel) => {
		const trove = new Trove();
		function validate() {
			const players = store.getState(selectLoadedPlayers);

			if (players.size() >= MINIMUM_PLAYERS_REQUIRED) {
				resolve();
				trove.clean();
			}
			return;
		}

		validate();

		trove.add(
			store.subscribe(selectLoadedPlayers, () => {
				validate();
			}),
		);

		onCancel(() => {
			trove.clean();
		});
	});
}

function createEventExecutor(eventService: EventService, partService: PartService): Promise<void> {
	return new Promise<void>((resolve, reject, onCancel) => {
		let primaryDisaster: Constructor<Disaster> | undefined;
		let secondaryDisaster: Constructor<Disaster> | undefined;

		let primaryNextInfo: DisasterGameInfo | undefined;
		let secondaryNextInfo: DisasterGameInfo | undefined;

		const trove = new Trove();

		function tickAndCheck(): void {
			trove.clean();
			const disasterCooldown = store.getState(selectEventCooldown);
			const roundPhase = store.getState(selectRoundPhase);
			const playersInMatch = store.getState(selectPlayersInMatch);

			if (primaryDisaster && primaryNextInfo) {
				eventService.executeEvent(primaryNextInfo, primaryDisaster);
				if (roundPhase === "Started") {
					for (const playerName of playersInMatch) {
						store.addCharge(playerName, 1);
					}
				}
			}

			if (secondaryDisaster && secondaryNextInfo) {
				eventService.executeEvent(secondaryNextInfo, secondaryDisaster);
			}

			const primaryDisasterConstructor = eventService.getRandomDisaster({
				playersInGame: partService.getParts(),
			});

			if (!primaryDisasterConstructor) {
				primaryDisaster = undefined;
				primaryNextInfo = undefined;
				trove.addPromise(Promise.delay(disasterCooldown).andThenCall(tickAndCheck));
				return;
			}

			const primaryConstructedDisaster = new primaryDisasterConstructor();

			const secondaryDisasterConstructor = eventService.getRandomDisaster(
				{
					playersInGame: partService.getParts(),
				},
				"secondary",
			);

			if (!secondaryDisasterConstructor) {
				secondaryDisaster = undefined;
				secondaryNextInfo = undefined;
				return;
			}

			const secondaryConstructedDisaster = new secondaryDisasterConstructor();

			const allParts = partService.getParts();

			const partsWithModel = partService
				.getParts()
				.mapFiltered((part) => (part.model === undefined ? undefined : part));

			const partsWithPlayer = partService.getParts().mapFiltered((part) => {
				const playerName = part.playerName;
				const isInMatch = playersInMatch.some((playerInMatch) => playerInMatch === playerName);
				return isInMatch ? part : undefined;
			});

			function getPlayerPartCompatibleWithDisaster(disaster: Disaster): PlayerPart[] {
				if (disaster.affectionType === "part") {
					const affectCount = math.random(
						disaster.minAffectAmount,
						math.clamp(
							partsWithModel.size(),
							disaster.minAffectAmount,
							disaster.maxAffectAmount === 0 ? math.huge : disaster.maxAffectAmount,
						),
					);
					return shuffle(partsWithModel).filter((_, i) => i < affectCount);
				} else if (disaster.affectionType === "player") {
					const affectCount = math.random(
						disaster.minAffectAmount,
						math.clamp(
							playersInMatch.size(),
							disaster.minAffectAmount,
							disaster.maxAffectAmount === 0 ? math.huge : disaster.maxAffectAmount,
						),
					);
					return shuffle(partsWithPlayer).filter((_, i) => i < affectCount);
				} else {
					return shuffle(allParts).filter((_, i) => i < 1);
				}
			}

			primaryDisaster = primaryDisasterConstructor;
			secondaryDisaster = secondaryDisasterConstructor;
			primaryNextInfo = new DisasterGameInfo(getPlayerPartCompatibleWithDisaster(primaryConstructedDisaster), allParts);
			secondaryNextInfo = new DisasterGameInfo(
				getPlayerPartCompatibleWithDisaster(secondaryConstructedDisaster),
				allParts,
			);

			for (const playerName of store.getState(selectPlayersInMatch)) {
				const player = playerNameToPlayer(playerName);
				if (!player) continue;

				task.spawn(() => {
					if (primaryNextInfo) {
						remotes.round.disasterNotification(player, {
							message: primaryConstructedDisaster.message(primaryNextInfo),
							name: primaryConstructedDisaster.name,
							cooldown: disasterCooldown,
						});
					}

					task.wait(0.25);
					if (secondaryNextInfo) {
						remotes.round.disasterNotification(player, {
							message: secondaryConstructedDisaster.message(secondaryNextInfo),
							name: secondaryConstructedDisaster.name,
							cooldown: disasterCooldown,
						});
					}
				});
			}

			trove.addPromise(Promise.delay(disasterCooldown).andThenCall(tickAndCheck));
		}

		onCancel(() => {
			trove.clean();
			resolve();
		});

		tickAndCheck();
	});
}

function waitForPlayersToBeReady() {
	return new Promise<void>((resolve, _, onCancel) => {
		const trove = new Trove();

		function validate(readyPlayers: Array<string>) {
			if (readyPlayers.size() >= Players.GetChildren().size()) {
				resolve();
				trove.clean();
			}
		}

		trove.add(
			store.subscribe(selectReadyPlayers, (readyPlayers) => {
				validate(readyPlayers);
			}),
		);

		onCancel(() => {
			trove.clean();
		});
	});
}

function waitForLastManStanding() {
	return new Promise<void>((resolve, _, onCancel) => {
		const trove = new Trove();

		function validate(players: Array<string>) {
			if (players.size() <= 1) {
				resolve();
				trove.clean();
			}
			return;
		}

		trove.add(
			store.subscribe(selectPlayersInMatch, (playersInGame) => {
				validate(playersInGame);
			}),
		);

		onCancel(() => {
			trove.clean();
		});
		validate(store.getState(selectPlayersInMatch));
	});
}

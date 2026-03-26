import { getMatchPlayersWithProximityWeight, getClosestMatchPlayerToPoint } from "server/utils/arena";
import { ReplicatedStorage, HttpService, RunService, Workspace } from "@rbxts/services";
import { selectPlayersInMatch } from "shared/store/round/round-selector";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { playerNameToPlayer } from "shared/utils/playerutil";
import { getRandomArenaPosition } from "shared/utils/arena";
import { tweenModel, playSound } from "shared/utils/object";
import { PlayerPart } from "shared/classes/player-part";
import { extractMapKeys } from "shared/utils/table";
import { sounds } from "shared/constants/sounds";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";
import { store } from "server/store";
import Make from "@rbxts/make";

export class BlackHoleDisaster extends Disaster {
	public name: string = "Black Hole";
	public description: string =
		"A black hole spawns, and starts pulling everyone in its range. Disappears when it sucks up someone.";

	public affectionType: "player" | "global" | "part" = "global";
	trove: Trove = new Trove();

	uuid: string = HttpService.GenerateGUID(false);
	maxPullDistance = 89;
	public limit: number = 1;

	public execute(affectedPart: PlayerPart, gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		return new Promise<Disaster>((resolve, _reject, onCancel) => {
			const blackHoleModel = this.trove.clone(ReplicatedStorage.Assets["Black Hole"]);
			blackHoleModel.ScaleTo(0.01);
			const blackHoleAttachment = Make("Attachment", {
				Parent: blackHoleModel.Blob,
			});

			const randomPosition = getRandomArenaPosition();
			blackHoleModel.PivotTo(new CFrame(randomPosition.X, 32, randomPosition.Z));

			blackHoleModel.Parent = Workspace;

			const getAlignPosition = (player: Player) => {
				const character = player.Character;
				if (!character) return;

				const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart;
				if (!hrp) return;

				const rootAttachment = hrp.FindFirstChild("RootAttachment") as Attachment;
				if (!rootAttachment) return;

				const alignPosition = hrp.FindFirstChild(this.uuid) as AlignPosition;
				if (alignPosition === undefined) return;
				return alignPosition;
			};

			const createAlignPosition = (player: Player) => {
				const character = player.Character;
				if (!character) return;

				const hrp = character.FindFirstChild("HumanoidRootPart") as BasePart;
				if (!hrp) return;

				const rootAttachment = hrp.FindFirstChild("RootAttachment") as Attachment;
				if (!rootAttachment) return;

				return Make("AlignPosition", {
					Attachment1: blackHoleAttachment,
					Attachment0: rootAttachment,
					Responsiveness: 30,
					Name: this.uuid,
					MaxForce: 0,
					Parent: hrp,
				});
			};

			playSound(blackHoleModel, sounds.blackHoleExpansion);

			this.trove.addPromise(
				tweenModel(blackHoleModel, { tweenType: "scale", time: 7 }, 1).andThenReturn(
					new Promise<void>((resolve, reject, onCancel) => {
						const sound = Make("Sound", {
							SoundId: sounds.blackHoleAmbient,
							Parent: blackHoleModel,
							Looped: true,
						});
						sound.Play();

						const blackHolePosition = blackHoleModel.GetPivot().Position;

						const subTrove = new Trove();

						for (const playerName of store.getState(selectPlayersInMatch)) {
							const player = playerNameToPlayer(playerName);
							if (!player) continue;
							const normalizedDistance = 1 - math.clamp(player.DistanceFromCharacter(blackHolePosition) / 89, 0, 1);

							remotes.effects.shake.fireAll("tremor", normalizedDistance);
						}

						const targetFps = 5;
						const targetDelta = 1 / targetFps;
						let accumulator = 0;
						subTrove.add(
							RunService.Heartbeat.Connect((dt) => {
								const blackHolePosition = blackHoleModel.GetPivot().Position;
								const [closestPlayer, _] = getClosestMatchPlayerToPoint(blackHolePosition);
								if (closestPlayer !== undefined) {
									const character = closestPlayer.Character;
									if (character) {
										blackHoleModel.PivotTo(
											new CFrame(blackHolePosition.Lerp(character.GetPivot().Position, 0.01 * dt)),
										);
									}
								}

								accumulator += dt;
								if (accumulator < targetDelta) return;
								accumulator -= targetDelta;

								const playersInBlackHoleRange = getMatchPlayersWithProximityWeight(
									blackHolePosition,
									this.maxPullDistance,
								);
								for (const [player, normalizedDistance] of playersInBlackHoleRange) {
									const alignPosition = getAlignPosition(player) ?? createAlignPosition(player);
									if (!alignPosition) continue;

									if (normalizedDistance > 0.95) {
										const character = player.Character;
										if (!character) continue;

										const humanoid = character.FindFirstChildOfClass("Humanoid");
										if (!humanoid) continue;
										humanoid.TakeDamage(humanoid.MaxHealth);
										subTrove.clean();
										resolve();
									}
									alignPosition.MaxForce = math.pow(90000, normalizedDistance);
								}

								const playersInMatch = store.getState(selectPlayersInMatch);

								for (const playerInMatch of playersInMatch) {
									const players = extractMapKeys(playersInBlackHoleRange);
									if (players.some((inRangePlayer) => inRangePlayer.Name === playerInMatch)) {
										continue;
									}

									const player = playerNameToPlayer(playerInMatch);
									if (!player) continue;
									const alignPosition = getAlignPosition(player);
									if (!alignPosition) continue;
									alignPosition.MaxForce = 0;
								}
							}),
						);
						onCancel(() => {
							subTrove.clean();
						});
					})
						.andThenCall(tweenModel, blackHoleModel, { tweenType: "scale", time: 4 }, 0.01)
						.andThenCall(resolve, this),
				),
			);

			onCancel(cleanupFn);
		});
	}

	public cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		return `A totally safe black hole will spawn.`;
	}
}

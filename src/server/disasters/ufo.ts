import { fadeOutModel, fadeInModel, tweenModel, hideModel, playSound } from "shared/utils/object";
import { getMatchPlayersWithProximityWeight } from "server/utils/arena";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { formatPlateNumber } from "shared/utils/formatting";
import { processBoundingBox } from "shared/utils/hitboxes";
import { PlayerPart } from "shared/classes/player-part";
import { sounds } from "shared/constants/sounds";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";
import { store } from "server/store";

export class UfoDisaster extends Disaster {
	public name: string = "Ufo";
	public description: string = "A ufo descends above your part and fires a laser beam.";

	public affectionType: "player" | "global" | "part" = "part";

	trove: Trove = new Trove();
	screenShakeDistance = 46;

	public execute(affectedPart: PlayerPart, _gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		return new Promise<Disaster>((resolve, _, onCancel) => {
			const partModel = affectedPart.model;
			if (!partModel) {
				resolve(this);
				return;
			}

			const randomXOffset = math.random(-15, 15);
			const randomZOffset = math.random(-15, 15);

			const ufoModel = this.trove.clone(ReplicatedStorage.Assets.Ufo);
			ufoModel.Beam.BeamEmitter.Enabled = false;
			ufoModel.GroundParticles.White.Enabled = false;
			ufoModel.GroundParticles.Black.Enabled = false;

			const startingPosition = partModel.GetPivot().add(new Vector3(randomXOffset, 48, randomZOffset));
			const invertedStartingPosition = new CFrame(
				startingPosition.Position.sub(new Vector3(randomXOffset, 0, randomZOffset)),
			);

			ufoModel.PivotTo(startingPosition);
			ufoModel.Parent = Workspace;
			hideModel(ufoModel);

			const goalCframe = partModel.GetPivot().add(new Vector3(0, 28, 0));

			playSound(ufoModel, sounds.metalWoosh);
			Promise.delay(0.5)
				.andThenCall(fadeInModel, ufoModel, 1)
				.andThenCall(
					tweenModel,
					ufoModel,
					{
						tweenType: "cframe",
						time: 1,
					},
					new CFrame(goalCframe.Position),
				)

				.andThen(() => {
					ufoModel.Beam.BeamEmitter.Enabled = true;
				})
				.andThenCall(Promise.delay, 0.3)
				.andThen(() => {
					playSound(goalCframe.Position, sounds.laserBeam);
					const playersInRange = getMatchPlayersWithProximityWeight(goalCframe.Position, this.screenShakeDistance);
					for (const [player, distance] of playersInRange) {
						remotes.effects.shake(player, "beam", distance);
					}

					ufoModel.GroundParticles.White.Enabled = true;
					ufoModel.GroundParticles.Black.Enabled = true;
				})
				.andThenReturn(
					new Promise<void>((resolve, _reject, onCancel) => {
						let cancel = false;
						onCancel(() => (cancel = true));
						for (const _i of $range(1, 30)) {
							processBoundingBox(
								ufoModel.GetPivot().add(new Vector3(0, -15, 0)),
								new Vector3(8, 28, 8),
								(character) => {
									const humanoid = character.FindFirstChildOfClass("Humanoid");
									if (!humanoid) return;
									humanoid.TakeDamage(2);
								},
							);
							store.damagePart(affectedPart.playerName, 0.1);
							if (cancel) {
								break;
							}
							task.wait(0.1);
						}
						resolve();
					}),
				)
				.andThen(() => {
					ufoModel.Beam.BeamEmitter.Enabled = false;
					ufoModel.GroundParticles.White.Enabled = false;
					ufoModel.GroundParticles.Black.Enabled = false;
				})
				.andThenCall(Promise.delay, 1)
				.andThen(() => {
					fadeOutModel(ufoModel);
				})
				.andThenCall(
					tweenModel,
					ufoModel,
					{
						tweenType: "cframe",
						time: 2,
					},
					invertedStartingPosition,
				)
				.andThen(() => {
					resolve(this);
				});

			onCancel(cleanupFn);
		});
	}

	public cleanUp(_affectedPart: PlayerPart, _gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		const affectedSize = gameInfo.affectedPlayerParts.size();
		return `${formatPlateNumber(affectedSize)} will get blasted by ${affectedSize === 1 ? "a ufo" : "ufos"}!`;
	}
}

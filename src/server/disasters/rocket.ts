import { fadeInModel, tweenModel, hideModel, playSound } from "shared/utils/object";
import { getMatchPlayersWithProximityWeight } from "server/utils/arena";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { formatPlateNumber } from "shared/utils/formatting";
import { PlayerPart } from "shared/classes/player-part";
import { sounds } from "shared/constants/sounds";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";
import { store } from "server/store";

export class RocketDisaster extends Disaster {
	public name: string = "Rocket";
	public description: string = "it goes: rocket!";

	public affectionType: "player" | "global" | "part" = "part";
	trove: Trove = new Trove();

	screenShakeDistance = 86;
	explosionDistance = 54;
	explosionDamageAtCenter = 20;
	public maxAffectAmount: number = 3;

	public limit: number = 1;

	public execute(affectedPart: PlayerPart, _: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		return new Promise<Disaster>((resolve, _, onCancel) => {
			const partModel = affectedPart.model;
			if (!partModel) {
				resolve(this);
				return;
			}
			const partPosition = partModel.GetPivot().Position;

			const rocketModel = this.trove.clone(ReplicatedStorage.Assets.Rocket);
			const [_rotation, size] = rocketModel.GetBoundingBox();
			rocketModel.Thrusters.Attachment.Fire.Enabled = false;
			rocketModel.Thrusters.Attachment.Smoke.Enabled = false;

			const randomXOffset = math.random(-90, 90);
			const randomZOffset = math.random(-90, 90);

			const Y_POSITION = 500;

			const offsetPosition = new Vector3(
				partPosition.X + randomXOffset,
				partPosition.Y + Y_POSITION,
				partPosition.Z + randomZOffset,
			);

			const startingPosition = CFrame.lookAt(offsetPosition, partPosition);
			rocketModel.PivotTo(startingPosition);
			rocketModel.Parent = Workspace;

			const endPosition = startingPosition.sub(new Vector3(randomXOffset, Y_POSITION - size.Z / 2, randomZOffset));

			hideModel(rocketModel);

			this.trove.addPromise(
				Promise.delay(0.5)
					.andThenCall(fadeInModel, rocketModel, 1)
					.andThen(() => {
						rocketModel.Thrusters.Attachment.Fire.Enabled = true;
						rocketModel.Thrusters.Attachment.Smoke.Enabled = true;
					})
					.andThenCall(
						tweenModel,
						rocketModel,
						{
							tweenType: "cframe",
							linear: true,
							time: 3,
						},
						endPosition,
					)
					.andThen(() => {
						playSound(partPosition, sounds.explosion);
						hideModel(rocketModel);
						remotes.effects.spawn.fireAll({
							position: partPosition,
							id: "explosion",
							duration: 1,
							size: 3,
						});

						const playersInRange = getMatchPlayersWithProximityWeight(partPosition, this.screenShakeDistance);
						for (const [player, distance] of playersInRange) {
							remotes.effects.shake(player, "explosion", distance);

							const character = player.Character;
							if (!character) continue;

							const humanoid = character.FindFirstChildOfClass("Humanoid") as Humanoid;
							if (!humanoid) return;

							humanoid.TakeDamage(this.explosionDamageAtCenter * distance);
						}
						store.damagePart(affectedPart.playerName, 10);
						resolve(this);
					}),
			);

			onCancel(cleanupFn);
		});
	}

	public cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		const affectedSize = gameInfo.affectedPlayerParts.size();
		return `${formatPlateNumber(affectedSize)} will get a rocket launched at it. Just stay calm!`;
	}
}

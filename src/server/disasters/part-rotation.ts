import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { formatPlateNumber } from "shared/utils/formatting";
import { PlayerPart } from "shared/classes/player-part";
import { tweenModel } from "shared/utils/object";
import { Trove } from "@rbxts/trove";

export class PartRotationDisaster extends Disaster {
	public name: string = "Part Rotates";
	public description: string = "Your part rotates a little.";

	public affectionType: "player" | "global" | "part" = "part";
	trove: Trove = new Trove();

	public execute(affectedPart: PlayerPart, gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		return new Promise<Disaster>((resolve, _reject, onCancel) => {
			const partModel = affectedPart.model;
			tweenModel(
				partModel,
				{
					tweenType: "cframe",
					time: 0.5,
				},
				partModel
					.GetPivot()
					.mul(
						CFrame.Angles(
							math.rad(math.random(-15, 15)),
							math.rad(math.random(-15, 15)),
							math.rad(math.random(-15, 15)),
						),
					),
			);

			onCancel(cleanupFn);
			resolve(this);
		});
	}

	public cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		const affectedSize = gameInfo.affectedPlayerParts.size();
		return `${formatPlateNumber(affectedSize)} will get rotated!`;
	}
}

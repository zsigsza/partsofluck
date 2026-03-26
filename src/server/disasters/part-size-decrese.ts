import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { formatPlateNumber } from "shared/utils/formatting";
import { PlayerPart } from "shared/classes/player-part";
import { tweenModel } from "shared/utils/object";
import { Trove } from "@rbxts/trove";

export class PartSizeDecreaseDisaster extends Disaster {
	public name: string = "Part Size Decrease";
	public description: string = "Your part decreases in size.";

	public affectionType: "player" | "global" | "part" = "part";
	trove: Trove = new Trove();

	public execute(affectedPart: PlayerPart, gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		return new Promise<Disaster>((resolve, _reject, onCancel) => {
			const partModel = affectedPart.model;
			tweenModel(
				partModel,
				{
					tweenType: "scale",
					time: 0.5,
				},
				partModel.GetScale() - 0.25,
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
		return `${formatPlateNumber(affectedSize)} decrease in size.`;
	}
}

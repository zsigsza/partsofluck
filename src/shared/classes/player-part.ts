import { PART_SIZE, EPSILON } from "shared/constants/game";
import { Workspace } from "@rbxts/services";

export class PlayerPart {
	public playerName: string;

	public constructor(
		public model: Model,
		playerName: string,
	) {
		this.playerName = playerName;
		this.autoSetPrimaryPart();
	}

	/**
	 *
	 * @param model Expects a cloned model!
	 */
	public switchModel(model: Model) {
		model.PivotTo(this.model.PrimaryPart!.CFrame);
		model.Parent = Workspace;
		this.model.Destroy();
		this.model = model;
		this.autoSetPrimaryPart();
	}

	public autoSetPrimaryPart() {
		if (this.model.PrimaryPart !== undefined) return;
		for (const child of this.model.GetDescendants()) {
			if (!child.IsA("BasePart")) continue;
			if (!child.Size.FuzzyEq(PART_SIZE, EPSILON)) continue;
			this.model.PrimaryPart = child;
			break;
		}
	}
}

import { BaseComponent, Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";

@Component({
	tag: "Shop",
})
export class ShopComponent extends BaseComponent implements OnStart {
	prompt: ProximityPrompt;

	constructor() {
		super();
		this.prompt = new Instance("ProximityPrompt", this.instance);
		this.prompt.RequiresLineOfSight = false;
		this.prompt.MaxActivationDistance = 24;
	}

	onStart() {
		const trove = new Trove();
		this.prompt.ObjectText = "Arnold";
		this.prompt.ActionText = "Open Shop";

		trove.attachToInstance(this.instance);

		trove.add(
			this.prompt.Triggered.Connect((player) => {
				remotes.gui.openShop(player);
			}),
		);
	}
}

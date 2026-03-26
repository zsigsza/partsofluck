import { BaseComponent, Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";

@Component({
	tag: "taco",
})
export class TacoComponent extends BaseComponent<unknown, Tool> implements OnStart {
	trove: Trove = new Trove();
	onStart() {
		this.trove.attachToInstance(this.instance);
		this.trove.add(
			this.instance.Activated.Connect(() => {
				const character = this.instance.Parent;
				if (!character) return;
				if (!character.IsA("Model")) return;

				const humanoid = character.FindFirstChildOfClass("Humanoid") as Humanoid;
				if (!humanoid) return;

				humanoid.Health += 20;
				this.instance.Destroy();
			}),
		);
	}
}

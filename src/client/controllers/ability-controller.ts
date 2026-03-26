import { Controller, OnStart } from "@flamework/core";
import { Action } from "@rbxts/gamejoy/out/Actions";
import { Context } from "@rbxts/gamejoy";
import { remotes } from "shared/remotes";

@Controller()
export class AbilityController implements OnStart {
	context = new Context();

	abilityExecute = new Action("R");

	onStart() {
		this.context
			.Bind(this.abilityExecute, () => {
				remotes.ability.begin();
				print("press");
			})
			.BindEvent("onReleased", this.abilityExecute.Released, () => {
				remotes.ability.end();
				print("release");
			});
	}
}

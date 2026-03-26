import { Controller, Modding, OnStart } from "@flamework/core";
import { remotes } from "shared/remotes";
import { OnTween } from "client/hooks";

@Controller()
export class EffectsController implements OnStart {
	private readonly tweenListener = new Set<OnTween>();
	onStart(): void {
		Modding.onListenerAdded<OnTween>((obj) => this.tweenListener.add(obj));
		Modding.onListenerRemoved<OnTween>((obj) => this.tweenListener.delete(obj));

		remotes.effects.tween.connect((instance, tweenInfo, goal) => {
			for (const listener of this.tweenListener) {
				task.spawn(() => listener.onTween(instance, tweenInfo, goal));
			}
		});
	}
}

import { DiscriminatedEffectProps, TweenInfoObject, EffectId } from "shared/types/effects";
import { tweenModelCframe, tweenModelScale, tween } from "shared/utils/object";
import { Controller, OnStart, OnInit } from "@flamework/core";
import { shockwave } from "client/effects/shockwave";
import { explosion } from "client/effects/explosion";
import CameraShaker from "@rbxts/camera-shaker";
import { bubble } from "client/effects/bubble";
import { snipe } from "client/effects/snipe";
import { Workspace } from "@rbxts/services";
import { card } from "client/effects/card";
import { remotes } from "shared/remotes";
import { OnTween } from "client/hooks";

@Controller()
export class EffectController implements OnTween, OnStart, OnInit {
	private readonly effects: Record<EffectId, (props: DiscriminatedEffectProps) => void> = {
		shockwave: shockwave,
		explosion: explosion,
		bubble: bubble,
		snipe: snipe,
		card: card,
	} as const;

	camShake = new CameraShaker(Enum.RenderPriority.Camera.Value, (shakeCFrame) => {
		const camera = Workspace.CurrentCamera;
		if (!camera) return;
		camera.CFrame = camera.CFrame.mul(shakeCFrame);
	});

	onTween(instance: Instance, info: TweenInfoObject, goal: Partial<ExtractMembers<Instance, Tweenable>>): void {
		tween(instance, info, goal);
	}

	onInit(): Promise<void> | void {
		this.camShake.Start();
		remotes.effects.tweenModelCframe.connect((model, info, goal) => {
			tweenModelCframe(model, info, goal);
		});

		remotes.effects.tweenModelScale.connect((model, info, goal) => {
			tweenModelScale(model, info, goal);
		});

		remotes.effects.spawn.connect((props) => {
			const effectFn = this.effects[props.id];
			if (effectFn === undefined) return;
			effectFn(props);
		});

		remotes.effects.shake.connect((shakeType, intensity) => {
			intensity ??= 1;
			switch (shakeType) {
				case "explosion":
					this.camShake.ShakeOnce(8 * intensity, 20 * intensity, 0, 5);
					break;

				case "tremor":
					this.camShake.ShakeOnce(5 * intensity, 10 * intensity, 0, 4);
					break;
				case "beam":
					this.camShake.ShakeOnce(6 * intensity, 20 * intensity, 0, 5);
					break;

				default:
					this.camShake.ShakeOnce(5 * intensity, 10 * intensity, 0, 2);
					break;
			}
		});
	}

	onStart(): void {}
}

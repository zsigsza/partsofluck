import { TweenInfoObject, ModelTweenInfo, TweenType } from "shared/types/effects";
import { TweenService, RunService, Workspace } from "@rbxts/services";
import { setTweenProperties } from "shared/utils/object-utils";
import { STANDARD } from "shared/constants/tweens";
import { IS_SERVER } from "shared/constants/game";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";
import Make from "@rbxts/make";

/**
 * Non destructive function that wraps an instance in a model
 * @returns a new model which contains a clone of the instance
 */
export function wrapPart(instance: BasePart | Model): Model {
	if (instance.IsA("Model")) return instance.Clone();
	assert(instance.IsA("BasePart"));

	const clonedInstance = instance.Clone();
	return Make("Model", {
		PrimaryPart: clonedInstance,
		Children: [clonedInstance],
	});
}

export function tween<T extends Instance>(
	instance: T,
	info: TweenInfoObject,
	goal: Partial<ExtractMembers<T, Tweenable>>,
) {
	return new Promise<void>((resolve, reject, onCancel) => {
		if (IS_SERVER) {
			const trove = new Trove();
			trove.addPromise(
				Promise.delay(calculateWaitTime(info)).andThen(() => {
					setTweenProperties(instance, goal);
					resolve();
				}),
			);
			trove.add(
				instance.Destroying.Connect(() => {
					trove.clean();
				}),
			);
			remotes.effects.tween.fireAll(instance, info, goal);
			return;
		}
		const trove = new Trove();
		const tween = TweenService.Create(
			instance,
			new TweenInfo(
				info.time,
				info.easingStyle,
				info.easingDirection,
				info.repeatCount ?? 0,
				info.reverses ?? false,
				info.delayTime ?? 0,
			),
			goal,
		);
		trove.add(
			tween.Completed.Connect(() => {
				resolve();
			}),
		);
		trove.add(
			instance.Destroying.Connect(() => {
				tween.Pause();
				tween.Destroy();
				trove.clean();
				resolve();
			}),
		);
		onCancel(() => {
			tween.Pause();
			trove.clean();
			tween.Destroy();
		});

		tween.Play();
	});
}
export function tweenModel<T extends TweenType>(
	model: Model,
	tweenInfo: ModelTweenInfo<T>,
	goal: T extends "cframe" ? CFrame : number,
) {
	if (IS_SERVER) {
		const trove = new Trove();

		trove.addPromise(
			Promise.delay(tweenInfo.time).andThen(() => {
				if (tweenInfo.tweenType === "cframe") {
					model.PivotTo(goal as CFrame);
				} else {
					model.ScaleTo(goal as number);
				}
			}),
		);

		trove.add(
			model.Destroying.Connect(() => {
				trove.clean();
			}),
		);

		if (tweenInfo.tweenType === "cframe") {
			remotes.effects.tweenModelCframe.fireAll(model, tweenInfo as ModelTweenInfo<"cframe">, goal as CFrame);
		} else {
			remotes.effects.tweenModelScale.fireAll(model, tweenInfo as ModelTweenInfo<"scale">, goal as number);
		}
		return Promise.delay(tweenInfo.time);
	}
	if (tweenInfo.tweenType === "cframe") {
		tweenModelCframe(model, tweenInfo as ModelTweenInfo<"cframe">, goal as CFrame);
	} else {
		tweenModelScale(model, tweenInfo as ModelTweenInfo<"scale">, goal as number);
	}

	return Promise.delay(tweenInfo.time);
}

export function tweenModelScale(model: Model, info: ModelTweenInfo<"scale">, goal: number) {
	const trove = new Trove();
	trove.attachToInstance(model);
	trove.addPromise(
		new Promise<void>((resolve, _, onCancel) => {
			let elapsed = 0;
			const time = info.time;
			const startScale = model.GetScale();
			const connection = RunService.PreRender.Connect((dt) => {
				elapsed += dt;
				const linearAlpha = math.min(1, elapsed / time);
				const alpha = info.linear ? linearAlpha : 1 - math.pow(1 - linearAlpha, 3);
				model.ScaleTo(math.lerp(startScale, math.clamp(goal, 0.01, 999), alpha));
				if (linearAlpha >= 1) {
					connection.Disconnect();
					resolve();
				}
			});

			onCancel(() => {
				connection.Disconnect();
			});
		}),
	);
}

export function tweenModelCframe(model: Model, info: ModelTweenInfo<"cframe">, goal: CFrame) {
	const trove = new Trove();
	trove.attachToInstance(model);
	trove.addPromise(
		new Promise<void>((resolve, _, onCancel) => {
			let elapsed = 0;
			const time = info.time;
			const startCFrame = model.GetPivot();
			const connection = RunService.PreRender.Connect((dt) => {
				elapsed += dt;
				const linearAlpha = math.min(1, elapsed / time);
				const alpha = info.linear ? linearAlpha : 1 - math.pow(1 - linearAlpha, 3);
				model.PivotTo(startCFrame.Lerp(goal, alpha));
				if (linearAlpha >= 1) {
					connection.Disconnect();
					resolve();
				}
			});

			onCancel(() => {
				connection.Disconnect();
			});
		}),
	);
}

function calculateWaitTime(info: TweenInfoObject) {
	return ((info.delayTime ?? 0) + info.time) * ((info.repeatCount ?? 0) + 1);
}

export function processChildren(model: Model, fn: (child: BasePart) => void) {
	for (const child of model.GetDescendants()) {
		if (!child.IsA("BasePart")) continue;
		fn(child);
	}
}

export function hideModel(model: Model) {
	processChildren(model, (child) => {
		child.SetAttribute("originalTransparency", child.Transparency);
		child.Transparency = 1;
	});
}

/**
 * Requirement: Use hideModel() on model
 */
export function fadeInModel(model: Model, duration: number = 0.5) {
	processChildren(model, (child) => {
		tween(child, STANDARD(duration), {
			Transparency: (child.GetAttribute("originalTransparency") as number) ?? 0,
		});
	});
}

/**
 * Requirement: Use hideModel() on model
 */
export function fadeOutModel(model: Model, duration: number = 0.5) {
	processChildren(model, (child) => {
		tween(child, STANDARD(duration), {
			Transparency: 1,
		});
	});
}

export function getLineBetweenPoints(pointA: Vector3, pointB: Vector3): [cframe: CFrame, distance: number] {
	const distance = pointA.sub(pointB).Magnitude;
	const cframe = new CFrame(pointA, pointB).mul(new CFrame(0, 0, -distance / 2));
	return [cframe, distance];
}
export function playSound(parent: Instance | Vector3, id: string, volume?: number) {
	let sound: Sound;
	if (typeOf(parent) === "Vector3") {
		sound = Make("Sound", {
			PlayOnRemove: true,
			Volume: volume,
			SoundId: id,
		});

		const part = Make("Part", {
			Position: parent as Vector3,
			Size: new Vector3(1, 1, 1),
			Parent: Workspace,
			CanCollide: false,
			Children: [sound],
			CanQuery: false,
			CanTouch: false,
			Transparency: 1,
			Anchored: true,
		});

		sound.Loaded.Connect(() => {
			Promise.delay(sound.TimeLength).andThen(() => {
				part.Destroy();
			});
		});
		sound.Destroy();

		return;
	}
	sound = Make("Sound", {
		Parent: parent as Instance,
		PlayOnRemove: true,
		Volume: volume,
		SoundId: id,
	});
}

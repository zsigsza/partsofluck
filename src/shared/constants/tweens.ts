import { TweenInfoObject } from "shared/types/effects";
import { TweenOptions } from "@rbxts/ripple";

export const STANDARD: (time: number) => TweenInfoObject = (time: number) => {
	return {
		easingDirection: Enum.EasingDirection.Out,
		easingStyle: Enum.EasingStyle.Exponential,
		time: time,
	};
};

export function toT(info: TweenInfoObject) {
	return new TweenInfo(
		info.time,
		info.easingStyle,
		info.easingDirection,
		info.repeatCount,
		info.reverses,
		info.delayTime,
	);
}

export function toTO(info: TweenInfoObject): TweenOptions {
	return {
		direction: info.easingDirection,
		repeatCount: info.repeatCount,
		delayTime: info.delayTime,
		reverses: info.reverses,
		style: info.easingStyle,
		time: info.time,
	};
}

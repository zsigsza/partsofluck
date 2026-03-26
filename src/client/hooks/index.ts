import { TweenInfoObject } from "shared/types/effects";

export interface OnCharacterAdd {
	onCharacterAdd(character: Model): void;
}

export interface OnCharacterRemove {
	onCharacterRemove(character: Model): void;
}

export interface OnTween {
	onTween(instance: Instance, info: TweenInfoObject, goal: Partial<ExtractMembers<Instance, Tweenable>>): void;
}

export * from "./character";
export * from "./effects";

export interface TweenInfoObject {
	readonly easingDirection?: Enum.EasingDirection;
	readonly easingStyle?: Enum.EasingStyle;
	readonly repeatCount?: number;
	readonly reverses?: boolean;
	readonly delayTime?: number;
	readonly time: number;
}

export type TweenType = "cframe" | "scale";

export type ModelTweenInfo<T extends TweenType> = { linear?: boolean; tweenType: T } & Pick<TweenInfoObject, "time">;

export type EffectId = "shockwave" | "explosion" | "bubble" | "snipe" | "card";

export interface BaseEffect {
	id: EffectId;
}

export interface ShockwaveProps extends BaseEffect {
	position: Vector3;
	id: "shockwave";
	size: number;
}

export interface ExplosionProps extends BaseEffect {
	position: Vector3;
	duration: number;
	id: "explosion";
	color?: Color3;
	size: number;
}

export interface SnipeProps extends BaseEffect {
	duration: number;
	cframe: CFrame;
	id: "snipe";
}

export interface CardProps extends BaseEffect {
	position: Vector3;
	imageId: string;
	id: "card";
}

export interface BubbleProps extends BaseEffect {
	position: Vector3;
	duration: number;
	color: Color3;
	size: number;
	id: "bubble";
}

export type DiscriminatedEffectProps = ShockwaveProps | ExplosionProps | BubbleProps | SnipeProps | CardProps;

export type ShakeTypes = "explosion" | "tremor" | "beam";

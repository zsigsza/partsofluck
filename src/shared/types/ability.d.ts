import abilities from "shared/abilities";

type AbilityId = keyof typeof abilities;
type AbilityType = "Holdable" | "Normal";

export interface AbilityInfo {
	readonly id: AbilityId;
	star: number;
}

export interface AbilityData {
	readonly chargeRequired: number;
	readonly description: string;
	readonly cooldown: number;
	readonly image: string;
	readonly name: string;
	type: AbilityType;
}

export interface NormalAbility extends AbilityData {
	use(player: Player, playersInMatch: Array<string>): Promise<void>;
	type: "Normal";
}

export interface HoldableAbility extends AbilityData {
	holdBegin(player: Player, playersInMatch: Array<string>): Promise<void>;
	holdEnded(player: Player, playersInMatch: Array<string>): Promise<void>;

	type: "Holdable";
}

export type DiscriminatedAbilityData = HoldableAbility | NormalAbility;

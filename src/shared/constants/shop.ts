import { PlayerBalanceType } from "shared/types/player-save";
import { AbilityId } from "shared/types/ability";

export const abilityShopItems = [
	{
		abilities: [
			{
				id: "tarotCards",
				currency: "bits",
				price: 2000,
			},
			{
				id: "healBubble",
				currency: "bits",
				price: 2000,
			},
			{
				currency: "bits",
				id: "airJump",
				price: 2000,
			},
		],
		levelRequired: 0,
	},
] satisfies Array<{
	abilities: Array<AbilityShopInfo>;
	levelRequired: number;
}>;

export interface AbilityShopInfo {
	currency?: PlayerBalanceType;
	id: AbilityId;
	price: number;
}

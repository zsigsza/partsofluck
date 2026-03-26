import { PlayerSave } from "shared/types/player-save";

export const defaultData: PlayerSave = {
	inventory: {
		ownedAbilities: [
			{
				id: "tarotCards",
				star: 1,
			},
			{
				id: "healBubble",
				star: 1,
			},
			{
				id: "airJump",
				star: 1,
			},
		],
		selectedAbility: "healBubble",
		selectedPartSkin: undefined,
		items: [],
	},

	balance: {
		crystals: 0,
		bits: 1000,
	},

	stats: {
		level: 1,
		xp: 0,
	},
};

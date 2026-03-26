import { PlayerInventory, PlayerSave } from "shared/types/player-save";
import { AbilityInfo, AbilityId } from "shared/types/ability";
import { createProducer } from "@rbxts/reflex";

export interface InventoryState {
	readonly [player: string]: PlayerInventory | undefined;
}

const initialState: InventoryState = {};

export const inventorySlice = createProducer(initialState, {
	addAbilityToInventory: (state, player: string, ability: AbilityInfo) => {
		const inventory = state[player];

		return {
			...state,
			[player]: inventory && {
				...inventory,
				ownedAbilities: [...inventory.ownedAbilities, ability],
			},
		};
	},

	setAbility: (state, player: string, ability: AbilityId) => {
		const inventory = state[player];

		return {
			...state,
			[player]: inventory && {
				...inventory,
				selectedAbility: ability,
			},
		};
	},

	loadPlayerData: (state, player: string, data: PlayerSave) => ({
		...state,
		[player]: data.inventory,
	}),

	closePlayerData: (state, player: string) => ({
		...state,
		[player]: undefined,
	}),
});

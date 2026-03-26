import { AbilityInfo, AbilityId } from "shared/types/ability";
import { PlayerSave } from "shared/types/player-save";
import { createSelector } from "@rbxts/reflex";
import { SharedState } from "shared/store";

export const selectPlayerBalance = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.balance[playerName];
	};
};

export const selectPlayerInventory = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.inventory[playerName];
	};
};

export const selectPlayerXp = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.stats[playerName]?.xp ?? 0;
	};
};

export const selectPlayerLevel = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.stats[playerName]?.level ?? 1;
	};
};

export const selectPlayerPartSkin = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.inventory[playerName]?.selectedPartSkin;
	};
};

export const selectPlayerAbilities = (playerName: string) => {
	const _selectPlayerAbilities = (playerName: string) => {
		return (state: SharedState) => {
			return state.player.inventory[playerName]?.ownedAbilities ?? [];
		};
	};

	return createSelector(
		_selectPlayerAbilities(playerName),
		(abilities) => {
			return abilities;
		},
		{
			resultEqualityCheck: (_a, _b) => {
				const a = _a as AbilityInfo[];
				const b = _b as AbilityInfo[];
				const target = a.size() >= b.size() ? a : b;
				const compare = a.size() < b.size() ? a : b;

				for (const abilityData of target) {
					if (!compare.some((ability) => abilityData.id === ability.id)) return false;
				}

				return true;
			},
		},
	);
};

export const hasAbility = (playerName: string, abilityId: AbilityId) => {
	return (state: SharedState) => {
		const inventory = state.player.inventory[playerName];
		if (inventory === undefined) return false;
		return inventory.ownedAbilities.some((ability) => ability.id === abilityId);
	};
};

export const selectEquippedAbility = (playerName: string) => {
	return (state: SharedState) => {
		const inventory = state.player.inventory[playerName];
		return inventory?.selectedAbility;
	};
};

export const selectPlayerStats = (playerName: string) => {
	return (state: SharedState) => {
		return state.player.stats[playerName];
	};
};

export const selectPlayerData = (playerName: string) => {
	return createSelector(
		selectPlayerBalance(playerName),
		selectPlayerInventory(playerName),
		selectPlayerStats(playerName),

		(balance, inventory, stats): PlayerSave | undefined => {
			if (!balance || !inventory || !stats) {
				return;
			}

			return { inventory, balance, stats };
		},
	);
};

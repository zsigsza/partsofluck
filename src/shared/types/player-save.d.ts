import { InventoryItemEntry, ItemId } from "shared/types/item";
import { AbilityInfo, AbilityId } from "shared/types/ability";

export interface PlayerSave {
	readonly inventory: PlayerInventory;
	readonly balance: PlayerBalance;
	readonly stats: PlayerStats;
}

export interface PlayerBalance {
	readonly crystals: number;
	readonly bits: number;
}

export interface PlayerInventory {
	readonly selectedAbility: AbilityId | undefined;
	readonly selectedPartSkin: undefined | ItemId;
	readonly ownedAbilities: Array<AbilityInfo>;
	readonly items: Array<InventoryItemEntry>;
}

export interface PlayerStats {
	readonly level: number;
	readonly xp: number;
}

export type PlayerBalanceType = keyof PlayerBalance;

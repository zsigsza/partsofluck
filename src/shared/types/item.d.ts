import items from "shared/items";

export type ItemId = keyof typeof items;

export type ItemType = "partSkin" | "boost";
export type ItemRarity = "Exclusive" | "Common" | "Unique" | "Grand" | "Rare";

export interface InventoryItemEntry {
	amount: number;
	item: ItemId;
}

export interface LootTableEntry {
	weight: number;
	item: ItemId;
}

export interface ItemData {
	rarity: ItemRarity;
	type: ItemType;
	image: string;
	name: string;
}

// export interface VaultItem extends ItemData {
// 	rarityBuckets: Record<ItemRarity, number>;
// 	items: Array<LootTableEntry>;
// 	type: "Vault";
// }

export interface PartSkinItem extends ItemData {
	model: BasePart | Model;
	type: "partSkin";
}

export type BoostType = "Luck";
export interface BoostItem extends ItemData {
	boostType: BoostType;
	amount: number;
	type: "boost";
	time: number;
}

export type DiscriminatedItemData = PartSkinItem | BoostItem;

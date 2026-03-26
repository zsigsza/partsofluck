import { DiscriminatedItemData } from "shared/types/item";
import { baseSkin } from "shared/items/skins/base-skin";

const items = {
	baseSkin,
} as const satisfies Record<string, DiscriminatedItemData>;

export default items;

import { DiscriminatedItemData } from "shared/types/item";
import { ReplicatedStorage } from "@rbxts/services";
import { images } from "shared/constants/images";

export const baseSkin: DiscriminatedItemData = {
	model: ReplicatedStorage.Assets.PartSkins.Base,
	image: images.trophy,
	type: "partSkin",
	rarity: "Common",
	name: "Part",
};

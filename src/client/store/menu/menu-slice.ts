import { AbilityId } from "shared/types/ability";
import { createProducer } from "@rbxts/reflex";

export const METADATA_PAGES = ["ability-view"] as const;

export const MENU_PAGES = [
	...METADATA_PAGES,
	"none",
	"shop",
	"shop-abilities",
	"leaderboard",
	"ability-inventory",
] as const;
export type MenuPage = (typeof MENU_PAGES)[number];
export type MetadataPages = (typeof METADATA_PAGES)[number];

export type PageData =
	| { metadata: AbilityViewMetadata; page: "ability-view" }
	| { page: "ability-inventory" }
	| { page: "shop-abilities" }
	| { page: "leaderboard" }
	| { page: "shop" }
	| { page: "none" };

export interface AbilityViewMetadata {
	abilityId: AbilityId;
}

export interface MenuState {
	pageData: PageData;
	menuOpen: boolean;
	showHud: boolean;
	loaded: boolean;
}

const initialState: MenuState = {
	pageData: { page: "none" },
	menuOpen: true,
	showHud: true,
	loaded: false,
};

export const menuSlice = createProducer(initialState, {
	setPage: (state: MenuState, metadata: PageData) => {
		const shouldToggleOff = state.pageData.page === metadata.page;
		return {
			...state,
			pageData: shouldToggleOff ? { page: "none" } : metadata,
		};
	},

	setLoaded: (state: MenuState, value: boolean) => ({
		...state,
		loaded: value,
	}),
	setHudVisible: (state, value: boolean) => ({
		...state,
		showHud: value,
	}),
});

import { AbilityInventory } from "client/ui/components/premade/menus/inventories/ability-inventory";
import { ShopCategorySelector } from "client/ui/components/premade/menus/shop-category-selector";
import { LeaderboardContainer } from "client/ui/components/premade/menus/leaderboard-container";
import { AbilityView } from "client/ui/components/premade/menus/inventories/ability-view";
import { AbilityShop } from "client/ui/components/premade/menus/shop/ability-shop";
import { Navigable } from "client/ui/components/premade/navigable";
import React from "@rbxts/react";

export function MenuContainer() {
	return (
		<>
			<Navigable page="shop" hideHud blur>
				<ShopCategorySelector />
			</Navigable>

			<Navigable page="shop-abilities" hideHud blur>
				<AbilityShop />
			</Navigable>

			<Navigable page="leaderboard" blur>
				<LeaderboardContainer />
			</Navigable>

			<Navigable page="ability-inventory" blur>
				<AbilityInventory />
			</Navigable>

			<Navigable page="ability-view" blur>
				<AbilityView />
			</Navigable>

			<Navigable page="none" />
		</>
	);
}

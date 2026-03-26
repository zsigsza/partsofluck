import { selectPlayerBalance, hasAbility } from "shared/store/player/player-selectors";
import { selectPlayersInMatch } from "shared/store/round/round-selector";
import { abilityShopItems } from "shared/constants/shop";
import { Service, OnStart } from "@flamework/core";
import { remotes } from "shared/remotes";
import { store } from "server/store";

const { addAbilityToInventory, removeBalance } = store;

@Service()
export class ShopService implements OnStart {
	onStart() {
		// FIXME: !! CRITICAL !! MAKE THIS CHECK FOR THE SECTIONS'S LEVEL REQUIREMENT
		remotes.shop.purchaseAbility.onRequest((player, sectionId, abilityId) => {
			const playerInGame = store.getState(selectPlayersInMatch);
			const isInGame = playerInGame.includes(player.Name);

			if (isInGame) return false;

			const ownedAbility = store.getState(hasAbility(player.Name, abilityId));
			if (ownedAbility) return false;

			const balance = store.getState(selectPlayerBalance(player.Name));
			if (balance === undefined) return false;

			const section = abilityShopItems[sectionId];
			const ability = section.abilities.find((ability) => ability.id === abilityId);
			if (ability === undefined) return false;

			const currencyAmount = balance[ability.currency];
			const abilityPrice = ability.price;

			if (currencyAmount < abilityPrice) {
				return false;
			}

			removeBalance(player.Name, ability.currency, abilityPrice);
			addAbilityToInventory(player.Name, { id: abilityId, star: 1 });

			return true;
		});
	}
}

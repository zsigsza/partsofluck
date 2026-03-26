import {
	selectIsHoldingAbility,
	selectAbilityCooldown,
	selectDisabledReasons,
	selectPlayersInMatch,
	selectChargeAmount,
	selectRoundPhase,
} from "shared/store/round/round-selector";
import { selectPlayerAbilities, selectPlayerInventory } from "shared/store/player/player-selectors";
import { Service, OnStart } from "@flamework/core";
import { setInterval } from "@rbxts/set-timeout";
import { remotes } from "shared/remotes";
import abilities from "shared/abilities";
import { store } from "server/store";
import { Trove } from "@rbxts/trove";

@Service()
export class AbilityService implements OnStart {
	trove: Trove = new Trove();
	promises: Array<Promise<void>> = [];

	private abilityCooldownPromise(player: Player) {
		return new Promise<void>((resolve, reject, onCancel) => {
			const interval = setInterval(() => {
				const abilityCooldown = store.getState(selectAbilityCooldown(player.Name));
				print(abilityCooldown);
				if (abilityCooldown > 0) {
					store.setAbilityCooldown(player.Name, abilityCooldown - 1);
					return;
				}
				interval();
				resolve();
			}, 1);
			onCancel(() => {
				interval();
				resolve();
			});
		});
	}

	onStart() {
		const { removeCharge } = store;

		remotes.ability.begin.connect((player) => {
			const phase = store.getState(selectRoundPhase);

			if (phase !== "Started") return;

			const playerName = player.Name;
			const chargeAmount = store.getState(selectChargeAmount(playerName));
			const inventory = store.getState(selectPlayerInventory(playerName));
			const disabledReasons = store.getState(selectDisabledReasons(playerName));
			const abilityCooldown = store.getState(selectAbilityCooldown(player.Name));

			if (abilityCooldown > 0) return;
			if (inventory === undefined) return;
			const abilityId = inventory.selectedAbility;
			if (abilityId === undefined) return;

			const ability = abilities[abilityId];
			if (chargeAmount < ability.chargeRequired || disabledReasons.size() > 0) return;

			removeCharge(playerName, ability.chargeRequired);

			const playersInMatch = store.getState(selectPlayersInMatch);

			store.addDisabledReason(player.Name, "ability");
			if (ability.type === "Holdable") {
				store.setIsHoldingAbility(player.Name, true);
				this.promises.push(ability.holdBegin(player, playersInMatch));
			} else {
				this.promises.push(
					ability.use(player, playersInMatch).andThen(() => {
						store.removeDisabledReason(player.Name, "ability");
						store.setAbilityCooldown(player.Name, ability.cooldown);
						return this.abilityCooldownPromise(player);
					}),
				);
			}
		});

		remotes.ability.end.connect((player) => {
			const phase = store.getState(selectRoundPhase);
			if (phase !== "Started") {
				return;
			}

			const userId = tostring(player.UserId);

			const inventory = store.getState(selectPlayerInventory(userId));
			if (inventory === undefined) return;

			const abilityId = inventory.selectedAbility;
			if (abilityId === undefined) return;
			if (abilityId !== inventory.selectedAbility) return;

			const ability = abilities[abilityId];
			const isHolding = store.getState(selectIsHoldingAbility(player.Name));

			const playersInMatch = store.getState(selectPlayersInMatch);

			if (ability.type === "Holdable" && isHolding) {
				this.promises.push(
					ability.holdEnded(player, playersInMatch).andThen(() => {
						store.setIsHoldingAbility(player.Name, false);
						store.removeDisabledReason(player.Name, "ability");
						store.setAbilityCooldown(player.Name, ability.cooldown);
						return this.abilityCooldownPromise(player);
					}),
				);
			}
		});

		remotes.ability.equip.connect((player, abilityToEquip) => {
			const ownedAbilities = store.getState(selectPlayerAbilities(player.Name));
			const ownsAbility = ownedAbilities.some((ability) => ability.id === abilityToEquip);
			if (!ownsAbility) return;
			store.setAbility(player.Name, abilityToEquip);
		});

		store.subscribe(selectRoundPhase, (phase) => {
			if (phase === "Intermission") {
				this.promises.forEach((p) => p.cancel());
			}
		});
	}
}

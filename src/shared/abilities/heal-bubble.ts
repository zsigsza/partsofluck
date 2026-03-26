import { DiscriminatedAbilityData } from "shared/types/ability";
import { processBoundingSphere } from "shared/utils/hitboxes";
import { getHumanoid } from "shared/utils/playerutil";
import { images } from "shared/constants/images";
import { setInterval } from "@rbxts/set-timeout";
import { Players } from "@rbxts/services";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";

export const healBubble: DiscriminatedAbilityData = {
	use(player, playersInMatch) {
		return new Promise<void>((resolve, reject, onCancel) => {
			const trove = new Trove();

			const [humanoid, character] = getHumanoid(player);
			if (!humanoid || !character) {
				resolve();
				return;
			}

			const bubblePosition = character.GetPivot().Position;
			const bubbleSize = 15;
			const duration = 10;

			remotes.effects.spawn.fireAllExcept(player, {
				color: Color3.fromRGB(107, 0, 165),
				position: bubblePosition,
				duration: duration,
				size: bubbleSize,
				id: "bubble",
			});

			remotes.effects.spawn.fire(player, {
				color: Color3.fromRGB(0, 165, 107),
				position: bubblePosition,
				duration: duration,
				size: bubbleSize,
				id: "bubble",
			});

			trove.add(
				setInterval(() => {
					processBoundingSphere(bubblePosition, bubbleSize - 3, (character) => {
						const [targetHumanoid] = getHumanoid(character);
						if (!targetHumanoid) return;
						const playerInBubble = Players.GetPlayerFromCharacter(character);
						if (!playerInBubble) return;

						if (playerInBubble.Name === player.Name) {
							targetHumanoid.Health += 10;
						} else {
							targetHumanoid.TakeDamage(10);
						}
					});
				}, 2),
			);

			trove.addPromise(Promise.delay(duration).andThenCall(() => trove.clean()));

			onCancel(() => trove.clean());
			resolve();
		});
	},
	description: "A bubble that heals you and damages enemies.",
	image: images.ability,
	name: "Heal bubble",
	chargeRequired: 8,
	type: "Normal",
	cooldown: 10,
};

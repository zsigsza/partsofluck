import { playerNameToPlayer, getHumanoid } from "shared/utils/playerutil";
import { DiscriminatedAbilityData } from "shared/types/ability";
import { images } from "shared/constants/images";
import { shuffle } from "shared/utils/table";
import { remotes } from "shared/remotes";

type TarotCard = "theHangedMan" | "temperance" | "theDevil" | "theWorld" | "justice";

export const tarotCards: DiscriminatedAbilityData = {
	use(player, playersInMatch) {
		return new Promise<void>((resolve, reject) => {
			const [humanoid, character] = getHumanoid(player);
			if (!humanoid || !character) {
				resolve();
				return;
			}
			const drawableCards: Array<TarotCard> = ["temperance", "theDevil", "theWorld", "justice"];

			const imageMap: Record<TarotCard, string> = {
				theHangedMan: images.tarot.theHangedMan,
				temperance: images.tarot.temperance,
				theDevil: images.tarot.theDevil,
				theWorld: images.tarot.theWorld,
				justice: images.tarot.justice,
			};

			const rand = new Random();
			const deathNumber = rand.NextInteger(1, 20);
			if (deathNumber === 1) {
				humanoid.TakeDamage(humanoid.MaxHealth);

				remotes.effects.spawn.fireAll({
					position: character.GetPivot().Position,
					imageId: imageMap.theHangedMan,
					id: "card",
				});

				resolve();
				return;
			}

			const randomCard = shuffle(drawableCards)[0];
			if (randomCard === "theDevil") {
				humanoid.TakeDamage(50);
			} else if (randomCard === "justice") {
				const targetPlayer = playerNameToPlayer(shuffle(playersInMatch.filter((p) => p !== player.Name))[0]);
				if (!targetPlayer) {
					resolve();
					return;
				}

				const [targetHumanoid] = getHumanoid(targetPlayer);
				if (!targetHumanoid) {
					resolve();
					return;
				}

				const averageHealth = (targetHumanoid.Health + humanoid.Health) / 2;
				targetHumanoid.Health = averageHealth;
				humanoid.Health = averageHealth;
			} else if (randomCard === "temperance") {
				humanoid.Health = rand.NextInteger(1, 100);
			} else if (randomCard === "theWorld") {
				humanoid.Health = humanoid.MaxHealth;
			}
			remotes.effects.spawn.fireAll({
				position: character.GetPivot().Position,
				imageId: imageMap[randomCard],
				id: "card",
			});
			resolve();
		});
	},
	description: "Gives you a random gud or bad effect.",
	image: images.clock,
	name: "Tarot cards",
	chargeRequired: 5,
	type: "Normal",
	cooldown: 5,
} as const;

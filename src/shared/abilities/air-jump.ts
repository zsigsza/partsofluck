import { DiscriminatedAbilityData } from "shared/types/ability";
import { getHumanoid } from "shared/utils/playerutil";
import { images } from "shared/constants/images";
import { HRP } from "shared/constants/game";

export const airJump: DiscriminatedAbilityData = {
	use(player) {
		return new Promise<void>((resolve, reject) => {
			const [humanoid, character] = getHumanoid(player);
			if (!humanoid || !character) {
				resolve();
				return;
			}
			const hrp = character.FindFirstChild(HRP) as BasePart;

			const originalVelocity = hrp.AssemblyAngularVelocity;
			hrp.AssemblyAngularVelocity = new Vector3(originalVelocity.X, 350, originalVelocity.Z);
			resolve();
		});
	},
	description: "u jump in the air bro",
	image: images.charge,
	chargeRequired: 5,
	name: "Air jump",
	type: "Normal",
	cooldown: 2,
};

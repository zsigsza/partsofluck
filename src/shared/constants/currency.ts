import { PlayerBalanceType } from "shared/types/player-save";
import { images } from "shared/constants/images";
import { palette } from "shared/constants/theme";

export const currencies = {
	crystals: {
		color: palette.colors.driedGreen.base200,
		image: images.currency.crystal,
		name: "crystal",
	},
	bits: {
		color: palette.colors.blue.base200,
		image: images.currency.bits,
		name: "bit",
	},
} satisfies Record<PlayerBalanceType, CurrencyInfo>;

export interface CurrencyInfo {
	image: string;
	color: Color3;
	name: string;
}

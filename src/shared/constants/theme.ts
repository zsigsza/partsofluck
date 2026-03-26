import { SpringOptions, config } from "@rbxts/ripple";

export function getFont(weight: Enum.FontWeight = Enum.FontWeight.Regular, italic: boolean = false) {
	return Font.fromId(12187371840, weight, italic ? Enum.FontStyle.Italic : Enum.FontStyle.Normal);
}

export const palette = {
	colors: {
		washedGreen: {
			base100: Color3.fromHex("#b2ba90"),
			base200: Color3.fromHex("#92a984"),
			base300: Color3.fromHex("#547e64"),
			base400: Color3.fromHex("#374e4a"),
			base500: Color3.fromHex("#313638"),
		},
		meadowsBlue: {
			base100: Color3.fromHex("#8ff8e2"),
			base200: Color3.fromHex("#30e1b9"),
			base300: Color3.fromHex("#0eaf9b"),
			base400: Color3.fromHex("#0b8a8f"),
			base500: Color3.fromHex("#0b5e65"),
		},
		driedGreen: {
			base100: Color3.fromHex("#fbff86"),
			base200: Color3.fromHex("#d5e04b"),
			base300: Color3.fromHex("#a2a947"),
			base400: Color3.fromHex("#676633"),
			base500: Color3.fromHex("#4c3e24"),
		},

		scorching: {
			base100: Color3.fromHex("#f9c22b"),
			base200: Color3.fromHex("#f79617"),
			base300: Color3.fromHex("#fb6b1d"),
			base400: Color3.fromHex("#e83b3b"),
			base500: Color3.fromHex("#ae2334"),
		},
		purple: {
			base100: Color3.fromHex("#ed8099"),
			base200: Color3.fromHex("#cf657f"),
			base300: Color3.fromHex("#a24b6f"),
			base400: Color3.fromHex("#753c54"),
			base500: Color3.fromHex("#831c5d"),
		},
		cursed: {
			base100: Color3.fromHex("#eaaded"),
			base200: Color3.fromHex("#a884f3"),
			base300: Color3.fromHex("#905ea9"),
			base400: Color3.fromHex("#6b3e75"),
			base500: Color3.fromHex("#45293f"),
		},
		desert: {
			base100: Color3.fromHex("#fbb954"),
			base200: Color3.fromHex("#e6904e"),
			base300: Color3.fromHex("#cd683d"),
			base400: Color3.fromHex("#9e4539"),
			base500: Color3.fromHex("#7a3045"),
		},
		green: {
			base100: Color3.fromHex("#cddf6c"),
			base200: Color3.fromHex("#91db69"),
			base300: Color3.fromHex("#1ebc73"),
			base400: Color3.fromHex("#239063"),
			base500: Color3.fromHex("#165a4c"),
		},
		white: {
			base100: Color3.fromHex("#ffffff"),
			base200: Color3.fromHex("#c7dcd0"),
			base300: Color3.fromHex("#9babb2"),
			base400: Color3.fromHex("#7f708a"),
			base500: Color3.fromHex("#694f62"),
		},
		stone: {
			base100: Color3.fromHex("#ab947a"),
			base200: Color3.fromHex("#966c6c"),
			base300: Color3.fromHex("#625565"),
			base400: Color3.fromHex("#3e3546"),
			base500: Color3.fromHex("#2e222f"),
		},
		pink: {
			base100: Color3.fromHex("#fdcbb0"),
			base200: Color3.fromHex("#fca790"),
			base300: Color3.fromHex("#f68181"),
			base400: Color3.fromHex("#f04f78"),
			base500: Color3.fromHex("#c32454"),
		},
		blue: {
			base100: Color3.fromHex("#8fd3ff"),
			base200: Color3.fromHex("#4d9be6"),
			base300: Color3.fromHex("#4d65b4"),
			base400: Color3.fromHex("#484a77"),
			base500: Color3.fromHex("#323353"),
		},
		terracotta: {
			base100: Color3.fromHex("#f57d4a"),
			base200: Color3.fromHex("#ea4f36"),
			base300: Color3.fromHex("#b33831"),
			base400: Color3.fromHex("#6e2727"),
		},
	},
} as const;

export const styles = {
	difficulties: {
		intense: palette.colors.terracotta.base200,
		normal: palette.colors.green.base300,
		"???": palette.colors.cursed.base300,
		hard: palette.colors.desert.base100,
	},
	placement: [palette.colors.desert.base100, palette.colors.white.base100, palette.colors.desert.base400],
	secondary: palette.colors.washedGreen.base400,
	primary: palette.colors.washedGreen.base300,
	danger: palette.colors.scorching.base400,
	base: palette.colors.washedGreen.base500,
	charge: palette.colors.scorching.base300,
	accent: palette.colors.cursed.base200,
	ability: palette.colors.blue.base200,
	white: palette.colors.white.base100,

	success: Color3.fromHex("90e9ac"),

	black: new Color3(0, 0, 0),
};

export const rippleConfig = {
	...config,
	spring: {
		...config.spring,
		molassesV2: {
			friction: 120,
			tension: 400,
		},
		bouncy: {
			tension: 620,
			friction: 16,
		},
	} satisfies Record<string, SpringOptions>,
};

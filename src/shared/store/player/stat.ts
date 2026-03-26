import { PlayerStats, PlayerSave } from "shared/types/player-save";
import { calculateRequiredXp } from "shared/utils/math";
import { createProducer } from "@rbxts/reflex";

export interface StatState {
	readonly [player: string]: PlayerStats | undefined;
}

const initialState: StatState = {};

export const statsSlice = createProducer(initialState, {
	addXp: (state, player: string, amount: number) => {
		const stats = state[player];
		let level = stats?.level ?? 1;
		let xp = (stats?.xp ?? 0) + amount;

		while (xp >= calculateRequiredXp(level + 1)) {
			xp -= calculateRequiredXp(level + 1);
			level++;
		}

		return {
			...state,
			[player]: stats && {
				...stats,
				level: level,
				xp: xp,
			},
		};
	},

	loadPlayerData: (state, player: string, data: PlayerSave) => ({
		...state,
		[player]: data.stats,
	}),

	closePlayerData: (state, player: string) => ({
		...state,
		[player]: undefined,
	}),
});

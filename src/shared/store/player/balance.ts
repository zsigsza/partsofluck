import { PlayerBalanceType, PlayerBalance, PlayerSave } from "shared/types/player-save";
import { createProducer } from "@rbxts/reflex";

export interface BalanceState {
	readonly [player: string]: PlayerBalance | undefined;
}

const initialState: BalanceState = {};

export const balanceSlice = createProducer(initialState, {
	removeBalance: (state, player: string, balanceType: PlayerBalanceType, amount: number) => {
		const balance = state[player];

		return {
			...state,
			[player]: balance && {
				...balance,
				[balanceType]: balance[balanceType] - amount,
			},
		};
	},

	addBalance: (state, player: string, balanceType: PlayerBalanceType, amount: number) => {
		const balance = state[player];

		return {
			...state,
			[player]: balance && {
				...balance,
				[balanceType]: balance[balanceType] + amount,
			},
		};
	},

	loadPlayerData: (state, player: string, data: PlayerSave) => ({
		...state,
		[player]: data.balance,
	}),

	closePlayerData: (state, player: string) => ({
		...state,
		[player]: undefined,
	}),
});

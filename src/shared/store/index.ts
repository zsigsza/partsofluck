import { roundSlice } from "shared/store/round/round-slice";
import { playerSlice } from "shared/store/player";
import { CombineStates } from "@rbxts/reflex";

export type SharedState = CombineStates<typeof sharedSlices>;

export const sharedSlices = {
	player: playerSlice,
	round: roundSlice,
};

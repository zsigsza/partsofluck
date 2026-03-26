import { createProducer } from "@rbxts/reflex";

export interface MusicState {
	currentBGM: undefined | string;
	bgmVolume: number;
}

const initialState: MusicState = {
	currentBGM: undefined,
	bgmVolume: 0,
};

export const musicSlice = createProducer(initialState, {
	setBGM: (state, newBGM: string) => ({
		...state,
		currentBGM: newBGM,
	}),
});

import { RootState } from "client/store";

export function selectBGM(state: RootState) {
	return state.musicSlice.currentBGM;
}

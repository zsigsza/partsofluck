import { RootState } from "server/store";

export const selectLoadedPlayers = (state: RootState) => {
	return state.server.loadedPlayers;
};

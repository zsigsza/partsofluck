import { createProducer } from "@rbxts/reflex";

export interface ServerState {
	loadedPlayers: Array<Player>;
}

const initialState: ServerState = {
	loadedPlayers: [],
};

export const server = createProducer(initialState, {
	removePlayer: (state, player: Player) => ({
		...state,
		loadedPlayers: state.loadedPlayers.filter((p) => p.Name !== player.Name),
	}),

	playerLoaded: (state, player: Player) => ({
		...state,
		loadedPlayers: [...state.loadedPlayers, player],
	}),
});

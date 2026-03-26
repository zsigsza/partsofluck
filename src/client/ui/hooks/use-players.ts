import { useEventListener } from "@rbxts/pretty-react-hooks";
import { Players } from "@rbxts/services";
import { useState } from "@rbxts/react";

export function usePlayers() {
	const [players, setPlayers] = useState<Array<Player>>([]);

	useEventListener(Players.PlayerAdded, () => {
		setPlayers(Players.GetPlayers());
	});

	useEventListener(Players.PlayerRemoving, () => {
		setPlayers(Players.GetPlayers());
	});

	return players;
}

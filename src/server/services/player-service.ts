import { Service, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { remotes } from "shared/remotes";
import { store } from "server/store";
import { Trove } from "@rbxts/trove";

@Service()
export class PlayerService implements OnStart {
	onStart() {
		Players.PlayerRemoving.Connect((player) => {
			store.removePlayer(player);
		});
		Players.PlayerAdded.Connect((player) => {
			const trove = new Trove();

			trove.add(
				remotes.loaded.connect((remotePlayer) => {
					if (remotePlayer.Name !== player.Name) {
						return;
					}
					store.playerLoaded(player);
					trove.clean();
				}),
			);
			trove.add(
				Players.PlayerRemoving.Connect((removingPlayer) => {
					if (removingPlayer.Name !== player.Name) return;
					trove.clean();
				}),
			);
		});
	}
}

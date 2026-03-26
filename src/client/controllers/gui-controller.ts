import { precachePlayerAvatar } from "shared/utils/playerutil";
import { Controller, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { remotes } from "shared/remotes";
import { store } from "client/store";

@Controller()
export class GuiController implements OnStart {
	onStart() {
		remotes.gui.openShop.connect(() => {
			store.setPage({ page: "shop" });
		});

		remotes.gui.openLeaderboard.connect(() => {
			store.setPage({ page: "leaderboard" });
		});

		for (const player of Players.GetPlayers()) {
			precachePlayerAvatar(player);
		}

		Players.PlayerAdded.Connect((player) => {
			precachePlayerAvatar(player);
		});
	}
}

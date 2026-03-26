import { OnPlayerUnready, OnPlayerReady } from "server/hooks";
import { Service, OnStart, Modding } from "@flamework/core";
import { remotes } from "shared/remotes";

@Service()
export class RoundListener implements OnStart {
	private readonly playerReadyListener = new Set<OnPlayerReady>();
	private readonly playerUnreadyListener = new Set<OnPlayerUnready>();

	onStart() {
		Modding.onListenerAdded<OnPlayerReady>((obj) => this.playerReadyListener.add(obj));
		Modding.onListenerAdded<OnPlayerUnready>((obj) => this.playerUnreadyListener.add(obj));

		Modding.onListenerRemoved<OnPlayerReady>((obj) => this.playerReadyListener.delete(obj));
		Modding.onListenerRemoved<OnPlayerUnready>((obj) => this.playerUnreadyListener.delete(obj));

		remotes.round.readyUp.connect((player) => {
			for (const listener of this.playerReadyListener) {
				task.spawn(() => listener.onPlayerReady(player));
			}
		});

		remotes.round.unReady.connect((player) => {
			for (const listener of this.playerUnreadyListener) {
				task.spawn(() => listener.onPlayerUnready(player));
			}
		});
	}
}

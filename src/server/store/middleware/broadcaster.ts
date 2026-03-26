import { ProducerMiddleware, createBroadcaster } from "@rbxts/reflex";
import { IS_EDIT } from "shared/constants/game";
import { sharedSlices } from "shared/store";
import { remotes } from "shared/remotes";

export function broadcasterMiddleware(): ProducerMiddleware {
	if (IS_EDIT) {
		return () => (dispatch) => dispatch;
	}

	const broadcaster = createBroadcaster({
		dispatch: (player, actions) => {
			remotes.store.dispatch.fire(player, actions);
		},
		producers: sharedSlices,
	});

	remotes.store.start.connect((player) => {
		broadcaster.start(player);
	});

	return broadcaster.middleware;
}

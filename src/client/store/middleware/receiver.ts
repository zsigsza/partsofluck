import { createBroadcastReceiver, ProducerMiddleware } from "@rbxts/reflex";
import { IS_EDIT } from "shared/constants/game";
import { remotes } from "shared/remotes";

export function receiverMiddleware(): ProducerMiddleware {
	if (IS_EDIT) {
		return () => (dispatch) => dispatch;
	}

	const receiver = createBroadcastReceiver({
		start: () => {
			remotes.store.start.fire();
		},
	});

	remotes.store.dispatch.connect((actions) => {
		receiver.dispatch(actions);
	});

	return receiver.middleware;
}

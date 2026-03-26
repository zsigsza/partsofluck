import { broadcasterMiddleware } from "server/store/middleware/broadcaster";
import { combineProducers, InferState } from "@rbxts/reflex";
import { server } from "server/store/server/server-slice";
import { sharedSlices } from "shared/store";

export type RootState = InferState<typeof store>;

// eslint-disable-next-line @typescript-eslint/naming-convention
export function createStore() {
	const store = combineProducers({
		...sharedSlices,
		server,
	});

	store.applyMiddleware(broadcasterMiddleware());

	return store;
}

// eslint-disable-next-line @typescript-eslint/naming-convention
export const store = createStore();

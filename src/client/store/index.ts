import { notificationSlice } from "client/store/notification/notification-slice";
import { receiverMiddleware } from "client/store/middleware/receiver";
import { combineProducers, InferState } from "@rbxts/reflex";
import { musicSlice } from "client/store/music/music-slice";
import { menuSlice } from "client/store/menu/menu-slice";
import { sharedSlices } from "shared/store";

export type RootStore = typeof store;

export type RootState = InferState<RootStore>;

export function createStore() {
	const store = combineProducers({
		...sharedSlices,
		notificationSlice,
		musicSlice,
		menuSlice,
	});

	store.applyMiddleware(receiverMiddleware());
	return store;
}

export const store = createStore();

import { RootState } from "client/store";

export function selectNotifications(state: RootState) {
	return state.notificationSlice.notifications;
}

import { DiscriminatedNotificationData } from "shared/types/notification";
import { createProducer } from "@rbxts/reflex";

export interface NotificationState {
	notifications: Array<DiscriminatedNotificationData>;
}

const initialState: NotificationState = {
	notifications: [],
};

export const notificationSlice = createProducer(initialState, {
	sendNotification: (state, data: DiscriminatedNotificationData) => {
		data._timeSent = tick();

		return {
			...state,
			notifications: [...state.notifications, data],
		};
	},

	removeOldNotifications: (state) => ({
		...state,
		notifications: state.notifications.filter((n) => tick() - (n._timeSent ?? 0) < (n.duration ?? 5)),
	}),

	removeAllNotifications: (state) => ({
		...state,
		notifications: [],
	}),
});

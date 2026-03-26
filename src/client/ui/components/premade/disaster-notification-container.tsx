import { DisasterNotificationItem } from "client/ui/components/premade/disaster-notification-item";
import { DisasterNotification } from "shared/store/round/round-slice";
import React, { useEffect, useState, useMemo } from "@rbxts/react";
import { useEventListener } from "@rbxts/pretty-react-hooks";
import { Empty } from "client/ui/components/utils/empty";
import { useRem } from "client/ui/hooks/use-rem";
import { setInterval } from "@rbxts/set-timeout";
import { remotes } from "shared/remotes";

//TODO: There is a bug where it wont show the first notification due to server delay,
// just make a disaster notification array in the shared store and read from there.
export function DisasterNotificationContainer() {
	const rem = useRem();

	const [notifications, setNotifications] = useState<Array<{ info: DisasterNotification; time: number }>>([]);

	useEventListener(remotes.round.disasterNotification, (info) => {
		setNotifications([{ time: os.clock(), info: info }, ...notifications]);
	});

	const notificationElements = useMemo(() => {
		return notifications.map((notification, i) => {
			return (
				<DisasterNotificationItem
					cooldown={notification.info.cooldown}
					message={notification.info.message}
					name={notification.info.name}
					key={notification.time}
					order={i}
				/>
			);
		});
	}, [notifications]);

	useEffect(() => {
		const interval = setInterval(() => {
			const now = os.clock();
			setNotifications((ns) => ns.filter((n) => now - n.time < 10));
		}, 1);

		return () => {
			interval();
			setNotifications([]);
		};
	}, []);

	return (
		<Empty
			Position={new UDim2(1, -rem(1), 0.5, 0)}
			AnchorPoint={new Vector2(1, 0)}
			BackgroundTransparency={1}
			Size={new UDim2()}
		>
			<Empty AutomaticSize={"None"}>
				{notificationElements}
				<uilistlayout Padding={new UDim(0, rem(1))} HorizontalAlignment={"Right"} SortOrder={"LayoutOrder"} />
			</Empty>
		</Empty>
	);
}

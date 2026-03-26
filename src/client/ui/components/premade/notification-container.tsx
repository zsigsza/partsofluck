import {
	useEventListener,
	useUnmountEffect,
	useMountEffect,
	BindingOrValue,
	lerpBinding,
	mapBinding,
	useMotion,
} from "@rbxts/pretty-react-hooks";
import { DiscriminatedNotificationData, CurrencyNotification, AbilityNotification } from "shared/types/notification";
import { selectNotifications } from "client/store/notification/notification-selector";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { Padding } from "client/ui/components/primitive/padding";
import { ShaderCanvas } from "client/ui/components/utils/canvas";
import { rippleConfig, styles } from "shared/constants/theme";
import { Card } from "client/ui/components/primitive/card";
import { Empty } from "client/ui/components/utils/empty";
import Image from "client/ui/components/primitive/image";
import React, { useEffect, useMemo } from "@rbxts/react";
import { Show } from "client/ui/components/utils/show";
import { currencies } from "shared/constants/currency";
import { formatNumber } from "shared/utils/formatting";
import { FragmentFunction } from "client/utils/draw";
import { Shadow } from "client/ui/components/utils";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { setInterval } from "@rbxts/set-timeout";
import { IS_EDIT } from "shared/constants/game";
import { fireShader } from "client/ui/shaders";
import { remotes } from "shared/remotes";
import abilities from "shared/abilities";
import { store } from "client/store";
import { Trove } from "@rbxts/trove";

type Notification<T extends DiscriminatedNotificationData> = {
	order: number;
} & Omit<T, "type">;

export function NotificationContainer() {
	const { sendNotification } = store;
	const rem = useRem();

	const notifications = useSelector(selectNotifications);

	const nodes = useMemo(() => {
		return notifications.map((notification, i) => {
			switch (notification.type) {
				case "currency":
					return (
						<CurrencyNotification
							currency={notification.currency}
							duration={notification.duration}
							amount={notification.amount}
							key={notification._timeSent}
							order={i}
						/>
					);
				case "ability":
					return (
						<AbilityNotification
							abilityId={notification.abilityId}
							duration={notification.duration}
							key={notification._timeSent}
							order={i}
						/>
					);

				default:
					break;
			}
		});
	}, [notifications]);

	useEventListener(remotes.gui.sendNotification, (data) => {
		sendNotification(data);
	});

	useEffect(() => {
		const interval = setInterval(() => {
			store.removeOldNotifications();
		}, 0.1);

		return () => {
			interval();
		};
	}, []);

	return (
		<Empty Size={new UDim2()}>
			<uilistlayout Padding={new UDim(0, rem(0.5))} VerticalAlignment={"Center"} SortOrder={"LayoutOrder"} />
			<Padding allPadding={new UDim(0, rem(0.5))} />
			{nodes}
			<Show when={IS_EDIT}>
				<CurrencyNotification currency={"bits"} amount={3612} order={0} />
				<CurrencyNotification currency={"crystals"} amount={8261} order={0} />
			</Show>
		</Empty>
	);
}

export interface BaseNotificationProps {
	content: BindingOrValue<string>;
	shader?: FragmentFunction;
	duration: number;
	shadow?: Color3;
	image: string;
	order: number;
}

export function BaseNotification({ duration, content, shader, shadow, image, order }: BaseNotificationProps) {
	const rem = useRem();

	const trove = new Trove();

	const [transition, transitionMotion] = useMotion(0);
	const [delayedTransition, delayedTransitionMotion] = useMotion(0);

	useMountEffect(() => {
		transitionMotion.spring(1, rippleConfig.spring.wobbly);
		delayedTransitionMotion.tween(1, {
			direction: Enum.EasingDirection.Out,
			style: Enum.EasingStyle.Exponential,
			delayTime: 0.5,
			time: 0.5,
		});

		if (IS_EDIT) return;
		trove.addPromise(
			Promise.delay(duration * 0.95).andThen(() => {
				delayedTransitionMotion.tween(0, {
					direction: Enum.EasingDirection.Out,
					style: Enum.EasingStyle.Exponential,
					time: 0.5,
				});

				transitionMotion.tween(0, {
					direction: Enum.EasingDirection.Out,
					style: Enum.EasingStyle.Exponential,
					time: 0.5,
				});
			}),
		);
	});

	useUnmountEffect(() => {
		trove.clean();
	});

	return (
		<Empty LayoutOrder={order} Size={new UDim2()}>
			<uilistlayout
				Padding={mapBinding(lerpBinding(delayedTransition, 1, 0), (p1) => {
					return new UDim(0, -rem(3) * p1);
				})}
				FillDirection={"Horizontal"}
				VerticalAlignment={"Center"}
			/>
			<Empty Size={UDim2.fromOffset(rem(3), rem(3))} AutomaticSize={"None"} ZIndex={5}>
				<Shadow shadowTransparency={lerpBinding(transition, 1, 0.7)} shadowColor={shadow} shadowPosition={0} />
				<Card
					size={lerpBinding(transition, UDim2.fromOffset(rem(5), rem(5)), UDim2.fromOffset(rem(3), rem(3)))}
					groupTransparency={lerpBinding(transition, 1, 0)}
					position={UDim2.fromScale(0.5, 0.5)}
					anchorPoint={new Vector2(0.5, 0.5)}
					color={styles.base}
				>
					<Padding allPadding={new UDim(0, rem(0.5))} />
					<Image Size={UDim2.fromScale(1, 1)} Image={image} />
				</Card>
			</Empty>
			<Empty
				BackgroundTransparency={lerpBinding(delayedTransition, 1, 0)}
				Size={UDim2.fromOffset(0, rem(2))}
				BackgroundColor3={styles.base}
				BorderSizePixel={1}
				AutomaticSize={"X"}
			>
				<uilistlayout VerticalAlignment={"Center"} FillDirection={"Horizontal"} />
				<Show when={shader !== undefined}>
					<Padding paddingRight={new UDim(0, rem(0.5))} />

					<ShaderCanvas
						transparency={lerpBinding(delayedTransition, 1, 0)}
						size={UDim2.fromOffset(rem(2), rem(2))}
						fragment={shader!}
						scale={2}
					/>
				</Show>

				<Show when={shader === undefined}>
					<Padding paddingX={new UDim(0, rem(0.5))} />
				</Show>

				<TextLabel
					textTransparency={lerpBinding(delayedTransition, 1, 0)}
					textXAlignment={Enum.TextXAlignment.Left}
					automaticSize={Enum.AutomaticSize.X}
					text={content}
					shadow
				/>
			</Empty>
		</Empty>
	);
}

export function CurrencyNotification({ duration = 5, currency, amount, order }: Notification<CurrencyNotification>) {
	const currencyInfo = currencies[currency];

	return (
		<BaseNotification
			content={`Got ${formatNumber(amount)} ${amount !== 1 ? `${currencyInfo.name}s` : currencyInfo.name}`}
			shader={currency === "crystals" ? fireShader(currencyInfo.color, -90, true) : undefined}
			shadow={currencyInfo.color}
			image={currencyInfo.image}
			duration={duration}
			order={order}
		/>
	);
}

export function AbilityNotification({ duration = 5, abilityId, order }: Notification<AbilityNotification>) {
	const abilityInfo = abilities[abilityId];

	return (
		<BaseNotification
			content={`Unlocked ${abilityInfo.name} ability!`}
			image={abilityInfo.image}
			shadow={styles.accent}
			duration={duration}
			order={order}
		/>
	);
}

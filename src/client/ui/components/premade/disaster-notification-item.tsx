import { useUnmountEffect, composeBindings, useMountEffect, useMotion } from "@rbxts/pretty-react-hooks";
import { BaseProgress } from "client/ui/components/primitive/base-progress";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { Padding } from "client/ui/components/primitive/padding";
import { rippleConfig, styles } from "shared/constants/theme";
import { Card } from "client/ui/components/primitive/card";
import { Empty } from "client/ui/components/utils/empty";
import { useRem } from "client/ui/hooks/use-rem";
import React, { useMemo } from "@rbxts/react";
import { Trove } from "@rbxts/trove";

export interface NotificationProps {
	cooldown: number;
	message: string;
	order?: number;
	name: string;
}

export function DisasterNotificationItem({ cooldown, message, order, name }: NotificationProps) {
	const rem = useRem();
	const TEXT_SIZE = rem(1.2);
	const PADDING = rem(0.5);

	const trove = new Trove();

	const [nameTextWidth, nameTextWidthMotion] = useMotion(0);
	const [affectTextWidth, affectTextWidthMotion] = useMotion(0);
	const [cardTransparency, cardTransparencyMotion] = useMotion(0);
	const [cardSize, cardSizeMotion] = useMotion(0);

	const [progress, progressMotion] = useMotion(0);

	const { size } = useMemo(() => {
		const size = composeBindings(nameTextWidth, affectTextWidth, cardSize, (n, a, cs) => {
			return new UDim2(0, rem(0) + math.max(n, a) + PADDING * 2 + cs, 0, rem(2) + PADDING + cs);
		});

		return { size };
	}, [rem]);

	useMountEffect(() => {
		progressMotion.tween(100, {
			style: Enum.EasingStyle.Exponential,
			direction: Enum.EasingDirection.In,
			time: cooldown,
		});
		trove.addPromise(
			Promise.delay(cooldown)
				.andThen(() => {
					cardTransparencyMotion.spring(0.5);
					cardSizeMotion.spring(0, rippleConfig.spring.wobbly);
					cardSizeMotion.impulse(1);
				})
				.andThenCall(Promise.delay, 4.5)
				.andThen(() => {
					cardTransparencyMotion.spring(1);
				}),
		);
	});

	useUnmountEffect(() => {
		trove.clean();
	});

	return (
		<Card
			automaticSize={Enum.AutomaticSize.Y}
			groupTransparency={cardTransparency}
			color={styles.base}
			layoutOrder={order}
			size={size}
		>
			<TextLabel
				onTextBoundChanged={(newSize) => {
					nameTextWidthMotion.spring(newSize.X);
				}}
				textXAlignment={Enum.TextXAlignment.Left}
				textYAlignment={Enum.TextYAlignment.Top}
				size={UDim2.fromOffset(1, TEXT_SIZE)}
				textSize={TEXT_SIZE}
				text={name}
			/>
			<TextLabel
				onTextBoundChanged={(newSize) => {
					affectTextWidthMotion.spring(newSize.X);
				}}
				textXAlignment={Enum.TextXAlignment.Left}
				textYAlignment={Enum.TextYAlignment.Top}
				size={UDim2.fromOffset(1, TEXT_SIZE)}
				textSize={TEXT_SIZE - rem(0.2)}
				textTransparency={0.5}
				text={message}
			/>

			<Empty Size={UDim2.fromOffset(0, PADDING * 2)}>
				<BaseProgress size={new UDim2(1, 0, 0, rem(0.5))} value={progress} disableTween />
				<uilistlayout VerticalAlignment={"Bottom"} FillDirection={"Horizontal"} />
			</Empty>
			<Padding allPadding={new UDim(0, PADDING)} />
			<uilistlayout FillDirection={"Vertical"} />
		</Card>
	);
}

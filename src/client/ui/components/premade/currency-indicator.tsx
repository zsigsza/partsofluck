import { composeBindings, useMountEffect, useMotion } from "@rbxts/pretty-react-hooks";
import { selectPlayerBalance } from "shared/store/player/player-selectors";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { Padding } from "client/ui/components/primitive/padding";
import React, { useEffect, useMemo, useRef } from "@rbxts/react";
import { rippleConfig, styles } from "shared/constants/theme";
import { PlayerBalanceType } from "shared/types/player-save";
import { LocalPlayer } from "client/constants/local-player";
import { Card } from "client/ui/components/primitive/card";
import Image from "client/ui/components/primitive/image";
import { Empty } from "client/ui/components/utils/empty";
import { currencies } from "shared/constants/currency";
import { formatNumber } from "shared/utils/formatting";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";

export interface CurrencyIndicatorProps {
	currency: PlayerBalanceType;
	anchorPosition?: Vector2;
	position?: UDim2;
}

export function CurrencyIndicator({ anchorPosition, currency, position }: CurrencyIndicatorProps) {
	const rem = useRem();
	const [currencyAmount, currencyAmountMotion] = useMotion(0);

	const currencyInfo = currencies[currency];

	const [textWidth, textWidthMotion] = useMotion(0);
	const [textSize, textSizeMotion] = useMotion(1);
	const balance = useSelector(selectPlayerBalance(LocalPlayer.Name));
	const lastAmount = useRef(0);

	useMountEffect(() => {
		if (balance === undefined) return;
		lastAmount.current = balance[currency];
		currencyAmountMotion.spring(balance[currency], rippleConfig.spring.molasses);
	});

	useEffect(() => {
		if (balance === undefined) return;

		if (balance[currency] - lastAmount.current !== 0) {
			currencyAmountMotion.spring(balance[currency], rippleConfig.spring.molasses);
			textSizeMotion.spring(1, rippleConfig.spring.bouncy);
			textSizeMotion.impulse(0.02);
		}

		lastAmount.current = balance[currency];
	}, [balance]);

	const { size } = useMemo(() => {
		const size = composeBindings(textWidth, textSize, (p1, p2) => {
			return new UDim2(0, (p1 + rem(3)) * p2, 0, rem(2) * p2);
		});

		return { size };
	}, [rem]);

	return (
		<frame
			AutomaticSize={Enum.AutomaticSize.XY}
			AnchorPoint={anchorPosition}
			BackgroundTransparency={1}
			BorderSizePixel={0}
			Position={position}
		>
			<Card anchorPoint={new Vector2(0, 0)} color={styles.base} size={size}>
				<Empty Size={new UDim2(0, rem(2), 1, 0)} AutomaticSize={"None"}>
					<Padding allPadding={new UDim(0, rem(0.25))} />
					<Image Size={UDim2.fromScale(1, 1)} Image={currencyInfo.image} />
				</Empty>
				<TextLabel
					onTextBoundChanged={(newSize) => {
						textWidthMotion.spring(newSize.X);
					}}
					text={currencyAmount.map((v) => tostring(formatNumber(math.round(v))))}
					textXAlignment={Enum.TextXAlignment.Left}
					position={UDim2.fromScale(0, 0.45)}
					anchorPoint={new Vector2(0, 0.5)}
					size={UDim2.fromScale(1, 1)}
					textSize={rem(1.25)}
					shadow
				/>

				<uilistlayout Padding={new UDim(0, rem(0.5))} FillDirection={"Horizontal"} />
			</Card>
		</frame>
	);
}

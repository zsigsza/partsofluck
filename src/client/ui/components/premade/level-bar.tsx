import { selectPlayerLevel, selectPlayerXp } from "shared/store/player/player-selectors";
import { BindingOrValue, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { BaseProgress } from "client/ui/components/primitive/base-progress";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { useInputDevice } from "client/ui/hooks/use-input-device";
import { rippleConfig, styles } from "shared/constants/theme";
import { LocalPlayer } from "client/constants/local-player";
import { Empty } from "client/ui/components/utils/empty";
import React, { useEffect, useMemo } from "@rbxts/react";
import { calculateRequiredXp } from "shared/utils/math";
import { formatNumber } from "shared/utils/formatting";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";

export interface LevelBarProps {
	anchorPoint?: BindingOrValue<Vector2>;
	position?: BindingOrValue<UDim2>;
}

export function LevelBar({ anchorPoint, position }: LevelBarProps) {
	const rem = useRem();

	const level = useSelector(selectPlayerLevel(LocalPlayer.Name));
	const requiredXp = useMemo(() => {
		return calculateRequiredXp(level + 1);
	}, [level]);
	const xp = useSelector(selectPlayerXp(LocalPlayer.Name));

	const [xpTextWidth, xpTextWidthMotion] = useMotion(0);
	const [requiredXpTextWidth, requiredXpTextWidthMotion] = useMotion(0);

	const [xpValue, xpValueMotion] = useMotion(0);
	const [requiredXpValue, requiredXpValueMotion] = useMotion(0);

	const { requiredXpSize, xpSize } = useMemo(() => {
		const xpSize = xpTextWidth.map((width) => {
			return new UDim2(0, width + rem(0.25), 0, rem(2));
		});
		const requiredXpSize = requiredXpTextWidth.map((width) => {
			return new UDim2(0, width, 0, rem(1));
		});

		return { requiredXpSize, xpSize };
	}, [rem]);

	useEffect(() => {
		xpValueMotion.spring(xp, rippleConfig.spring.molasses);
		requiredXpValueMotion.spring(requiredXp, rippleConfig.spring.molasses);
	}, [xp, requiredXp]);

	return (
		<Empty
			// AnchorPoint={anchorPoint}
			// Position={position}
			Position={new UDim2(useInputDevice() === "touch" ? 0.5 : 0, rem(1), 1, rem(-1))}
			AnchorPoint={new Vector2(useInputDevice() === "touch" ? 0.5 : 0, 1)}
			Size={new UDim2()}
		>
			<Empty AutomaticSize={Enum.AutomaticSize.Y} Size={new UDim2()}>
				<Empty Size={new UDim2()}>
					<TextLabel
						textYAlignment={Enum.TextYAlignment.Bottom}
						automaticSize={Enum.AutomaticSize.XY}
						text={`LVL ${level}`}
						textSize={rem(1.25)}
					/>

					<uilistlayout Padding={new UDim(0, rem(0.25))} FillDirection={"Horizontal"} VerticalAlignment={"Bottom"} />
				</Empty>
				<Empty Size={new UDim2()}>
					<TextLabel
						onTextBoundChanged={(newSize) => {
							xpTextWidthMotion.spring(newSize.X);
						}}
						text={mapBinding(xpValue, (v) => `${formatNumber(math.round(v))} XP`)}
						textYAlignment={Enum.TextYAlignment.Bottom}
						textSize={rem(1.5)}
						size={xpSize}
					/>
					<TextLabel
						textYAlignment={Enum.TextYAlignment.Bottom}
						size={UDim2.fromOffset(rem(0.5), rem(2))}
						textTransparency={0.5}
						text={"/"}
					/>
					<TextLabel
						onTextBoundChanged={(newSize) => {
							requiredXpTextWidthMotion.spring(newSize.X);
						}}
						text={mapBinding(requiredXpValue, (v) => tostring(math.round(v)))}
						textYAlignment={Enum.TextYAlignment.Bottom}
						textTransparency={0.5}
						size={requiredXpSize}
					/>

					<uilistlayout Padding={new UDim(0, rem(0.25))} FillDirection={"Horizontal"} VerticalAlignment={"Bottom"} />
				</Empty>
				<uilistlayout HorizontalFlex={"SpaceBetween"} FillDirection={"Horizontal"} VerticalAlignment={"Bottom"} />
				<uiflexitem ItemLineAlignment={"Stretch"} FlexMode={"Fill"} />
			</Empty>
			<BaseProgress
				size={UDim2.fromOffset(rem(20), rem(1))}
				fillColor={styles.charge}
				maxValue={requiredXp}
				value={xp}
			/>
			<uilistlayout Padding={new UDim(0, rem(0.5))} FillDirection={"Vertical"} />
		</Empty>
	);
}

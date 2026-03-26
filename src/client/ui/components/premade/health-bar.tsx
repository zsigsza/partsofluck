import { BindingOrValue, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { BaseProgress } from "client/ui/components/primitive/base-progress";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { useInputDevice } from "client/ui/hooks/use-input-device";
import { rippleConfig, styles } from "shared/constants/theme";
import { Empty } from "client/ui/components/utils/empty";
import React, { useEffect, useMemo } from "@rbxts/react";
import { useHealth } from "client/ui/hooks/use-health";
import { useRem } from "client/ui/hooks/use-rem";

export interface HealthBarProps {
	anchorPoint?: BindingOrValue<Vector2>;
	position?: BindingOrValue<UDim2>;
}

export function HealthBar({ anchorPoint, position }: HealthBarProps) {
	const rem = useRem();

	const [health, maxHealth] = useHealth();

	const [healthTextWidth, healthTextWidthMotion] = useMotion(0);
	const [maxHealthTextWidth, maxHealthTextWidthMotion] = useMotion(0);

	const [healthValue, healthValueMotion] = useMotion(0);
	const [maxHealthValue, maxHealthValueMotion] = useMotion(0);

	const { maxHealthSize, healthSize } = useMemo(() => {
		const healthSize = healthTextWidth.map((width) => {
			return new UDim2(0, width, 0, rem(2));
		});
		const maxHealthSize = maxHealthTextWidth.map((width) => {
			return new UDim2(0, width, 0, rem(1));
		});

		return { maxHealthSize, healthSize };
	}, [rem]);

	useEffect(() => {
		healthValueMotion.spring(health, rippleConfig.spring.molasses);
		maxHealthValueMotion.spring(maxHealth, rippleConfig.spring.molasses);
	}, [health, maxHealth]);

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
						onTextBoundChanged={(newSize) => {
							healthTextWidthMotion.spring(newSize.X);
						}}
						text={mapBinding(healthValue, (v) => tostring(math.round(v)))}
						textYAlignment={Enum.TextYAlignment.Bottom}
						size={healthSize}
						textSize={rem(2)}
					/>
					<TextLabel
						textYAlignment={Enum.TextYAlignment.Bottom}
						size={UDim2.fromOffset(rem(0.5), rem(2))}
						textTransparency={0.5}
						text={"/"}
					/>
					<TextLabel
						onTextBoundChanged={(newSize) => {
							maxHealthTextWidthMotion.spring(newSize.X);
						}}
						text={mapBinding(maxHealthValue, (v) => tostring(math.round(v)))}
						textYAlignment={Enum.TextYAlignment.Bottom}
						textTransparency={0.5}
						size={maxHealthSize}
					/>

					<uilistlayout Padding={new UDim(0, rem(0.25))} FillDirection={"Horizontal"} VerticalAlignment={"Bottom"} />
				</Empty>
				<uilistlayout HorizontalFlex={"SpaceBetween"} FillDirection={"Horizontal"} VerticalAlignment={"Bottom"} />
				<uiflexitem ItemLineAlignment={"Stretch"} FlexMode={"Fill"} />
			</Empty>
			<BaseProgress
				size={UDim2.fromOffset(rem(20), rem(1))}
				fillColor={styles.success}
				maxValue={maxHealth}
				value={health}
			/>
			<uilistlayout Padding={new UDim(0, rem(0.5))} FillDirection={"Vertical"} />
		</Empty>
	);
}

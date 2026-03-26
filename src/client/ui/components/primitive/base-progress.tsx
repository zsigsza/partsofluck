import { getBindingValue, composeBindings, BindingOrValue, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { ShaderCanvas } from "client/ui/components/utils/canvas";
import { rippleConfig, styles } from "shared/constants/theme";
import { Show } from "client/ui/components/utils/show";
import React, { useEffect } from "@rbxts/react";
import { fireShader } from "client/ui/shaders";
import { SpringOptions } from "@rbxts/ripple";

export interface BaseProgressProps extends React.PropsWithChildren {
	backgroundColor?: BindingOrValue<Color3>;

	spring?: BindingOrValue<SpringOptions>;
	direction?: "Horizontal" | "Vertical";
	fillColor?: BindingOrValue<Color3>;
	maxValue?: BindingOrValue<number>;
	segments?: BindingOrValue<number>;
	position?: BindingOrValue<UDim2>;
	value?: BindingOrValue<number>;

	size?: BindingOrValue<UDim2>;

	disableTween?: boolean;
	shader?: boolean;
	invert?: boolean;
}

/**
 * @example
 * ```tsx
 * <BaseProgress maxValue={100} value={45} />
 * ```
 */
export function BaseProgress({
	backgroundColor = styles.base,
	fillColor = styles.danger,
	direction = "Horizontal",
	maxValue = 100,
	invert = false,
	shader = true,
	disableTween,
	segments = 1,
	value = 0,
	position,
	children,
	spring,
	size,
}: BaseProgressProps) {
	let anchorPoint = new Vector2(0, 0);
	let fillPosition = UDim2.fromScale(0, 0);
	const [progressSize, progressSizeMotion] = useMotion(0);

	if (direction === "Horizontal") {
		anchorPoint = new Vector2(invert ? 1 : 0, 0);
		fillPosition = UDim2.fromScale(invert ? 1 : 0, 0);
	} else {
		anchorPoint = new Vector2(0, invert ? 0 : 1);
		fillPosition = UDim2.fromScale(0, invert ? 0 : 1);
	}
	useEffect(() => {
		if (disableTween) return;
		const currentValue = getBindingValue(value);
		const currentMaxValue = getBindingValue(maxValue);
		const currentSpring = getBindingValue(spring);

		if (currentMaxValue && currentMaxValue > 0) {
			progressSizeMotion.spring(
				math.clamp(currentValue / currentMaxValue, 0, 1),
				currentSpring ?? rippleConfig.spring.molasses,
			);
		} else {
			progressSizeMotion.spring(0, currentSpring ?? rippleConfig.spring.molasses);
		}
	}, [maxValue, spring, value]);

	return (
		<frame
			BackgroundColor3={backgroundColor}
			BackgroundTransparency={0}
			Position={position}
			BorderSizePixel={1}
			ClipsDescendants
			Size={size}
		>
			<frame
				Size={
					disableTween
						? composeBindings(value, maxValue, (v, mx) => {
								return direction === "Horizontal"
									? UDim2.fromScale(math.clamp(v / mx, 0, 1), 1)
									: UDim2.fromScale(1, math.clamp(v / mx, 0, 1));
							})
						: mapBinding(progressSize, (value) => {
								return direction === "Horizontal"
									? UDim2.fromScale(math.clamp(value, 0, 1), 1)
									: UDim2.fromScale(1, math.clamp(value, 0, 1));
							})
				}
				BackgroundColor3={fillColor}
				AnchorPoint={anchorPoint}
				Position={fillPosition}
				BorderSizePixel={0}
			>
				<Show when={shader}>
					<ShaderCanvas
						fragment={fireShader(getBindingValue(fillColor), 90, true)}
						position={UDim2.fromScale(1, 0)}
						anchorPoint={new Vector2(1, 0)}
						size={new UDim2(0, 50, 1, 0)}
						renderFix
						scale={2}
					/>
				</Show>
			</frame>

			{children}
		</frame>
	);
}

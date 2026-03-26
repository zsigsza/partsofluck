import { useUpdateEffect, getBindingValue, BindingOrValue, mapBinding } from "@rbxts/pretty-react-hooks";
import { rippleConfig, styles } from "shared/constants/theme";
import Image from "client/ui/components/primitive/image";
import React, { useState, useMemo } from "@rbxts/react";
import { Shadow } from "client/ui/components/utils";
import { brighten } from "shared/utils/color-utils";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import { useMotion } from "client/ui/hooks";

export interface BaseButtonProps extends React.PropsWithChildren {
	clipsDescendants?: BindingOrValue<boolean>;
	onHover?: (hovered: boolean) => void;
	onPress?: (pressed: boolean) => void;
	disabled?: BindingOrValue<boolean>;
	enabled?: BindingOrValue<boolean>;
	position?: BindingOrValue<UDim2>;
	zIndex?: BindingOrValue<number>;
	color?: BindingOrValue<Color3>;
	size?: BindingOrValue<UDim2>;
	onMouseEnter?: () => void;
	onMouseLeave?: () => void;
	onMouseDown?: () => void;
	onMouseUp?: () => void;
	onClick?: () => void;
}

export function BaseButton({
	color = new Color3(128, 128, 128),
	clipsDescendants = false,
	size = new UDim2(),
	enabled = true,
	onMouseEnter,
	onMouseLeave,
	onMouseDown,
	onMouseUp,
	children,
	position,
	disabled,
	onClick,
	onHover,
	onPress,
	zIndex,
}: BaseButtonProps) {
	const rem = useRem();
	const [hover, setHover] = useState(false);
	const [press, setPress] = useState(false);

	const [strokeSize, strokeSizeMotion] = useMotion(75);
	const [strokeOpacity, strokeOpacityMotion] = useMotion(1);
	const [glowOpacity, glowOpacityMotion] = useMotion(1);
	const [strokeThickness, strokeThicknessMotion] = useMotion(0);
	const [buttonSize, buttonSizeMotion] = useMotion(1);

	const hoverColor = useMemo(() => {
		const brighterColor = brighten(getBindingValue(color), 1.2).ToHSV();
		brighterColor[0] += 20;
		const newColor = Color3.fromHSV(brighterColor[0], brighterColor[1], brighterColor[2]);
		return newColor;
	}, [color]);

	useUpdateEffect(() => {
		strokeOpacityMotion.spring(hover ? 0 : 1, rippleConfig.spring.wobbly);
		strokeThicknessMotion.spring(hover ? 2 : 0, rippleConfig.spring.stiff);
		glowOpacityMotion.tween(hover ? 0.5 : 1, {
			direction: Enum.EasingDirection.Out,
			style: Enum.EasingStyle.Exponential,
			time: 2,
		});
		strokeSizeMotion.tween(hover ? 0 : 75, {
			direction: Enum.EasingDirection.Out,
			style: Enum.EasingStyle.Exponential,
			time: 0.6,
		});
	}, [hover]);

	useUpdateEffect(() => {
		if (press) {
			buttonSizeMotion.spring(0.9, rippleConfig.spring.bouncy);
		} else if (hover) {
			buttonSizeMotion.spring(1.05, rippleConfig.spring.bouncy);
		} else {
			buttonSizeMotion.spring(1, rippleConfig.spring.bouncy);
		}
	}, [press, hover]);

	useUpdateEffect(() => {
		onHover?.(hover);
	}, [hover]);

	useUpdateEffect(() => {
		onPress?.(press);
	}, [press]);
	return (
		<textbutton
			Event={{
				MouseButton1Down: () => {
					if (!enabled) return;
					onMouseDown?.();
					setPress(true);
				},
				MouseButton1Up: () => {
					if (!enabled) return;
					onMouseUp?.();
					setPress(false);
				},
				MouseLeave: () => {
					onMouseLeave?.();
					setHover(false);
				},
				MouseEnter: () => {
					onMouseEnter?.();
					setHover(true);
				},
				Activated: enabled ? onClick : undefined,
			}}
			AnchorPoint={new Vector2(0.5, 0.5)}
			BackgroundTransparency={1}
			Interactable={!disabled}
			AutoButtonColor={false}
			Position={position}
			BorderSizePixel={0}
			Active={enabled}
			ZIndex={zIndex}
			Size={size}
			Text={""}
		>
			<frame
				Size={buttonSize.map((v) => UDim2.fromScale(v, v))}
				BackgroundColor3={disabled ? styles.base : color}
				Position={UDim2.fromScale(0.5, 0.5)}
				AnchorPoint={new Vector2(0.5, 0.5)}
				ClipsDescendants={clipsDescendants}
				BorderSizePixel={1}
			>
				<frame Size={UDim2.fromScale(1, 1)} BackgroundTransparency={1} BorderSizePixel={0} ClipsDescendants>
					<Shadow
						shadowTransparency={glowOpacity}
						shadowColor={hoverColor}
						shadowPosition={rem(2)}
						shadowSize={rem(0.2)}
					/>
					<Image
						Size={mapBinding(size, (s) => {
							return s.add(new UDim2(s.X.Scale, s.X.Offset * 0.4, s.Y.Scale, s.Y.Offset * 0.4));
						})}
						TileSize={UDim2.fromOffset(rem(2), rem(2))}
						Position={UDim2.fromScale(0.5, 0.5)}
						AnchorPoint={new Vector2(0.5, 0.5)}
						Image={images.utils.tiledBg}
						ImageTransparency={0.5}
						ImageColor3={color}
						ScaleType={"Tile"}
					/>
					{/* <ShaderCanvas
						size={mapBinding(size, (s) => {
							return s.add(new UDim2(s.X.Scale, s.X.Offset * 0.4, s.Y.Scale, s.Y.Offset * 0.4));
						})}
						position={UDim2.fromScale(0.5, 0.5)}
						anchorPoint={new Vector2(0.5, 0.5)}
						fragment={fireShader()}
						renderCap={hz(144)}
						renderFix
						scale={4}
					/> */}
				</frame>

				<frame
					Size={strokeSize.map((v) => new UDim2(1, v, 1, v))}
					Position={UDim2.fromScale(0.5, 0.5)}
					AnchorPoint={new Vector2(0.5, 0.5)}
					BackgroundTransparency={1}
				>
					<uistroke Transparency={strokeOpacity} Color={new Color3(1, 1, 1)} Thickness={strokeThickness} />
				</frame>
				{children}
			</frame>
		</textbutton>
	);
}

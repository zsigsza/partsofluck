import { composeBindings, BindingOrValue } from "@rbxts/pretty-react-hooks";
import { getFont, styles } from "shared/constants/theme";
import { useRem } from "client/ui/hooks/use-rem";
import React from "@rbxts/react";

interface TextLabelProps extends React.PropsWithChildren {
	onTextBoundChanged?: (newSize: Vector2) => void;
	textTransparency?: BindingOrValue<number>;
	invertShadow?: BindingOrValue<boolean>;
	anchorPoint?: BindingOrValue<Vector2>;
	textXAlignment?: Enum.TextXAlignment;
	textYAlignment?: Enum.TextYAlignment;
	textScaled?: BindingOrValue<boolean>;
	textColor?: BindingOrValue<Color3>;
	automaticSize?: Enum.AutomaticSize;
	textSize?: BindingOrValue<number>;
	position?: BindingOrValue<UDim2>;
	shadow?: BindingOrValue<boolean>;
	text?: BindingOrValue<string>;
	size?: BindingOrValue<UDim2>;

	font?: Font;
}

export function TextLabel({
	textYAlignment = Enum.TextYAlignment.Center,
	textXAlignment = Enum.TextXAlignment.Center,
	automaticSize = Enum.AutomaticSize.None,
	position = UDim2.fromScale(0, 0),
	anchorPoint = new Vector2(0, 0),
	textColor = new Color3(1, 1, 1),
	size = UDim2.fromScale(0, 0),
	textTransparency = 0,
	invertShadow = false,
	text = "undefined",
	onTextBoundChanged,
	font = getFont(),
	shadow = false,
	textScaled,
	children,
	textSize,
}: TextLabelProps) {
	const rem = useRem();

	return (
		<frame AutomaticSize={automaticSize} BackgroundTransparency={1} Position={position} Size={size}>
			<textlabel
				Change={{
					TextBounds: (rbx) => {
						onTextBoundChanged?.(new Vector2(rbx.TextBounds.X, rbx.TextBounds.Y));
					},
				}}
				TextTransparency={textTransparency}
				TextXAlignment={textXAlignment}
				TextYAlignment={textYAlignment}
				TextSize={textSize ?? rem(1)}
				AutomaticSize={automaticSize}
				Size={UDim2.fromScale(1, 1)}
				BackgroundTransparency={1}
				AnchorPoint={anchorPoint}
				TextScaled={textScaled}
				TextColor3={textColor}
				Position={position}
				BorderSizePixel={0}
				FontFace={font}
				Text={text}
				ZIndex={2}
			>
				{children}
			</textlabel>
			{shadow ? (
				<textlabel
					Position={composeBindings(position, (shadowPosition) => {
						return shadowPosition.add(UDim2.fromOffset(0, rem(0.3)));
					})}
					Size={composeBindings(size, (newSize) => {
						return newSize.sub(UDim2.fromOffset(0, rem(0.3)));
					})}
					TextColor3={invertShadow ? styles.white : styles.black}
					TextTransparency={textTransparency}
					TextXAlignment={textXAlignment}
					TextYAlignment={textYAlignment}
					AutomaticSize={automaticSize}
					TextSize={textSize ?? rem(1)}
					BackgroundTransparency={1}
					AnchorPoint={anchorPoint}
					TextScaled={textScaled}
					BorderSizePixel={0}
					FontFace={font}
					Text={text}
				/>
			) : undefined}
		</frame>
	);
}

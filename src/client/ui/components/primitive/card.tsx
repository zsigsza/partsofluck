import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import React from "@rbxts/react";

export interface CardProps extends React.PropsWithChildren {
	automaticSize?: BindingOrValue<Enum.AutomaticSize>;
	groupTransparency?: BindingOrValue<number>;
	anchorPoint?: BindingOrValue<Vector2>;
	layoutOrder?: BindingOrValue<number>;
	position?: BindingOrValue<UDim2>;
	color?: BindingOrValue<Color3>;
	size?: BindingOrValue<UDim2>;
}

export function Card({
	anchorPoint = new Vector2(0.5, 0.5),
	groupTransparency,
	automaticSize,
	layoutOrder,
	position,
	children,
	color,
	size,
}: CardProps) {
	return (
		<canvasgroup
			GroupTransparency={groupTransparency}
			AutomaticSize={automaticSize}
			BackgroundTransparency={0}
			LayoutOrder={layoutOrder}
			AnchorPoint={anchorPoint}
			BackgroundColor3={color}
			Position={position}
			BorderSizePixel={1}
			ClipsDescendants
			Size={size}
		>
			{children}
		</canvasgroup>
	);
}

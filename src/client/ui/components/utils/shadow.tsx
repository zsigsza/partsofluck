import { composeBindings } from "@rbxts/pretty-react-hooks";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import React from "@rbxts/react";

interface ShadowProps extends React.PropsWithChildren {
	shadowSize?: React.Binding<number | UDim2> | number | UDim2;
	shadowTransparency?: React.Binding<number> | number;
	shadowPosition?: React.Binding<number> | number;
	shadowColor?: React.Binding<Color3> | Color3;
	shadowBlur?: number;
	zIndex?: number;
}

const IMAGE_SIZE = new Vector2(512, 512);
const BLUR_RADIUS = 80;

export function Shadow({
	shadowColor = new Color3(),
	shadowTransparency = 0.5,
	shadowBlur = 1,
	shadowPosition,
	shadowSize = 0,
	zIndex = -1,
	children,
}: ShadowProps) {
	const rem = useRem();

	shadowPosition ??= rem(1);

	return (
		<imagelabel
			Size={composeBindings(shadowSize, (size) => {
				const sizeOffsetScaled = rem(BLUR_RADIUS * shadowBlur, "pixel");

				if (typeIs(size, "UDim2")) {
					return new UDim2(1, sizeOffsetScaled, 1, sizeOffsetScaled).add(size);
				} else {
					return new UDim2(1, size + sizeOffsetScaled, 1, size + sizeOffsetScaled);
				}
			})}
			Position={composeBindings(shadowPosition, (offset) => new UDim2(0.5, 0, 0.5, offset))}
			SliceCenter={new Rect(IMAGE_SIZE.div(2), IMAGE_SIZE.div(2))}
			ImageTransparency={shadowTransparency}
			SliceScale={rem(shadowBlur, "pixel")}
			AnchorPoint={new Vector2(0.5, 0.5)}
			BackgroundTransparency={1}
			Image={images.utils.blur}
			ImageColor3={shadowColor}
			BorderSizePixel={0}
			ScaleType={"Slice"}
			ZIndex={zIndex}
		>
			{children}
		</imagelabel>
	);
}

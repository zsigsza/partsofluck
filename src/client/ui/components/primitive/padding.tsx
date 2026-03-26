import React from "@rbxts/react";

interface PaddingProps {
	paddingBottom?: UDim;
	paddingRight?: UDim;
	paddingLeft?: UDim;
	paddingTop?: UDim;
	allPadding?: UDim;
	paddingX?: UDim;
	paddingY?: UDim;
}

export function Padding({
	paddingBottom,
	paddingRight,
	paddingLeft,
	allPadding,
	paddingTop,
	paddingX,
	paddingY,
}: PaddingProps) {
	if (allPadding) {
		paddingTop = allPadding;
		paddingBottom = allPadding;
		paddingLeft = allPadding;
		paddingRight = allPadding;
	} else if (paddingX || paddingY) {
		if (paddingX) {
			paddingLeft = paddingX;
			paddingRight = paddingX;
		}

		if (paddingY) {
			paddingTop = paddingY;
			paddingBottom = paddingY;
		}
	}

	return (
		<uipadding
			PaddingBottom={paddingBottom}
			PaddingRight={paddingRight}
			PaddingLeft={paddingLeft}
			PaddingTop={paddingTop}
		/>
	);
}

import React, { InstanceProps, forwardRef, Ref } from "@rbxts/react";

export const ScrollingFrame = forwardRef((props: Readonly<InstanceProps<ScrollingFrame>>, ref: Ref<ScrollingFrame>) => {
	return (
		<scrollingframe
			BackgroundTransparency={1}
			AutomaticCanvasSize={"Y"}
			CanvasSize={new UDim2()}
			ScrollBarThickness={1}
			ref={ref}
			{...props}
		>
			{props.children}
		</scrollingframe>
	);
});

import React, { InstanceProps, Ref } from "@rbxts/react";
import { forwardRef } from "@rbxts/react";

// export function Empty(props: InstanceProps<Frame>) {
// 	return (
// 		<frame
// 			AutomaticSize={Enum.AutomaticSize.XY}
// 			Size={UDim2.fromScale(1, 1)}
// 			BackgroundTransparency={1}
// 			BorderSizePixel={0}
// 			{...props}
// 		>
// 			{props.children}
// 		</frame>
// 	);
// }

export const Empty = forwardRef((props: Readonly<InstanceProps<Frame>>, ref: Ref<Frame>) => {
	return (
		<frame
			AutomaticSize={Enum.AutomaticSize.XY}
			Size={UDim2.fromScale(1, 1)}
			BackgroundTransparency={1}
			BorderSizePixel={0}
			ref={ref}
			{...props}
		>
			{props.children}
		</frame>
	);
});

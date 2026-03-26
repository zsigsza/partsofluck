import { TextLabel } from "client/ui/components/primitive/text-label";
import { mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { RootProvider } from "client/ui/provider/root-provider";
import { TextButton } from "client/ui/components/text-button";
import { ShakeFrame } from "client/ui/components/utils/shake";
import { CreateReactStory, Slider } from "@rbxts/ui-labs";
import { truncate } from "shared/utils/formatting";
import { useRem } from "client/ui/hooks/use-rem";
import { styles } from "shared/constants/theme";
import ReactRoblox from "@rbxts/react-roblox";
import { store } from "client/store";
import React from "@rbxts/react";

interface TestProps {
	impulseValue: number;
	springGoal: number;
}

export = CreateReactStory(
	{
		controls: {
			"Impulse Value": Slider(0, 0, 10, 0.1),
			"Spring Value": Slider(0, 0, 10, 0.1),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<Test impulseValue={props.controls["Impulse Value"]} springGoal={props.controls["Spring Value"]} />
			</RootProvider>
		);
	},
);

function Test({ impulseValue, springGoal }: TestProps) {
	const rem = useRem();

	const [frameSize, frameSizeMotion] = useMotion(springGoal);

	return (
		<>
			<frame
				Size={mapBinding(frameSize, (size) => {
					return UDim2.fromOffset(rem(size), rem(size));
				})}
				Position={UDim2.fromScale(0.5, 0.5)}
				AnchorPoint={new Vector2(0.5, 0.5)}
			/>

			<ShakeFrame position={UDim2.fromScale(0.5, 0.6)} shakeIntensity={4}>
				<TextLabel
					textSize={mapBinding(frameSize, (s) => {
						return rem(s);
					})}
					text={"OMG"}
				/>
			</ShakeFrame>

			<TextLabel
				text={mapBinding(frameSize, (s) => {
					return tostring(truncate(s, 2));
				})}
				position={UDim2.fromScale(0.5, 0.7)}
				textSize={rem(2)}
			/>

			<TextButton
				onClick={() => {
					frameSizeMotion.impulse(impulseValue);
					frameSizeMotion.spring(springGoal, { friction: 120, tension: 400 });
				}}
				size={UDim2.fromOffset(rem(12), rem(3))}
				position={UDim2.fromScale(0.5, 0.8)}
				color={styles.accent}
				text={"BOOM!"}
			/>
		</>
	);
}

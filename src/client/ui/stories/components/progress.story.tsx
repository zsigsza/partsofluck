import { BaseProgressProps, BaseProgress } from "client/ui/components/primitive/base-progress";
import { CreateReactStory, Choose, Slider } from "@rbxts/ui-labs";
import { RootProvider } from "client/ui/provider/root-provider";
import { rippleConfig, styles } from "shared/constants/theme";
import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import { useRem } from "client/ui/hooks/use-rem";
import ReactRoblox from "@rbxts/react-roblox";
import { SpringOptions } from "@rbxts/ripple";
import { store } from "client/store";
import React from "@rbxts/react";

function Progress({ spring, value }: BaseProgressProps) {
	const rem = useRem();
	return (
		<BaseProgress
			size={UDim2.fromOffset(rem(12), rem(0.5))}
			position={UDim2.fromScale(0.5, 0.5)}
			fillColor={styles.primary}
			spring={spring}
			value={value}
		/>
	);
}

function springsToArray() {
	const springs = rippleConfig.spring;

	const result: Array<string> = [];
	for (const [key, _] of pairs(springs)) {
		result.push(key);
	}
	return result;
}

export = CreateReactStory(
	{
		controls: {
			Spring: Choose(springsToArray(), 0, false),
			Value: Slider(50, 0, 100, 10),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<Progress
					spring={
						(rippleConfig.spring as Record<string, BindingOrValue<SpringOptions> | undefined>)[props.controls.Spring]
					}
					value={props.controls.Value}
				/>
			</RootProvider>
		);
	},
);

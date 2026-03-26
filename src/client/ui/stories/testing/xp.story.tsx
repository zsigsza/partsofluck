import { TextLabel } from "client/ui/components/primitive/text-label";
import { RootProvider } from "client/ui/provider/root-provider";
import { CreateReactStory, Slider } from "@rbxts/ui-labs";
import { calculateRequiredXp } from "shared/utils/math";
import { mapBinding } from "@rbxts/pretty-react-hooks";
import { useRem } from "client/ui/hooks/use-rem";
import ReactRoblox from "@rbxts/react-roblox";
import React, { useMemo } from "@rbxts/react";
import { store } from "client/store";

interface TestProps {
	level: number;
}

export = CreateReactStory(
	{
		controls: {
			Level: Slider(100, 1, 100, 1),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<Test level={props.controls.Level} />
			</RootProvider>
		);
	},
);

function Test({ level }: TestProps) {
	const rem = useRem();
	const formula = useMemo(() => {
		return calculateRequiredXp(level);
	}, [level]);

	return (
		<>
			<TextLabel
				text={mapBinding(formula, (p1) => {
					return tostring(p1);
				})}
				position={UDim2.fromScale(0.5, 0.7)}
				textSize={rem(2)}
			/>
		</>
	);
}

import { TextLabel } from "client/ui/components/primitive/text-label";
import { RootProvider } from "client/ui/provider/root-provider";
import { CreateReactStory, Slider } from "@rbxts/ui-labs";
import { calculateLuckMultiplier } from "shared/utils/math";
import { mapBinding } from "@rbxts/pretty-react-hooks";
import { useRem } from "client/ui/hooks/use-rem";
import ReactRoblox from "@rbxts/react-roblox";
import React, { useMemo } from "@rbxts/react";
import { store } from "client/store";

interface TestProps {
	placement: number;
	players: number;
}

export = CreateReactStory(
	{
		controls: {
			Placement: Slider(49, 1, 49, 1),
			Players: Slider(49, 1, 49, 1),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<Test placement={props.controls.Placement} players={props.controls.Players} />
			</RootProvider>
		);
	},
);

function Test({ placement, players }: TestProps) {
	const rem = useRem();
	const formula = useMemo(() => {
		return calculateLuckMultiplier(players, placement);
	}, [placement, players]);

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

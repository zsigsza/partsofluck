import { RootProvider } from "client/ui/provider/root-provider";
import { RoundPhase } from "shared/store/round/round-slice";
import { CreateReactStory, Choose } from "@rbxts/ui-labs";
import React, { useEffect } from "@rbxts/react";
import { IS_EDIT } from "shared/constants/game";
import { Main } from "client/ui/app/main-menu";
import ReactRoblox from "@rbxts/react-roblox";
import { store } from "client/store";

export = CreateReactStory(
	{
		controls: {
			State: Choose(["Intermission", "Pregame", "Started"] satisfies RoundPhase[], 1, false),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<StateChanger state={props.controls.State} />
				{/* <App /> */}
				<Main />
			</RootProvider>
		);
	},
);

interface StateChangerProps {
	state: RoundPhase;
}
function StateChanger({ state }: StateChangerProps) {
	useEffect(() => {
		if (!IS_EDIT) return;
		store.changePhase(state);
	}, [state]);

	return <></>;
}

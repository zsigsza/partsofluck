import { LoadingScreen } from "client/ui/app/states/loading-screen";
import { RootProvider } from "client/ui/provider/root-provider";
import { CreateReactStory } from "@rbxts/ui-labs";
import ReactRoblox from "@rbxts/react-roblox";
import { store } from "client/store";
import React from "@rbxts/react";

export = CreateReactStory({ reactRoblox: ReactRoblox, react: React }, () => {
	return (
		<RootProvider store={store}>
			<LoadingScreen />
		</RootProvider>
	);
});

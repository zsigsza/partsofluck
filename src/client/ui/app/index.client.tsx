import { RootProvider } from "client/ui/provider/root-provider";
import { createPortal, createRoot } from "@rbxts/react-roblox";
import React, { StrictMode } from "@rbxts/react";
import { Main } from "client/ui/app/main-menu";
import { Players } from "@rbxts/services";
import { store } from "client/store";

const root = createRoot(new Instance("Folder"));

const target = Players.LocalPlayer.WaitForChild("PlayerGui");
root.render(
	createPortal(
		<StrictMode>
			<RootProvider store={store}>
				<Main />
			</RootProvider>
		</StrictMode>,
		target,
	),
);

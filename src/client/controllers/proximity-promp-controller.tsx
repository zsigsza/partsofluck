import { ProximityPrompt } from "client/ui/components/premade/proximity-prompt";
import { RootProvider } from "client/ui/provider/root-provider";
import { createPortal, createRoot } from "@rbxts/react-roblox";
import { ProximityPromptService } from "@rbxts/services";
import { Controller, OnStart } from "@flamework/core";
import { StrictMode } from "@rbxts/react";
import { store } from "client/store";
import React from "@rbxts/react";

@Controller()
export class ProximityPrompController implements OnStart {
	onStart() {
		ProximityPromptService.PromptShown.Connect((prompt, inputType) => {
			if (prompt.Style === Enum.ProximityPromptStyle.Default) return;
			if (!prompt.Parent) return;

			const proximityPromptRoot = createRoot(new Instance("Folder"));

			proximityPromptRoot.render(
				createPortal(
					<StrictMode>
						<RootProvider store={store}>
							<ProximityPrompt />
						</RootProvider>
					</StrictMode>,
					prompt.Parent,
				),
			);
		});
	}
}

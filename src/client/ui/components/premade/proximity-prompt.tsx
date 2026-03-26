import { useRem } from "client/ui/hooks/use-rem";
import React from "@rbxts/react";

export function ProximityPrompt() {
	const rem = useRem();
	//TODO: THIS ISN'T DONE YET
	return (
		<billboardgui Size={UDim2.fromOffset(rem(16), rem(4))} LightInfluence={0} AlwaysOnTop>
			<frame />
		</billboardgui>
	);
}

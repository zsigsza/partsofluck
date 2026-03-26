import { TextLabel } from "client/ui/components/primitive/text-label";
import React, { useEffect, useState, Element } from "@rbxts/react";
import { Padding } from "client/ui/components/primitive/padding";
import { getInputType } from "client/ui/hooks/use-input-device";
import { ContentProvider, Workspace } from "@rbxts/services";
import { LocalPlayer } from "client/constants/local-player";
import Layer from "client/ui/components/primitive/layer";
import { useRem } from "client/ui/hooks/use-rem";
import { IS_EDIT } from "shared/constants/game";

function loadedPromise() {
	return new Promise<void>((resolve, reject) => {
		if (game.IsLoaded()) resolve();
	});
}

const TEXT_SIZE = 1;
const TIME_SCALE = 1;

export function LoadingScreen() {
	const rem = useRem();
	const [lineIndexes, setTextIndexes] = useState(0);

	const [nodes, setNodes] = useState<Array<Element>>([]);

	function addText(text: string) {
		setNodes((n) => [
			<TextLabel
				textYAlignment={Enum.TextYAlignment.Bottom}
				textXAlignment={Enum.TextXAlignment.Left}
				textSize={rem(TEXT_SIZE)}
				key={lineIndexes}
				text={text}
			/>,
			...n.filter((_, i) => i < rem(2)),
		]);
		setTextIndexes((i) => i + 1);
	}

	function delayedText(text: string, delay: number) {
		return Promise.delay(delay * TIME_SCALE).andThen(() => {
			addText(text);
		});
	}

	function memoryTest(iterations: number) {
		const numbers: Array<number> = [];

		for (let index = 1; index < iterations; index++) {
			numbers.push(index);
		}

		return numbers.reduce((promiseChain, number) => {
			return promiseChain.then(() => delayedText(`Memory Test: ${number * 640}k OK`, 0.01 * TIME_SCALE));
		}, Promise.resolve());
	}

	function preloadAssets() {
		return new Promise<void>((resolve, reject) => {
			const children = Workspace.GetDescendants();
			const max = children.size();
			let value = 1;
			for (const child of children) {
				addText(`PRELOADING ASSETS: ${value} / ${max}`);
				ContentProvider.PreloadAsync([child]);
				value++;
			}
			resolve();
		});
	}

	useEffect(() => {
		if (IS_EDIT) return;
		const inputDevice = getInputType();
		loadedPromise()
			.andThen(() => {
				addText("Copyright (C) 1984-98, sugar infused wet concrete inc.");
				addText("");
			})
			.andThenCall(delayedText, `Version ${game.PlaceVersion}`, 2)
			.andThenCall(addText, "")
			.andThenCall(delayedText, "PENTIUM ODP-MMX CPU at 200MHz", 1)
			.andThenCall(delayedText, "BEGINNING MEMORY TEST...", 2)
			.andThenCall(addText, "")
			.andThenCall(memoryTest, 48)
			.andThenCall(addText, "")
			.andThenCall(delayedText, "Detecting input devices:", 2)
			.andThenCall(delayedText, `  KEYBOARD: ${tostring(inputDevice === "keyboard")}`, 0.2)
			.andThenCall(delayedText, `  GAMEPAD: ${tostring(inputDevice === "gamepad")}`, 0.2)
			.andThenCall(delayedText, `  TOUCHSCREEN: ${tostring(inputDevice === "touch")}`, 0.2)
			.andThenCall(addText, "")
			.andThenCall(delayedText, `Enter password for ${LocalPlayer.Name}: `, 2)
			.andThenCall(delayedText, "  > ******************", 3)
			.andThenCall(delayedText, "Validating...", 2)
			.andThenCall(delayedText, `Logged in as ${LocalPlayer.Name}`, 2)
			.andThenCall(addText, "")
			.andThenCall(delayedText, `${LocalPlayer.Name}@mypc:/home$ cd games/partsofluck`, 2)
			.andThenCall(delayedText, `${LocalPlayer.Name}@mypc:/home/games/partsofluck`, 0.2)
			.andThenCall(delayedText, `${LocalPlayer.Name}@mypc:/home/games/partsofluck$ game`, 0.5)
			.andThenCall(delayedText, ``, 3)
			.andThen(() => {
				setNodes([]);
				setTextIndexes(0);
			})
			.andThenCall(delayedText, "Physics manager: OK", 0.2)
			.andThenCall(delayedText, "Render manager: OK", 0.2)
			.andThenCall(delayedText, "Material manager: OK", 0.2)
			.andThenCall(delayedText, "Network manager: OK", 0.2)
			.andThenCall(addText, "")
			.andThenCall(delayedText, "Connecting to server...", 1)
			.andThenCall(Promise.delay, 2 * TIME_SCALE)
			.andThen(() => {
				setNodes([]);
				setTextIndexes(0);
			})
			.andThenCall(delayedText, "WELCOME TO...", 2)
			.andThenCall(delayedText, "PARTS OF LUCK", 1)
			.andThenCall(addText, "")
			.andThenCall(preloadAssets)
			.andThen(() => {
				setNodes([]);
				setTextIndexes(0);
			})
			.andThenCall(delayedText, "STARTING RENDERING...", 2);
	}, []);

	return (
		<>
			<Layer>
				<frame BackgroundColor3={new Color3(0, 0, 0)} Size={UDim2.fromScale(1, 1)}>
					<uilistlayout Padding={new UDim(0, rem(TEXT_SIZE))} VerticalAlignment={"Bottom"} />
					<Padding allPadding={new UDim(0, rem(2))} />
					{...nodes}
				</frame>
			</Layer>
		</>
	);
}

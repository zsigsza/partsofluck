import { ShaderCanvas } from "client/ui/components/utils/canvas";
import { RootProvider } from "client/ui/provider/root-provider";
import { FragmentFunction } from "client/utils/draw";
import { hsvToRgb } from "shared/utils/color-utils";
import { CreateReactStory } from "@rbxts/ui-labs";
import { styles } from "shared/constants/theme";
import { fireShader } from "client/ui/shaders";
import ReactRoblox from "@rbxts/react-roblox";
import { store } from "client/store";
import React from "@rbxts/react";

// function fireShader(): FragmentFunction {
// 	const seed = math.random(0, 1000);
// 	const zoom = 1;

// 	return (x, y, w, h, t, isMouseHovering) => {
// 		const u = x / w;
// 		const v = y / h;

// 		const scale = 5;
// 		const timeScale = 1.5;
// 		const noiseValue = math.noise(u * scale + seed, v * scale, t * timeScale + seed);

// 		const shape = math.pow(v, 2.5);
// 		const intensity = math.clamp(shape + noiseValue * 0.5, 0, 1);

// 		if (intensity < 0.3) {
// 			return [Color3.fromRGB(0, 0, 0), 0];
// 		}

// 		let color: Color3;

// 		const base = new Color3(0.2, 0.2, 0);

// 		if (intensity < 0.7) {
// 			color = base;
// 		} else if (intensity < 0.9) {
// 			color = new Color3(base.R, base.G + 0.4, base.B + 0.3);
// 		} else {
// 			color = new Color3(1, 1, 1);
// 		}

// 		return [color, 1];
// 	};
// }

function makeInteractiveFragment(
	highlightRadius = 120,
	thresholdMode: "smoothstep" | "linear" | "hard" = "smoothstep",
	gradientShiftSpeed = 10,
): FragmentFunction {
	let hoverX = -999;
	let hoverY = -999;

	return (x, y, w, h, t, isMouseHovering) => {
		if (isMouseHovering) {
			hoverX = x;
			hoverY = y;
		}

		const u = x / w;
		const v = y / h;

		const hue = ((u + v) / 2 + (t * gradientShiftSpeed) / 10) % 1;
		const baseColor = hsvToRgb(hue, 0.6, 0.9);

		const dx = x - hoverX;
		const dy = y - hoverY;
		const dist = math.sqrt(dx * dx + dy * dy);

		let alpha = 1;

		if (dist < highlightRadius) {
			const normDist = dist / highlightRadius;

			if (thresholdMode === "hard") {
				alpha = 0;
			} else if (thresholdMode === "linear") {
				alpha = normDist;
			} else if (thresholdMode === "smoothstep") {
				alpha = normDist * normDist * (3 - 2 * normDist);
			}
		}

		return [baseColor, math.clamp(alpha, 0, 1)];
	};
}

export = CreateReactStory({ reactRoblox: ReactRoblox, react: React }, () => {
	return (
		<RootProvider store={store}>
			<Asd />
		</RootProvider>
	);
});

function Asd() {
	return (
		<>
			{/* <TextButton
				// position={UDim2.fromScale(0.2, 0.2)}
				size={UDim2.fromOffset(200, 80)}
				color={palette.styles.primary}
				text={"asd"}
			/> */}

			<frame
				Position={UDim2.fromScale(0.5, 0.5)}
				AnchorPoint={new Vector2(0.5, 0.5)}
				Size={UDim2.fromOffset(800, 600)}
				BackgroundColor3={styles.base}
				BackgroundTransparency={1}
				BorderSizePixel={0}
			>
				<ShaderCanvas
					position={UDim2.fromScale(0, 0)}
					size={UDim2.fromScale(1, 1)}
					fragment={fireShader()}
					scale={16}
				/>
			</frame>
		</>
	);
}

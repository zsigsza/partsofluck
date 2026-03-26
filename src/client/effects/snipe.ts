import { DiscriminatedEffectProps } from "shared/types/effects";
import { STANDARD } from "shared/constants/tweens";
import { tween } from "shared/utils/object";
import { Workspace } from "@rbxts/services";
import { Trove } from "@rbxts/trove";
import Make from "@rbxts/make";

/**
 * Duration + 1.3
 */
export function snipe(props: DiscriminatedEffectProps) {
	if (props.id !== "snipe") return;
	const trove = new Trove();

	const width = 0.25;
	const height = 0.25;
	const sniperLine = Make("Part", {
		Color: Color3.fromRGB(255, 0, 0),
		Size: new Vector3(0, 0, 400),
		Material: Enum.Material.Neon,
		CFrame: props.cframe,
		Parent: Workspace,
		CanCollide: false,
		Transparency: 1,
		Anchored: true,
	});
	trove.add(sniperLine);

	tween(sniperLine, STANDARD(0.5), {
		Size: new Vector3(width, height, 400),
		Transparency: 0.25,
	});

	Promise.delay(props.duration)
		.andThen(() => {
			for (const i of $range(1, 4)) {
				const isEven = i % 2 === 0;
				if (isEven) {
					sniperLine.Color = Color3.fromRGB(255, 0, 0);
				} else {
					sniperLine.Color = Color3.fromRGB(255, 81, 0);
				}
				task.wait(0.1);
			}
		})
		.andThenCall(tween, sniperLine, STANDARD(0.5), {
			Transparency: 1,
		})
		.andThen(() => {
			sniperLine.Transparency = 0;
			sniperLine.Color = Color3.fromRGB(255, 149, 0);
		})
		.andThenCall(Promise.delay, 0.25)
		.andThenCall(tween, sniperLine, STANDARD(0.5), {
			Transparency: 1,
		})
		.andThen(() => {
			trove.clean();
		});
}

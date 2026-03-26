import { DiscriminatedEffectProps } from "shared/types/effects";
import { STANDARD } from "shared/constants/tweens";
import { tween } from "shared/utils/object";
import { Workspace } from "@rbxts/services";
import { Trove } from "@rbxts/trove";
import Make from "@rbxts/make";

export function shockwave(props: DiscriminatedEffectProps) {
	if (props.id !== "shockwave") return;
	const TIME = 0.5;

	const trove = new Trove();

	const shockwavePart = Make("Part", {
		Material: Enum.Material.Glass,
		Shape: Enum.PartType.Ball,
		Position: props.position,
		Size: Vector3.zero,
		CanCollide: false,
		Parent: Workspace,
		Transparency: 6,
		CanQuery: false,
		CanTouch: false,
		Anchored: true,
	});

	const highlight = Make("Highlight", {
		Adornee: shockwavePart,
		Parent: shockwavePart,
		Enabled: false,
	});
	trove.add(shockwavePart);
	trove.add(highlight);

	tween(shockwavePart, STANDARD(TIME), {
		Size: new Vector3(props.size, props.size, props.size),
		Transparency: 1,
	});
	Promise.delay(TIME).andThen(() => {
		trove.clean();
	});
}

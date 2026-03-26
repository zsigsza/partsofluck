import { DiscriminatedEffectProps } from "shared/types/effects";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { STANDARD } from "shared/constants/tweens";
import { tween } from "shared/utils/object";

export function bubble(props: DiscriminatedEffectProps) {
	if (props.id !== "bubble") return;

	const bubble = ReplicatedStorage.Assets.Bubble.Clone();
	bubble.Position = props.position;
	bubble.Size = Vector3.zero;
	bubble.Color = props.color;
	bubble.Transparency = 1;

	bubble.Parent = Workspace;

	tween(bubble, STANDARD(0.5), {
		Size: new Vector3(props.size, props.size, props.size),
		Transparency: 0.15,
	});

	Promise.delay(props.duration)
		.andThenCall(tween, bubble, STANDARD(0.5), {
			Size: Vector3.zero,
			Transparency: 1,
		})
		.andThen(() => {
			bubble.Destroy();
		});
}

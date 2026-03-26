import { fadeOutModel, fadeInModel, tweenModel, hideModel } from "shared/utils/object";
import { DiscriminatedEffectProps } from "shared/types/effects";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { Trove } from "@rbxts/trove";

export function explosion(props: DiscriminatedEffectProps) {
	if (props.id !== "explosion") return;
	const trove = new Trove();

	const explosionModel = trove.clone(ReplicatedStorage.Assets.Explosion);
	explosionModel.ExplosionBall.Color = props.color ?? Color3.fromRGB(255, 120, 1);
	explosionModel.ScaleTo(0.01);

	hideModel(explosionModel);

	const originalModelCframe = explosionModel.GetPivot();
	explosionModel.PivotTo(new CFrame(props.position).mul(originalModelCframe.Rotation));
	explosionModel.Parent = Workspace;

	fadeInModel(explosionModel, 0.5);
	trove.addPromise(
		tweenModel(
			explosionModel,
			{
				time: props.duration,
				tweenType: "scale",
			},
			props.size,
		)
			.andThen(() => {
				fadeOutModel(explosionModel, 2);
			})
			.andThenCall(Promise.delay, 2)
			.andThen(() => {
				trove.clean();
			}),
	);
}

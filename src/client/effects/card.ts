import { DiscriminatedEffectProps } from "shared/types/effects";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { tweenModel, tween } from "shared/utils/object";
import { STANDARD } from "shared/constants/tweens";

export function card(props: DiscriminatedEffectProps) {
	if (props.id !== "card") return;

	const cardModel = ReplicatedStorage.Assets.CardModel.Clone();
	cardModel.PivotTo(new CFrame(props.position));

	const frontImage = cardModel.Card.Front.ImageLabel;
	const backImage = cardModel.Card.Back.ImageLabel;

	frontImage.Image = props.imageId;
	backImage.Image = props.imageId;

	frontImage.ImageTransparency = 1;
	backImage.ImageTransparency = 1;

	cardModel.ScaleTo(0.01);

	cardModel.Parent = Workspace;

	tween(frontImage, STANDARD(0.5), {
		ImageTransparency: 0,
	});

	tween(backImage, STANDARD(0.5), {
		ImageTransparency: 0,
	});
	tweenModel(
		cardModel,
		{
			tweenType: "scale",
			time: 1,
		},
		1,
	);

	tweenModel(
		cardModel,
		{
			tweenType: "cframe",
			time: 0.5,
		},
		new CFrame(props.position.add(new Vector3(0, 5, 0))).mul(CFrame.Angles(0, math.rad(180), 0)),
	);

	Promise.delay(3)
		.andThen(() => {
			tween(frontImage, STANDARD(0.5), {
				ImageTransparency: 1,
			});

			tween(backImage, STANDARD(0.5), {
				ImageTransparency: 1,
			});
		})
		.andThenCall(Promise.delay, 0.5)
		.andThen(() => {
			cardModel.Destroy();
		});
}

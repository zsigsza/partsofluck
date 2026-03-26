import { useUnmountEffect, useMountEffect, lerpBinding, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { selectPlayerPlacement, selectTotalPlayers, selectPodium } from "shared/store/round/round-selector";
import { getPlayerModel, userIdToPlayer } from "shared/utils/playerutil";
import ObjectViewport from "client/ui/components/utils/object-viewport";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { Padding } from "client/ui/components/primitive/padding";
import { rippleConfig, styles } from "shared/constants/theme";
import { selectPage } from "client/store/menu/menu-selector";
import { LocalPlayer } from "client/constants/local-player";
import { calculateLuckMultiplier } from "shared/utils/math";
import { formatToOrdinal } from "shared/utils/formatting";
import { GuiFrame } from "client/ui/components/gui-frame";
import { Empty } from "client/ui/components/utils/empty";
import { Show } from "client/ui/components/utils/show";
import { For } from "client/ui/components/utils/for";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import React, { useState } from "@rbxts/react";
import { Trove } from "@rbxts/trove";
import { store } from "client/store";

export function LeaderboardContainer() {
	const rem = useRem();
	const trove = new Trove();

	const podium = useSelector(selectPodium);
	const page = useSelector(selectPage);
	const [progress, progressMotion] = useMotion(0);

	useMountEffect(() => {
		progressMotion.tween(1, {
			style: Enum.EasingStyle.Linear,
			time: 10,
		});
		trove.addPromise(
			Promise.delay(10).andThen(() => {
				if (page !== "leaderboard") return;
				store.setPage({ page: "none" });
			}),
		);
	});

	useUnmountEffect(() => {
		trove.clean();
	});
	return (
		<GuiFrame accent={styles.accent} title={"Leaderboard"}>
			<Empty AutomaticSize={"None"} ZIndex={2}>
				<uilistlayout FillDirection={"Horizontal"} />
				<uiflexitem FlexMode={"Shrink"} />
				<Empty AutomaticSize={"None"} ZIndex={2}>
					<Padding allPadding={new UDim(0, rem(0.5))} />
					<uiflexitem FlexMode={"Shrink"} />

					<uilistlayout
						Padding={new UDim(0, rem(0.5))}
						HorizontalAlignment={"Center"}
						VerticalAlignment={"Center"}
						FillDirection={"Horizontal"}
						SortOrder={"LayoutOrder"}
						HorizontalFlex={"Fill"}
						VerticalFlex={"Fill"}
					/>
					<For
						fn={(_, index) => {
							return <PodiumItem userId={podium[index]} order={index} />;
						}}
						items={[1, 2, 3]}
					/>
				</Empty>
				<EvaluationContainer />
			</Empty>
			<Empty
				Size={new UDim2(1, 0, 0, rem(4))}
				BackgroundColor3={styles.primary}
				BackgroundTransparency={1}
				AutomaticSize={"None"}
			/>
			<Empty
				Size={mapBinding(progress, (p1) => {
					return new UDim2(p1, 0, 0, rem(0.5));
				})}
				BackgroundColor3={styles.charge}
				BackgroundTransparency={0.4}
				AutomaticSize={"None"}
			/>
		</GuiFrame>
	);
}
export interface PodiumItemProps {
	userId: undefined | string;
	order: number;
}

export function PodiumItem({ userId, order }: PodiumItemProps) {
	const rem = useRem();
	const trove = new Trove();
	const player = userIdToPlayer(tonumber(userId)!);

	const [cardSize, cardSizeMotion] = useMotion(2);
	const [cardOpacity, cardOpacityMotion] = useMotion(1);
	const [cardRotation, cardRotationMotion] = useMotion(
		math.random(2) === 1 ? math.random(-35, -15) : math.random(15, 35),
	);

	const [placementTextPosition, placementTextPositionMotion] = useMotion(0);

	const [object, setObject] = useState<Model>();
	const [shadowObject, setShadowObject] = useState<Model>();

	useMountEffect(() => {
		const playerModelCFrame = new CFrame(0, -2, 0).mul(CFrame.Angles(math.rad(-25), math.rad(180), 0));

		getPlayerModel(tonumber(userId) ?? -1)
			.andThen((model) => {
				if (model === undefined) return;

				const player = model.Clone();
				player.PrimaryPart!.CFrame = playerModelCFrame;
				setObject(player);

				const shadow = model.Clone();
				shadow.PrimaryPart!.CFrame = playerModelCFrame;
				setShadowObject(shadow);
			})
			.andThenCall(Promise.delay, 0.25 * order)
			.andThen(() => {
				cardOpacityMotion.spring(0, rippleConfig.spring.stiff);
				cardSizeMotion.spring(1, rippleConfig.spring.wobbly);
				cardRotationMotion.spring(0, rippleConfig.spring.wobbly);
			})
			.andThenCall(Promise.delay, 0.35 * (order + 1))
			.andThen(() => {
				placementTextPositionMotion.spring(1, rippleConfig.spring.wobbly);
			});
	});

	useUnmountEffect(() => trove.clean());

	return (
		<Empty AutomaticSize={"None"} LayoutOrder={order}>
			<canvasgroup
				Size={mapBinding(cardSize, (p1) => UDim2.fromScale(1 * p1, 1 * p1))}
				Position={UDim2.fromScale(0.5, 0.5)}
				AnchorPoint={new Vector2(0.5, 0.5)}
				GroupTransparency={cardOpacity}
				BackgroundTransparency={1}
				Rotation={cardRotation}
			>
				<Show when={userId !== undefined}>
					<Show when={object !== undefined}>
						<ObjectViewport
							native={{
								BackgroundColor3: new Color3(0, 0, 0),
								Size: UDim2.fromScale(1, 1),
								BackgroundTransparency: 1,
								ZIndex: 2,
							}}
							extraCameraDepth={1}
							object={object!}
						/>
					</Show>

					<Show when={shadowObject !== undefined}>
						<ObjectViewport
							native={{
								Position: UDim2.fromOffset(-rem(0.5), 0),
								BackgroundColor3: new Color3(0, 0, 0),
								Size: UDim2.fromScale(1, 1),
								ImageColor3: styles.black,
								BackgroundTransparency: 1,
							}}
							object={shadowObject!}
							extraCameraDepth={1}
						/>
					</Show>
					<TextLabel
						position={mapBinding(lerpBinding(placementTextPosition, -0.5, 0), (p1) => {
							return new UDim2(p1, 0, 0.95, 0);
						})}
						textYAlignment={Enum.TextYAlignment.Bottom}
						textXAlignment={Enum.TextXAlignment.Left}
						automaticSize={Enum.AutomaticSize.XY}
						textColor={styles.placement[order]}
						anchorPoint={new Vector2(0, 1)}
						text={`#${order + 1}`}
						textSize={rem(4)}
						shadow
					/>

					{/* TODO:  ENABLE textScaled ON THIS*/}
					<TextLabel
						position={mapBinding(lerpBinding(placementTextPosition, 2, 1), (p1) => {
							return UDim2.fromScale(p1, 0);
						})}
						textXAlignment={Enum.TextXAlignment.Right}
						textYAlignment={Enum.TextYAlignment.Top}
						automaticSize={Enum.AutomaticSize.XY}
						textColor={styles.placement[order]}
						anchorPoint={new Vector2(1, 0)}
						text={player?.DisplayName}
						textSize={rem(2)}
						shadow
					/>
				</Show>
				<Show when={userId === undefined}>
					<TextLabel
						position={UDim2.fromScale(0.5, 0.5)}
						// position={UDim2.fromScale(0.5, 0.5)}
						textColor={styles.secondary}
						textSize={rem(6)}
						text={"?"}
						shadow
					/>
				</Show>
			</canvasgroup>
		</Empty>
	);
}

export function EvaluationContainer() {
	const rem = useRem();
	const trove = new Trove();
	const placement = useSelector(selectPlayerPlacement(tostring(LocalPlayer.UserId)));
	const totalPlayers = useSelector(selectTotalPlayers);

	const [multiplierValue, multiplierValueMotion] = useMotion(0);
	const [multiplierTextSize, multiplierTextSizeMotion] = useMotion(1.5);

	useMountEffect(() => {
		if (placement === -1) return;
		multiplierValueMotion.tween(calculateLuckMultiplier(totalPlayers, placement), {
			direction: Enum.EasingDirection.InOut,
			style: Enum.EasingStyle.Exponential,
			time: 2,
		});
	});

	useUnmountEffect(() => trove.clean());

	// TODO: RESTYLE

	return (
		<Empty Size={new UDim2(0, rem(16), 1, 0)} AutomaticSize={"None"}>
			<Padding allPadding={new UDim(0, rem(0.5))} />
			<TextLabel
				text={placement === -1 ? "You didn't participate." : formatToOrdinal(placement)}
				automaticSize={Enum.AutomaticSize.XY}
				textSize={rem(1.2)}
				shadow
			/>

			<Show when={placement !== -1}>
				<TextLabel
					text={mapBinding(multiplierValue, (p1) => {
						return `${math.round(p1 * 100) / 100}x`;
					})}
					textSize={mapBinding(multiplierTextSize, (p1) => {
						return rem(p1);
					})}
					automaticSize={Enum.AutomaticSize.XY}
					position={UDim2.fromScale(0, 0.9)}
					anchorPoint={new Vector2(0, 1)}
					shadow
				/>
				<TextLabel
					automaticSize={Enum.AutomaticSize.XY}
					position={UDim2.fromScale(0, 0.85)}
					text={"Luck Multiplier"}
					textSize={rem(1.2)}
					shadow
				/>
			</Show>
		</Empty>
	);
}

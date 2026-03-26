import {
	selectPlayerInventory,
	selectPlayerBalance,
	selectPlayerStats,
	hasAbility,
} from "shared/store/player/player-selectors";
import { ScrollingFrame } from "client/ui/components/utils/scrolling-frame";
import React, { PropsWithChildren, useState, useMemo } from "@rbxts/react";
import { abilityShopItems, AbilityShopInfo } from "shared/constants/shop";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { AbilityButton } from "client/ui/components/ability-button";
import { Padding } from "client/ui/components/primitive/padding";
import { DiscriminatedAbilityData } from "shared/types/ability";
import { TextButton } from "client/ui/components/text-button";
import { LocalPlayer } from "client/constants/local-player";
import { Empty } from "client/ui/components/utils/empty";
import Frame from "client/ui/components/primitive/frame";
import Image from "client/ui/components/primitive/image";
import { Show } from "client/ui/components/utils/show";
import { mapBinding } from "@rbxts/pretty-react-hooks";
import { For } from "client/ui/components/utils/for";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import { useMouseMotion } from "client/ui/hooks";
import { styles } from "shared/constants/theme";
import abilities from "shared/abilities";
import { remotes } from "shared/remotes";
import { store } from "client/store";

export function AbilityShop() {
	const rem = useRem();
	const { lerpNormalizedMouse } = useMouseMotion();

	const positionBinding = mapBinding(lerpNormalizedMouse, (p1) => {
		return new UDim2(0.5, p1.X * 25, 0.5, p1.Y * 25);
	});

	const [info, setInfo] = useState<AbilityShopInfo>();

	const [selectedAbility, setSelectedAbility] = useState<DiscriminatedAbilityData>();
	const [selectedSectionId, setSelectedSectionId] = useState<number>();
	const balance = useSelector(selectPlayerBalance(LocalPlayer.Name));
	const inventory = useSelector(selectPlayerInventory(LocalPlayer.Name));

	const canBuy = useMemo(() => {
		if (info === undefined || balance === undefined) return false;
		const currentCurrency = info.currency ?? "crystals";
		return balance[currentCurrency] >= info.price;
	}, [balance, info]);

	const alreadyOwns = useMemo(() => {
		if (info === undefined || inventory === undefined) return false;
		return store.getState(hasAbility(LocalPlayer.Name, info.id));
	}, [inventory, info]);

	const onClick: BuyableAbilityFn = (info) => {
		setInfo(info);
		setSelectedAbility(abilities[info.id]);
	};

	return (
		<Empty AnchorPoint={new Vector2(0.5, 0.5)} Position={positionBinding} Size={new UDim2()}>
			<Empty Size={UDim2.fromOffset(rem(48), rem(32))} AutomaticSize={"None"}>
				<uilistlayout FillDirection={"Horizontal"} />
				<Empty Size={UDim2.fromScale(1, 1)} AutomaticSize={"None"}>
					<uiflexitem FlexMode={"Fill"} />
					<uilistlayout Padding={new UDim(0, rem(0.5))} />
					<Padding allPadding={new UDim(0, rem(0.5))} />
					<TextButton
						onClick={() => {
							store.setPage({ page: "shop" });
						}}
						size={new UDim2(1, 0, 0, rem(2))}
						color={styles.danger}
						text={"BACK"}
					/>
					<ScrollingFrame Size={UDim2.fromScale(1, 0)} BackgroundTransparency={1}>
						<uiflexitem FlexMode={"Fill"} />
						<uilistlayout Padding={new UDim(0, rem(0.5))} />

						<For
							fn={(item, sectionId) => {
								return (
									<AbilitySection levelRequirement={item.levelRequired}>
										<For
											fn={(ability) => {
												return (
													<BuyableAbility
														onClick={(info) => {
															onClick(info);
															setSelectedSectionId(sectionId);
														}}
														currency={ability.currency}
														price={ability.price}
														id={ability.id}
													/>
												);
											}}
											items={item.abilities}
										/>
									</AbilitySection>
								);
							}}
							items={abilityShopItems}
						/>
					</ScrollingFrame>
				</Empty>
				<Show when={info !== undefined}>
					<Empty Size={new UDim2(0, rem(16), 1, 0)} AutomaticSize={"None"}>
						<Empty Size={new UDim2()} ClipsDescendants>
							<Image
								Size={UDim2.fromOffset(rem(10), rem(10))}
								Position={UDim2.fromOffset(-rem(3), 0)}
								Image={selectedAbility?.image}
							>
								<uigradient Transparency={new NumberSequence(0, 1)} />
							</Image>
						</Empty>

						<Empty
							Position={UDim2.fromScale(0.5, 1)}
							Size={new UDim2(1, 0, 1, -rem(6))}
							AnchorPoint={new Vector2(0.5, 1)}
							AutomaticSize={"None"}
						>
							<Padding allPadding={new UDim(0, rem(0.5))} />
							<uilistlayout Padding={new UDim(0, rem(1))} />
							<Empty BackgroundTransparency={0} Size={new UDim2()}>
								<uilistlayout />
								<TextLabel
									textXAlignment={Enum.TextXAlignment.Left}
									size={UDim2.fromOffset(0, rem(2))}
									text={selectedAbility?.name}
									textSize={rem(2)}
									shadow
								/>
								<TextLabel
									textXAlignment={Enum.TextXAlignment.Left}
									text={selectedAbility?.description}
									size={UDim2.fromOffset(0, rem(1))}
									textTransparency={0.3}
									textSize={rem(1)}
									shadow
								/>
							</Empty>

							<Empty Size={new UDim2()}>
								<uilistlayout Padding={new UDim(0, rem(0.5))} />
								<uiflexitem FlexMode={"Fill"} />
								<Empty>
									<uiflexitem FlexMode={"Shrink"} />
									<uilistlayout
										Padding={new UDim(0, rem(0.5))}
										FillDirection={"Horizontal"}
										VerticalAlignment={"Center"}
									/>
									<Image Size={UDim2.fromOffset(rem(2), rem(2))} ResampleMode={"Pixelated"} Image={images.charge} />
									<TextLabel
										text={`Consumes ${selectedAbility?.chargeRequired} charge`}
										automaticSize={Enum.AutomaticSize.X}
										size={UDim2.fromOffset(0, rem(1))}
										shadow
									/>
								</Empty>

								<Empty>
									<uiflexitem FlexMode={"Shrink"} />
									<uilistlayout
										Padding={new UDim(0, rem(0.5))}
										FillDirection={"Horizontal"}
										VerticalAlignment={"Center"}
									/>
									<Image Size={UDim2.fromOffset(rem(2), rem(2))} ResampleMode={"Pixelated"} Image={images.clock} />
									<TextLabel
										text={`Has a cooldown of ${selectedAbility?.cooldown}s`}
										automaticSize={Enum.AutomaticSize.X}
										size={UDim2.fromOffset(0, rem(1))}
										shadow
									/>
								</Empty>

								<Show when={selectedAbility?.type === "Holdable"}>
									<Empty>
										<uiflexitem FlexMode={"Shrink"} />
										<uilistlayout
											Padding={new UDim(0, rem(0.5))}
											FillDirection={"Horizontal"}
											VerticalAlignment={"Center"}
										/>
										<Image
											Size={UDim2.fromOffset(rem(2), rem(2))}
											Image={images.holdableButton}
											ResampleMode={"Pixelated"}
										/>
										<TextLabel
											automaticSize={Enum.AutomaticSize.X}
											size={UDim2.fromOffset(0, rem(1))}
											text={`This ability is holdable`}
											shadow
										/>
									</Empty>
								</Show>
							</Empty>

							{/* TODO: Add other currency support */}
							<TextButton
								onClick={() => {
									if (info === undefined || selectedSectionId === undefined) return;
									// TODO: ADD NOTIFICATION
									remotes.shop.purchaseAbility(selectedSectionId, info.id);
								}}
								text={alreadyOwns ? "Owned" : `Buy for ${info?.price}$`}
								size={new UDim2(1, 0, 0, rem(2))}
								disabled={!canBuy || alreadyOwns}
								color={styles.success}
							/>
						</Empty>
					</Empty>
				</Show>
			</Empty>
		</Empty>
	);
}

export interface AbilitySectionProps extends PropsWithChildren {
	levelRequirement?: number;
}

export function AbilitySection({ levelRequirement = 1, children }: AbilitySectionProps) {
	const rem = useRem();
	const stats = useSelector(selectPlayerStats(LocalPlayer.Name));

	return (
		<Empty Interactable={(stats?.level ?? 1) >= levelRequirement} Size={UDim2.fromScale(1, 0)} AutomaticSize={"Y"}>
			<Empty Size={UDim2.fromScale(1, 0)} AutomaticSize={"Y"}>
				<Padding allPadding={new UDim(0, rem(0.5))} />
				<uigridlayout CellSize={UDim2.fromOffset(rem(7.249), rem(7.249))} />
				{children}
			</Empty>

			<Show when={!((stats?.level ?? 1) >= levelRequirement)}>
				<Frame BackgroundColor3={styles.black} BackgroundTransparency={0.25}>
					<uilistlayout HorizontalAlignment={"Center"} VerticalAlignment={"Center"} />
					<TextLabel size={UDim2.fromOffset(0, rem(2))} textSize={rem(2)} text={"LOCKED"} shadow />
					<TextLabel
						text={`Requires level ${levelRequirement}`}
						size={UDim2.fromOffset(0, rem(1))}
						textTransparency={0.25}
						textSize={rem(1)}
						shadow
					/>
				</Frame>
			</Show>
		</Empty>
	);
}

export interface BuyableAbilityProps extends AbilityShopInfo {
	onClick?: BuyableAbilityFn;
}

export type BuyableAbilityFn = (info: AbilityShopInfo) => void;

export function BuyableAbility({ currency = "bits", onClick, price, id }: BuyableAbilityProps) {
	const { lerpNormalizedMouse } = useMouseMotion();

	const positionBinding = mapBinding(lerpNormalizedMouse, (p1) => {
		return new UDim2(0.5, p1.X * 10, 0.5, p1.Y * 10);
	});

	const textBinding = mapBinding(lerpNormalizedMouse, (p1) => {
		return new UDim2(0, -p1.X * 5, 0, -p1.Y * 5);
	});

	return (
		<AbilityButton
			onClick={() => {
				onClick?.({
					currency,
					price,
					id,
				});
			}}
			abilityImagePosition={positionBinding}
			decoTextPosition={textBinding}
			abilityId={id}
		/>
	);
}

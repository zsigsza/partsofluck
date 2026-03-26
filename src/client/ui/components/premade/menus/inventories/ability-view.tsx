import { selectEquippedAbility } from "shared/store/player/player-selectors";
import { ScrollingFrame } from "client/ui/components/utils/scrolling-frame";
import { TextLabel } from "client/ui/components/primitive/text-label";
import React, { useEffect, useState, useMemo } from "@rbxts/react";
import { AbilityViewMetadata } from "client/store/menu/menu-slice";
import { selectPageData } from "client/store/menu/menu-selector";
import { Padding } from "client/ui/components/primitive/padding";
import { TextButton } from "client/ui/components/text-button";
import { LocalPlayer } from "client/constants/local-player";
import { GuiFrame } from "client/ui/components/gui-frame";
import { Empty } from "client/ui/components/utils/empty";
import Image from "client/ui/components/primitive/image";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { styles } from "shared/constants/theme";
import abilities from "shared/abilities";
import { remotes } from "shared/remotes";
import { store } from "client/store";

export function AbilityView() {
	const rem = useRem();
	const pageData = useSelector(selectPageData);

	const [metadata, setMetadata] = useState<AbilityViewMetadata>({
		abilityId: "tarotCards",
	});

	const ability = useMemo(() => {
		return abilities[metadata.abilityId];
	}, [metadata]);

	useEffect(() => {
		if (pageData.page !== "ability-view") return;
		if (!pageData.metadata) return;
		setMetadata(pageData.metadata);
	}, [pageData]);

	const equippedAbility = useSelector(selectEquippedAbility(LocalPlayer.Name));

	const isAbilityEquipped = useMemo(() => {
		if (equippedAbility === undefined) return false;
		return metadata.abilityId === equippedAbility;
	}, [equippedAbility, metadata]);

	return (
		<GuiFrame size={UDim2.fromOffset(rem(32), rem(25))} accent={styles.ability} title={ability.name}>
			<Empty AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
				<uiflexitem FlexMode={"Shrink"} />
				<uilistlayout Padding={new UDim(0, rem(1))} VerticalAlignment={"Bottom"} />
				<Padding allPadding={new UDim(0, rem(0.5))} />
				<Empty AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
					<uiflexitem FlexMode={"Shrink"} />
					<uilistlayout HorizontalAlignment={"Center"} />
					<Image Size={UDim2.fromOffset(rem(4), rem(4))} Image={ability.image} />
					<TextLabel automaticSize={Enum.AutomaticSize.Y} text={ability.description} />
					<ScrollingFrame AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
						<uiflexitem FlexMode={"Shrink"} />
						<TextLabel text={`Consumes ${ability.chargeRequired} charge`} automaticSize={Enum.AutomaticSize.XY} />
						<TextLabel text={`Has a cooldown of ${ability.cooldown}s`} automaticSize={Enum.AutomaticSize.XY} />

						<uilistlayout />
					</ScrollingFrame>
				</Empty>
				<Empty AutomaticSize={Enum.AutomaticSize.Y} Size={UDim2.fromScale(1, 0)}>
					{/* <TextButton
						color={styles.difficulties.intense}
						size={new UDim2(1, 0, 0, rem(3))}
						text={"Upgrade (wip)"}
						disabled
						shadow
					/> */}
					<TextButton
						onClick={() => {
							if (isAbilityEquipped) return;
							remotes.ability.equip(metadata.abilityId);
						}}
						color={isAbilityEquipped ? styles.danger : styles.success}
						text={isAbilityEquipped ? "Equipped" : "Equip"}
						size={new UDim2(1, 0, 0, rem(2))}
						disabled={isAbilityEquipped}
					/>
					<uilistlayout VerticalAlignment={"Bottom"} />
				</Empty>
				<TextButton
					onClick={() => store.setPage({ page: "ability-inventory" })}
					size={new UDim2(1, 0, 0, rem(2))}
					color={styles.danger}
					text={"Back"}
				/>
			</Empty>
		</GuiFrame>
	);
}

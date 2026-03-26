import { selectPlayerAbilities } from "shared/store/player/player-selectors";
import { ScrollingFrame } from "client/ui/components/utils/scrolling-frame";
import { AbilityButton } from "client/ui/components/ability-button";
import { Padding } from "client/ui/components/primitive/padding";
import { LocalPlayer } from "client/constants/local-player";
import { GuiFrame } from "client/ui/components/gui-frame";
import { For } from "client/ui/components/utils/for";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { styles } from "shared/constants/theme";
import { store } from "client/store";
import React from "@rbxts/react";

export function AbilityInventory() {
	const rem = useRem();
	const abilityInventory = useSelector(selectPlayerAbilities(LocalPlayer.Name));
	return (
		<GuiFrame accent={styles.ability} title="Your abilities">
			<ScrollingFrame AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
				<uiflexitem FlexMode={"Shrink"} />
				<uigridlayout CellSize={UDim2.fromOffset(rem(8), rem(8))} HorizontalAlignment={"Center"} />
				<For
					fn={(ability) => {
						return (
							<AbilityButton
								onClick={() => store.setPage({ metadata: { abilityId: ability.id }, page: "ability-view" })}
								abilityId={ability.id}
							/>
						);
					}}
					items={abilityInventory ?? []}
				/>
				<Padding paddingY={new UDim(0, rem(2))} />
			</ScrollingFrame>
		</GuiFrame>
	);
}

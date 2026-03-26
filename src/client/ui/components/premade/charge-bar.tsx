import {
	selectIsHoldingAbility,
	selectAbilityCooldown,
	selectDisabledReasons,
	selectChargeAmount,
} from "shared/store/round/round-selector";
import { selectEquippedAbility } from "shared/store/player/player-selectors";
import { BaseProgress } from "client/ui/components/primitive/base-progress";
import { rippleConfig, styles } from "shared/constants/theme";
import { LocalPlayer } from "client/constants/local-player";
import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import { Show } from "client/ui/components/utils/show";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import React, { useMemo } from "@rbxts/react";
import abilities from "shared/abilities";

export interface ChargeBarProps {
	anchorPoint?: BindingOrValue<Vector2>;
	position?: BindingOrValue<UDim2>;
}

export function ChargeBar({ anchorPoint, position }: ChargeBarProps) {
	const rem = useRem();
	const charge = useSelector(selectChargeAmount(LocalPlayer.Name));
	const cooldown = useSelector(selectAbilityCooldown(LocalPlayer.Name));
	const equippedAbilityId = useSelector(selectEquippedAbility(LocalPlayer.Name));
	const disabledReasons = useSelector(selectDisabledReasons(LocalPlayer.Name));
	const isHolding = useSelector(selectIsHoldingAbility(LocalPlayer.Name));

	const baseCooldown = useMemo(() => {
		if (!equippedAbilityId) return;
		return abilities[equippedAbilityId].cooldown;
	}, [equippedAbilityId]);

	const chargeRequired = useMemo(() => {
		if (!equippedAbilityId) return;
		return abilities[equippedAbilityId].chargeRequired;
	}, [equippedAbilityId]);

	const abilityDisabled = useMemo(() => {
		return disabledReasons.size() >= 1 || isHolding;
	}, [disabledReasons]);

	return (
		<canvasgroup
			GroupTransparency={abilityDisabled ? 0.4 : 0}
			Size={UDim2.fromOffset(rem(18), rem(1))}
			BackgroundTransparency={0}
			AnchorPoint={anchorPoint}
			AutomaticSize={"None"}
			Position={position}
		>
			<BaseProgress
				fillColor={charge >= (chargeRequired ?? 0) ? styles.charge : styles.secondary}
				spring={rippleConfig.spring.bouncy}
				size={UDim2.fromScale(1, 1)}
				shader={false}
				value={charge}
				maxValue={10}
			/>
			<Show when={cooldown !== 0}>
				<BaseProgress
					spring={rippleConfig.spring.bouncy}
					position={UDim2.fromScale(0, 0.7)}
					size={UDim2.fromScale(1, 0.25)}
					fillColor={styles.ability}
					maxValue={baseCooldown}
					value={cooldown}
					shader={false}
				/>
			</Show>
		</canvasgroup>
	);
}

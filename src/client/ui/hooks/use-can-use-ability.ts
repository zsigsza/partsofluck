import { useEquippedAbility } from "client/ui/hooks/use-equipped-ability";
import { selectChargeAmount } from "shared/store/round/round-selector";
import { LocalPlayer } from "client/constants/local-player";
import { useSelector } from "@rbxts/react-reflex";
import abilities from "shared/abilities";
import { useMemo } from "@rbxts/react";

export function useCanUseAbility() {
	const charge = useSelector(selectChargeAmount(LocalPlayer.Name));
	const equippedAbilityId = useEquippedAbility();

	const chargeRequired = useMemo(() => {
		if (!equippedAbilityId) return;
		return abilities[equippedAbilityId].chargeRequired;
	}, [equippedAbilityId]);

	const canUse = useMemo(() => {
		return charge >= (chargeRequired ?? 9);
	}, [chargeRequired]);
	return canUse;
}

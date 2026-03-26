import { useEquippedAbility } from "client/ui/hooks/use-equipped-ability";
import abilities from "shared/abilities";
import { useMemo } from "@rbxts/react";

export function useAbilityIcon() {
	const equippedAbilityId = useEquippedAbility();

	const abilityIcon = useMemo(() => {
		if (!equippedAbilityId) return;
		return abilities[equippedAbilityId].image;
	}, [equippedAbilityId]);
	return abilityIcon;
}

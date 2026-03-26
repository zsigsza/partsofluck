import { selectEquippedAbility } from "shared/store/player/player-selectors";
import { LocalPlayer } from "client/constants/local-player";
import { useSelector } from "@rbxts/react-reflex";

export function useEquippedAbility() {
	return useSelector(selectEquippedAbility(LocalPlayer.Name));
}

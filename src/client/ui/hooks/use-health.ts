import { useEventListener } from "@rbxts/pretty-react-hooks";
import { useCharacter } from "client/ui/hooks/use-humanoid";
import { useEffect, useState } from "@rbxts/react";
import { IS_EDIT } from "shared/constants/game";

export function useHealth(): [health: number, maxHealth: number] {
	const [_, humanoid] = useCharacter();
	const [health, setHealth] = useState(humanoid.Health);
	const [maxHealth, setMaxHealth] = useState(humanoid.MaxHealth);

	useEffect(() => {
		setHealth(humanoid.Health);
		setMaxHealth(humanoid.MaxHealth);
	}, [humanoid]);

	if (!IS_EDIT) {
		useEventListener(humanoid.HealthChanged, (newHealth) => {
			setHealth(newHealth);
		});

		useEventListener(humanoid.GetPropertyChangedSignal("MaxHealth"), () => {
			setMaxHealth(humanoid.MaxHealth);
		});
	}

	return [health, maxHealth];
}

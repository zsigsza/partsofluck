import { useEventListener } from "@rbxts/pretty-react-hooks";
import { LocalPlayer } from "client/constants/local-player";
import { useState } from "@rbxts/react";

export function useCharacter(): [character: Model, humanoid: Humanoid] {
	const [character, setCharacter] = useState<Model>(LocalPlayer.Character ?? LocalPlayer.CharacterAdded.Wait()[0]);
	const [humanoid, setHumanoid] = useState<Humanoid>(
		(character as { Humanoid: Humanoid } & Model).Humanoid ?? (character.WaitForChild("Humanoid") as Humanoid),
	);

	useEventListener(LocalPlayer.CharacterAdded, (character) => {
		setCharacter(character);
		setHumanoid(character.WaitForChild("Humanoid") as Humanoid);
	});

	return [character, humanoid];
}

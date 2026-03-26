import { Modding, OnStart, Service } from "@flamework/core";
import { Trove } from "@rbxts/trove";

import { OnCharacterRemove, OnCharacterAdd, OnPlayerJoin, OnPlayerDied } from ".";

@Service()
export default class CharacterAddService implements OnPlayerJoin, OnStart {
	private readonly removeListener = new Set<OnCharacterRemove>();
	private readonly addListener = new Set<OnCharacterAdd>();
	private readonly diedListener = new Set<OnPlayerDied>();
	onStart(): void {
		Modding.onListenerAdded<OnCharacterAdd>((obj) => this.addListener.add(obj));
		Modding.onListenerAdded<OnCharacterRemove>((obj) => this.removeListener.add(obj));

		Modding.onListenerAdded<OnPlayerDied>((obj) => this.diedListener.add(obj));
		Modding.onListenerRemoved<OnPlayerDied>((obj) => this.diedListener.delete(obj));

		Modding.onListenerRemoved<OnCharacterAdd>((obj) => this.addListener.delete(obj));
		Modding.onListenerRemoved<OnCharacterRemove>((obj) => this.removeListener.delete(obj));
	}

	onPlayerJoin(player: Player): void {
		player.CharacterAdded.Connect((character) => this.characterAdded(player, character));
		player.CharacterRemoving.Connect((character) => {
			for (const listener of this.removeListener) listener.onCharacterRemove(character);
		});
		if (player.Character !== undefined) this.characterAdded(player, player.Character);
	}

	private async characterAdded(player: Player, character: Model) {
		for (const listener of this.addListener) task.spawn(() => listener.onCharacterAdd(character));
		task.spawn(() => {
			const trove = new Trove();
			const humanoid = character.WaitForChild("Humanoid") as Humanoid;

			trove.add(
				humanoid.Died.Connect(() => {
					for (const listener of this.diedListener)
						task.spawn(() => {
							listener.onPlayerDied(player, character);
							trove.clean();
						});
				}),
			);
		});
	}
}

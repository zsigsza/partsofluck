import { createCollection, Collection, setConfig, Document } from "@rbxts/lapis";
import { selectPlayerData } from "shared/store/player/player-selectors";
import { defaultData } from "server/constants/default-data";
import { JunkService } from "server/services/junk-service";
import { OnPlayerLeave, OnPlayerJoin } from "server/hooks";
import { InjectDatastore } from "server/deps/datastore";
import { PlayerSave } from "shared/types/player-save";
import { Flamework, Service } from "@flamework/core";
import { Players } from "@rbxts/services";
import { remotes } from "shared/remotes";
import { store } from "server/store";

const { closePlayerData, loadPlayerData } = store;

@Service()
export class SaveService implements OnPlayerLeave, OnPlayerJoin {
	constructor(
		private datastoreService: InjectDatastore,
		private junkService: JunkService,
	) {
		setConfig({ dataStoreService: this.datastoreService });

		this.collection = createCollection<PlayerSave>("PlayerSave10", {
			validate: Flamework.createGuard<PlayerSave>(),
			defaultData: defaultData,
		});
	}

	private readonly collection: Collection<PlayerSave>;
	public documents = new Map<number, Document<PlayerSave>>();

	async onPlayerJoin(player: Player) {
		print(`${player.Name} joined`);
		const userId = player.UserId;

		if (userId < 0) {
			loadPlayerData(player.Name, defaultData);
			return;
		}

		try {
			const document = await this.collection.load(tostring(userId));

			if (!player.IsDescendantOf(Players)) {
				return;
			}

			this.junkService.addJunk(
				player,
				store.subscribe(selectPlayerData(player.Name), (data) => {
					if (data) document.write(data);
				}),
			);

			const cleanup = remotes.store.start.connect((loadedPlayer) => {
				if (loadedPlayer.Name !== player.Name) return;
				task.wait(1);
				loadPlayerData(player.Name, document.read());

				cleanup();
			});
		} catch (error) {
			warn(`Failed to load data for ${player.Name}.\n${error}`);
			player.Kick(`Failed to load data.\n${error}`);
		}
	}

	async onPlayerLeave(player: Player) {
		const userId = player.UserId;
		const document = this.documents.get(userId);
		if (document === undefined) return;

		document.close();
		closePlayerData(player.Name);
	}
}

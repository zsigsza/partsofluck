import { ENABLE_PART_HEALTH, PART_SIZE, PART_GAP, GRID } from "shared/constants/game";
import { selectPlayerPartSkin } from "shared/store/player/player-selectors";
import { selectPartHealth } from "shared/store/round/round-selector";
import { Service, OnStart, OnInit } from "@flamework/core";
import { PlayerPart } from "shared/classes/player-part";
import { PartSkinItem } from "shared/types/item";
import { deepCopy } from "@rbxts/object-utils";
import { wrapPart } from "shared/utils/object";
import { shuffle } from "shared/utils/table";
import { Workspace } from "@rbxts/services";
import { store } from "server/store";
import items from "shared/items";

@Service()
export class PartService implements OnStart, OnInit {
	private partGrid: Array<Array<PlayerPart | number>> = [];

	public readonly gridSize = new Vector2(GRID, GRID);

	private populateGrid() {
		for (let x = 0; x < this.gridSize.X; x++) {
			const array = [];
			for (let z = 0; z < this.gridSize.Y; z++) {
				array.push(0);
			}
			this.partGrid.push(array);
		}
	}

	public iteratePartGrid(limit: number) {
		limit = math.clamp(limit - 1, 0, math.huge);
		const clonedPartGrid = deepCopy(this.partGrid);

		for (let x = 0; x < clonedPartGrid.size(); x++) {
			for (let z = 0; z < clonedPartGrid[x].size(); z++) {
				const part = clonedPartGrid[x][z];
				if (type(part) === "number") continue;

				if (this.getPartCount() <= limit) this.setPart(x + 1, z);
				if (this.getPartCount() <= limit) this.setPart(x - 1, z);
				if (this.getPartCount() <= limit) this.setPart(x, z + 1);
				if (this.getPartCount() <= limit) this.setPart(x, z - 1);
			}
		}
	}

	private setPart(x: number, z: number) {
		if (x >= this.gridSize.X || z >= this.gridSize.Y || x < 0 || z < 0) return;
		if (this.partGrid[x][z]) return;

		const baseSkinModel = wrapPart((items.baseSkin as PartSkinItem).model);

		baseSkinModel.PivotTo(new CFrame(new Vector3(x * (PART_SIZE.X + PART_GAP), 10, z * (PART_SIZE.Z + PART_GAP))));

		baseSkinModel.Parent = Workspace;
		this.partGrid[x][z] = new PlayerPart(baseSkinModel, "");
	}
	public getParts() {
		const clonedPartGrid = deepCopy(this.partGrid);

		const parts: Array<PlayerPart> = [];
		for (let x = 0; x < clonedPartGrid.size(); x++) {
			for (let z = 0; z < clonedPartGrid[x].size(); z++) {
				const part = clonedPartGrid[x][z];
				if (type(part) === "number") continue;

				parts.push(part as PlayerPart);
			}
		}
		return parts;
	}

	private getReferenceParts() {
		const parts: Array<[part: PlayerPart, position: Vector2]> = [];
		for (let x = 0; x < this.partGrid.size(); x++) {
			for (let z = 0; z < this.partGrid[x].size(); z++) {
				const part = this.partGrid[x][z];
				if (type(part) === "number") continue;

				parts.push([part as PlayerPart, new Vector2(x, z)]);
			}
		}
		return parts;
	}

	public setPartOwner(x: number, z: number, player: Player) {
		const part = this.partGrid[x][z];
		if (type(part) === "number") return;
		const playerPart = part as PlayerPart;
		playerPart.playerName = player.Name;

		const skinId = store.getState(selectPlayerPartSkin(player.Name));
		if (skinId === undefined) return;
		const skinItem = items[skinId];
		if (skinItem.type !== "partSkin") return;

		playerPart.switchModel(wrapPart(skinItem.model));
	}
	public setPartOwnerIndex(index: number, player: Player) {
		const [playerPart, _] = this.getReferenceParts()[index];
		playerPart.playerName = player.Name;

		const skinId = store.getState(selectPlayerPartSkin(player.Name));
		if (skinId === undefined) return;
		const skinItem = items[skinId];
		if (skinItem.type !== "partSkin") return;

		playerPart.switchModel(wrapPart(skinItem.model));
	}

	public getRandomPart() {
		return shuffle(this.getParts())[0];
	}

	private getPartCount() {
		const clonedPartGrid = deepCopy(this.partGrid);

		let count = 0;
		for (let x = 0; x < clonedPartGrid.size(); x++) {
			for (let z = 0; z < clonedPartGrid[x].size(); z++) {
				const part = clonedPartGrid[x][z];
				if (type(part) === "number") continue;
				count++;
			}
		}
		return count;
	}

	public resetParts() {
		for (let x = 0; x < this.partGrid.size(); x++) {
			for (let z = 0; z < this.partGrid[x].size(); z++) {
				const part = this.partGrid[x][z];
				if (type(part) === "number") continue;
				(part as PlayerPart).model.Destroy();
				this.partGrid[x][z] = 0;
			}
		}
	}

	public removePart(playerName: string) {
		const parts = this.getReferenceParts();
		for (const part of parts) {
			const playerPart = part[0];
			const position = part[1];

			if (playerPart.playerName !== playerName) continue;
			playerPart.model.Destroy();
			this.partGrid[position.X][position.Y] = 0;
		}
	}

	public setCenterPart() {
		this.setPart(math.floor(this.gridSize.X / 2), math.floor(this.gridSize.X / 2));
	}

	onInit(): Promise<void> | void {
		this.populateGrid();

		if (ENABLE_PART_HEALTH) {
			store.subscribe(selectPartHealth, (partHealths) => {
				for (const [partOwner, health] of pairs(partHealths)) {
					if (health === -1 || health !== 0) continue;
					//TODO: Make a break animation when part health reaches 0.
					this.removePart(partOwner);
					store.annotatePartAsDestroyed(partOwner);
				}
			});
		}
	}
	onStart(): void {
		const cinematicFolders = Workspace.WaitForChild("MainMenuCinematic") as Folder;
		for (const object of cinematicFolders.GetDescendants()) {
			if (object.IsA("Part") || object.IsA("Decal")) {
				object.Transparency = 1;
			}
		}
	}
}

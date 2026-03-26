import { PlayerPart } from "shared/classes/player-part";
import { shuffle } from "shared/utils/table";

type AffectionType = "player" | "global" | "part";
export type RequirementFn = (info: DisasterRollInfo) => boolean;

export abstract class Disaster {
	public constructor() {}

	public abstract name: string;
	public abstract description: string;
	public abstract affectionType: AffectionType;
	public minAffectAmount: number = 1;
	public maxAffectAmount: number = 0;
	public limit: number = 0;

	public disasterRequirements: RequirementFn = () => true;

	public abstract execute(
		affectedPart: PlayerPart,
		gameInfo: DisasterGameInfo,
		cleanupFn: () => void,
	): Promise<Disaster>;
	public abstract cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void;
	public abstract message(gameInfo: DisasterGameInfo): string;
}

export interface DisasterRollInfo {
	playersInGame: Array<PlayerPart>;
}

export class DisasterGameInfo {
	constructor(
		public affectedPlayerParts: Array<PlayerPart>,
		public playerParts: Array<PlayerPart>,
	) {}

	getRandomPart(partType: "affected" | "global") {
		if (partType === "affected") {
			return shuffle(this.affectedPlayerParts)[0];
		} else {
			return shuffle(this.playerParts)[0];
		}
	}
}

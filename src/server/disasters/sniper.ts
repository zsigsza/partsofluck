import { getLineBetweenPoints, playSound } from "shared/utils/object";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { getRandomPositionOnCircumference } from "shared/utils/math";
import { formatPlayerPlural } from "shared/utils/formatting";
import { playerNameToPlayer } from "shared/utils/playerutil";
import { processBoundingBox } from "shared/utils/hitboxes";
import { PlayerPart } from "shared/classes/player-part";
import { sounds } from "shared/constants/sounds";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";

export class SniperDisaster extends Disaster {
	public name: string = "Sniper";
	public description: string = "PLACEHOLDER";

	public affectionType: "player" | "global" | "part" = "player";
	trove: Trove = new Trove();

	public execute(affectedPart: PlayerPart, gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		const DURATION = 0.25;
		const EFFECT_DURATION = DURATION + 1.15;

		return new Promise<Disaster>((resolve, _reject, onCancel) => {
			const player = playerNameToPlayer(affectedPart.playerName);
			if (!player) {
				resolve(this);
				return;
			}

			const character = player.Character;
			if (!character) {
				resolve(this);
				return;
			}
			const head = character.FindFirstChild("Head") as BasePart;
			if (!head) {
				resolve(this);
				return;
			}
			const headPosition = head.Position;

			const randomPolarPoint = getRandomPositionOnCircumference(120, headPosition);

			const line = getLineBetweenPoints(headPosition, new Vector3(randomPolarPoint.X, 80, randomPolarPoint.Z));
			const lineSize = new Vector3(0.5, 0.5, 400);

			remotes.effects.spawn.fireAll({
				duration: DURATION,
				cframe: line[0],
				id: "snipe",
			});
			playSound(headPosition, sounds.gunReload);
			this.trove.addPromise(
				Promise.delay(EFFECT_DURATION).andThen(() => {
					playSound(headPosition, sounds.gunFire);
					processBoundingBox(line[0], lineSize, (character) => {
						const humanoid = character.FindFirstChildOfClass("Humanoid");
						if (!humanoid) return;

						humanoid.TakeDamage(30);
					});
					resolve(this);
				}),
			);
			onCancel(cleanupFn);
		});
	}

	public cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		const affectedSize = gameInfo.affectedPlayerParts.size();
		return `${formatPlayerPlural(affectedSize)} will get sniped.`;
	}
}

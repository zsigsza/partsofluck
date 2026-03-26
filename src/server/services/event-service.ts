import { DisasterRollInfo, DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { PartSizeIncreaseDisaster } from "server/disasters/part-size-increase";
import { PartSizeDecreaseDisaster } from "server/disasters/part-size-decrese";
import { PartMoveDownDisaster } from "server/disasters/part-movedown";
import { PartRotationDisaster } from "server/disasters/part-rotation";
import { promiseAllCancelPropagated } from "shared/utils/promise";
import { PartMoveUpDisaster } from "server/disasters/part-moveup";
import { BlackHoleDisaster } from "server/disasters/black-hole";
import { PianoRainDisaster } from "server/disasters/piano-rain";
import { TacoRainDisaster } from "server/disasters/taco-rain";
import { TNTRainDisaster } from "server/disasters/tnt-rain";
import { Constructor } from "@flamework/core/out/utility";
import { SniperDisaster } from "server/disasters/sniper";
import { RocketDisaster } from "server/disasters/rocket";
import { UfoDisaster } from "server/disasters/ufo";
import { shuffle } from "shared/utils/table";
import { Service } from "@flamework/core";

type DisasterLoadout = "secondary" | "primary";

@Service()
export class EventService {
	private readonly primaryDisasters: Array<Constructor<Disaster>> = [
		BlackHoleDisaster,
		RocketDisaster,
		UfoDisaster,
		TacoRainDisaster,
		PianoRainDisaster,
		TNTRainDisaster,
	] as const;
	private readonly secondaryDisasters: Array<Constructor<Disaster>> = [
		PartMoveDownDisaster,
		PartMoveUpDisaster,
		PartSizeIncreaseDisaster,
		PartSizeDecreaseDisaster,
		SniperDisaster,
		PartRotationDisaster,
	] as const;

	private activeDisasterPromises: Array<Promise<void>> = [];
	private activeDisasterCount: Map<string, number> = new Map();

	public getRandomDisaster(gameInfo: DisasterRollInfo | undefined, loadout: DisasterLoadout = "primary") {
		const disasters = loadout === "primary" ? this.primaryDisasters : this.secondaryDisasters;

		if (disasters.size() === 1) {
			return disasters[0];
		}

		return shuffle(this.getDisasters(gameInfo, loadout))[0];
	}

	public executeEvent(gameInfo: DisasterGameInfo, disasterConstructor: Constructor<Disaster>) {
		const disaster = new disasterConstructor();

		const disasterCount = this.activeDisasterCount.get(disaster.name);
		if (!disasterCount) {
			this.activeDisasterCount.set(disaster.name, 1);
		} else {
			this.activeDisasterCount.set(disaster.name, disasterCount + 1);
		}

		const disasterPromises: Array<Promise<void>> = [];
		for (const affectedPart of gameInfo.affectedPlayerParts) {
			const disasterInstance = new disasterConstructor();

			disasterPromises.push(
				new Promise<void>((resolve, _, onCancel) => {
					const cleanupFn = () => {
						disasterInstance.cleanUp(affectedPart, gameInfo);
					};
					disasterInstance.execute(affectedPart, gameInfo, cleanupFn).finally(() => {
						cleanupFn();
						resolve();
					});

					onCancel(cleanupFn);
				}),
			);
		}
		this.activeDisasterPromises.push(
			promiseAllCancelPropagated(disasterPromises).andThen(() => {
				const disasterCount = this.activeDisasterCount.get(disaster.name);
				if (disasterCount !== undefined) {
					this.activeDisasterCount.set(disaster.name, disasterCount - 1);
				}
			}),
		);
	}

	public stopAllEvents() {
		for (const promise of this.activeDisasterPromises) {
			promise.cancel();
		}
		this.activeDisasterCount.clear();
		this.activeDisasterPromises.clear();
	}

	/**
	 * @param gameInfo
	 * @returns
	 */
	public getDisasters(gameInfo: DisasterRollInfo | undefined, loadout: DisasterLoadout = "primary") {
		const disasters = loadout === "primary" ? this.primaryDisasters : this.secondaryDisasters;

		if (gameInfo) {
			const playersWithParts = gameInfo.playersInGame.mapFiltered((part) =>
				part.model === undefined ? undefined : part,
			);

			return disasters.filter((disaster) => {
				const constructedDisaster = new disaster();

				/**
				 * Check disaster requirements,
				 * and check if there is enough players to satisfy the disaster trigger requirements.
				 * The reason for not putting the logic of `minAffectAmount` and `maxAffectAmount`in to the `disasterRequirements()` method,
				 * is because we still want to use the disaster, even when there are more players than `maxAffectAmount`,
				 * and we want to generate the perfect amount of elements in the `affectedPlayers` in {DisasterGameInfo}
				 *
				 * @summary filters out disasters that doesn't fit the requirements.
				 */
				return (
					(constructedDisaster.limit !== 0
						? (this.activeDisasterCount.get(constructedDisaster.name) ?? 0) < constructedDisaster.limit
						: true) &&
					constructedDisaster.disasterRequirements(gameInfo) &&
					(constructedDisaster.affectionType === "part" ? playersWithParts.size() : gameInfo.playersInGame.size()) >=
						constructedDisaster.minAffectAmount
				);
			});
		}

		return disasters;
	}
}

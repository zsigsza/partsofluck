import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { promiseAllCancelPropagated } from "shared/utils/promise";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { processBoundingSphere } from "shared/utils/hitboxes";
import { getRandomArenaPosition } from "shared/utils/arena";
import { PlayerPart } from "shared/classes/player-part";
import { getHumanoid } from "shared/utils/playerutil";
import { Components } from "@flamework/components";
import { Dependency } from "@flamework/core";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";

export class TNTRainDisaster extends Disaster {
	public name: string = "TNT Rain";
	public description: string = "Starts to rain TNTs.";

	public affectionType: "player" | "global" | "part" = "global";
	trove: Trove = new Trove();

	spawnAmount = 40;
	waitAmount = 0.1;

	public execute(affectedPart: PlayerPart, gameInfo: DisasterGameInfo, cleanupFn: () => void): Promise<Disaster> {
		const components = Dependency<Components>();

		return new Promise<Disaster>((resolve, _reject, onCancel) => {
			const promises: Array<Promise<void>> = [];
			let cancel = false;
			for (const i of $range(1, this.spawnAmount)) {
				const randomXOffset = math.random(0, 180);
				const randomYOffset = math.random(0, 180);
				const randomZOffset = math.random(0, 180);

				const tnt = this.trove.clone(ReplicatedStorage.Assets.TNT);

				const randomPosition = getRandomArenaPosition();
				tnt.PivotTo(
					new CFrame(randomPosition.X, 48, randomPosition.Z).mul(
						CFrame.Angles(math.rad(randomXOffset), math.rad(randomYOffset), math.rad(randomZOffset)),
					),
				);

				tnt.Parent = Workspace;

				if (cancel) {
					break;
				}

				const tntTrove = new Trove();
				tntTrove.add(tnt);
				this.trove.add(tntTrove);

				const waitPromise = Promise.delay(5).andThen(() => {
					if (!tnt) return;
					tntTrove.clean();
					remotes.effects.spawn.fireAll({
						position: tnt.Position,
						id: "explosion",
						duration: 0.5,
						size: 2,
					});
					processBoundingSphere(tnt.Position, 8, (character) => {
						const [humanoid] = getHumanoid(character);
						if (!humanoid) return;
						humanoid.TakeDamage(25);
					});
				});

				this.trove.addPromise(waitPromise);
				promises.push(waitPromise);

				tntTrove.attachToInstance(tnt);
				task.wait(this.waitAmount);
			}

			this.trove.addPromise(
				promiseAllCancelPropagated(promises).andThen(() => {
					resolve(this);
				}),
			);

			onCancel(() => {
				cancel = true;
				cleanupFn();
			});
		});
	}

	public cleanUp(affectedPart: PlayerPart, gameInfo: DisasterGameInfo): void {
		this.trove.clean();
	}

	public message(gameInfo: DisasterGameInfo): string {
		const affectedSize = gameInfo.affectedPlayerParts.size();
		return `IT'S RAINING PIANOS!!11!!1!!!`;
	}
}

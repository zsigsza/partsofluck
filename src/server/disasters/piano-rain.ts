import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { promiseAllCancelPropagated } from "shared/utils/promise";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import { getRandomArenaPosition } from "shared/utils/arena";
import { PlayerPart } from "shared/classes/player-part";
import { getHumanoid } from "shared/utils/playerutil";
import { Components } from "@flamework/components";
import { Dependency } from "@flamework/core";
import { Trove } from "@rbxts/trove";

export class PianoRainDisaster extends Disaster {
	public name: string = "Piano Rain";
	public description: string = "Starts to rain pianos that make you take damage.";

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

				const piano = this.trove.clone(ReplicatedStorage.Assets.Piano);

				const randomPosition = getRandomArenaPosition();
				piano.PivotTo(
					new CFrame(randomPosition.X, 48, randomPosition.Z).mul(
						CFrame.Angles(math.rad(randomXOffset), math.rad(randomYOffset), math.rad(randomZOffset)),
					),
				);

				piano.Parent = Workspace;

				if (cancel) {
					break;
				}

				const pianoTrove = new Trove();
				pianoTrove.add(piano);
				this.trove.add(pianoTrove);

				const waitPromise = Promise.delay(5).andThen(() => {
					if (!piano) return;
					pianoTrove.clean();
				});

				const hitList = new Set<string>();
				pianoTrove.add(
					piano.Touched.Connect((hit) => {
						const hitParent = hit.Parent;
						if (!hitParent) return;
						if (!hitParent.IsA("Model")) return;
						if (hitList.has(hitParent.Name)) return;
						hitList.add(hitParent.Name);

						const [humanoid] = getHumanoid(hitParent);
						if (!humanoid) return;
						humanoid.TakeDamage(15);
					}),
				);
				this.trove.addPromise(waitPromise);
				promises.push(waitPromise);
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

import { ReplicatedStorage, Workspace, Players } from "@rbxts/services";
import { TacoComponent } from "server/components/items/taco-component";
import { DisasterGameInfo, Disaster } from "shared/classes/disaster";
import { promiseAllCancelPropagated } from "shared/utils/promise";
import { getRandomArenaPosition } from "shared/utils/arena";
import { PlayerPart } from "shared/classes/player-part";
import { Components } from "@flamework/components";
import { Dependency } from "@flamework/core";
import { Trove } from "@rbxts/trove";

export class TacoRainDisaster extends Disaster {
	public name: string = "Taco Rain";
	public description: string = "Starts to rain tacos that heal 20 health when eaten.";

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

				const taco = this.trove.clone(ReplicatedStorage.Assets.Items.Taco.Handle);

				const randomPosition = getRandomArenaPosition();
				taco.PivotTo(
					new CFrame(randomPosition.X, 48, randomPosition.Z).mul(
						CFrame.Angles(math.rad(randomXOffset), math.rad(randomYOffset), math.rad(randomZOffset)),
					),
				);

				taco.Parent = Workspace;

				if (cancel) {
					break;
				}

				const tacoTrove = new Trove();
				this.trove.add(tacoTrove);

				const waitPromise = Promise.delay(5).andThen(() => {
					if (!taco) return;
					taco.Destroy();
					tacoTrove.clean();
				});

				tacoTrove.add(
					taco.Touched.Connect((hit) => {
						const hitParent = hit.Parent;
						if (!hitParent) return;

						const humanoid = hitParent.FindFirstChildOfClass("Humanoid") as Humanoid;
						if (!humanoid) return;

						const player = Players.GetPlayerFromCharacter(hitParent);
						if (!player) return;
						const tacoTool = ReplicatedStorage.Assets.Items.Taco.Clone();
						tacoTool.Parent = player.FindFirstChildOfClass("Backpack");
						components.addComponent<TacoComponent>(tacoTool);
						taco?.Destroy();
					}),
				);
				this.trove.addPromise(waitPromise);
				promises.push(waitPromise);

				tacoTrove.attachToInstance(taco);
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
		return `IT'S RAINING TACOS!!11!!1!!!`;
	}
}

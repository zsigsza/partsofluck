import { BaseComponent, Component } from "@flamework/components";
import { getClosestPlayerToPoint } from "shared/utils/hitboxes";
import { LocalPlayer } from "client/constants/local-player";
import { getHumanoid } from "shared/utils/playerutil";
import { images } from "shared/constants/images";
import { RunService } from "@rbxts/services";
import { HRP } from "shared/constants/game";
import { OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";

@Component({
	tag: "Arnold",
})
export class ArnoldComponent extends BaseComponent<{}, BasePart> implements OnStart {
	decal: Decal;
	trove = new Trove();

	constructor() {
		super();
		this.decal = new Instance("Decal", this.instance);
		this.decal.Texture = images.arnold.sad;
	}

	onStart() {
		this.trove.attachToInstance(this.instance);

		this.trove.connect(RunService.Heartbeat, (dt) => {
			this.instance.Position = this.instance.Position.add(new Vector3(0, math.sin(os.clock()) * dt, 0));

			const [player, distance] = getClosestPlayerToPoint([LocalPlayer.Name], this.instance.Position);
			if (distance > 24 || player === undefined) {
				this.instance.CFrame = this.instance.CFrame.Lerp(new CFrame(this.instance.Position), dt);
				this.decal.Texture = images.arnold.sad;
				return;
			}
			if (this.decal.Texture !== images.arnold.happy && this.decal.Texture !== images.arnold.manFace) {
				this.decal.Texture = math.random(1, 10) === 1 ? images.arnold.manFace : images.arnold.happy;
			}

			const [_, character] = getHumanoid(player);
			if (!character) {
				return;
			}

			const hrp = character.FindFirstChild(HRP) as BasePart;

			this.instance.CFrame = this.instance.CFrame.Lerp(CFrame.lookAt(this.instance.Position, hrp.Position), dt * 4);
		});
	}
}

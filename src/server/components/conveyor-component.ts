import { BaseComponent, Component } from "@flamework/components";
import { CONVEYOR_SPEED } from "shared/constants/game";
import { OnStart } from "@flamework/core";

@Component({
	tag: "Conveyor",
})
export class ConveyorComponent extends BaseComponent<{}, BasePart> implements OnStart {
	onStart() {
		const velocity = this.instance.AssemblyLinearVelocity;
		this.instance.AssemblyLinearVelocity = velocity.mul(new Vector3(CONVEYOR_SPEED, CONVEYOR_SPEED, CONVEYOR_SPEED));
	}
}

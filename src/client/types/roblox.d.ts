type MoveFunction = (player: Player, direction: Vector3, relative: boolean) => void;

interface Controls {
	moveFunction: MoveFunction;
}

interface PlayerModule {
	GetControls(): Controls;
}

// const localPlayer = Players.LocalPlayer;

// const playerScripts = localPlayer.WaitForChild("PlayerScripts") as PlayerScripts;
// // eslint-disable-next-line @typescript-eslint/no-require-imports
// const pmModule = require(playerScripts.WaitForChild("PlayerModule") as ModuleScript) as PlayerModule;

// const controls = pmModule.GetControls();

// // Save the original moveFunction
// const originalMove = controls.moveFunction;

// let invertEnabled = false;

// /**
//  * Toggles inverted movement on/off.
//  * @param enabled — true to invert, false to normal
//  */
// function setInvertMovement(enabled: boolean) {
// 	invertEnabled = enabled;
// }

// controls.moveFunction = (player: Player, direction: Vector3, relative: boolean) => {
// 	if (invertEnabled) {
// 		// invert the direction vector
// 		originalMove(player, direction.mul(-1), relative);
// 	} else {
// 		originalMove(player, direction, relative);
// 	}
// };

// task.wait(5);
// setInvertMovement(true);

import { playerNameToPlayer } from "shared/utils/playerutil";
import { Workspace } from "@rbxts/services";

export function processBoundingBox(cframe: CFrame, size: Vector3, fn: (model: Model) => void) {
	const overlap = new OverlapParams();
	overlap.FilterType = Enum.RaycastFilterType.Exclude;
	overlap.AddToFilter(Workspace.Map);
	const parts = Workspace.GetPartBoundsInBox(cframe, size);

	processParts(parts, fn);
}

export function processBoundingSphere(position: Vector3, radius: number, fn: (model: Model) => void) {
	const overlap = new OverlapParams();
	overlap.FilterType = Enum.RaycastFilterType.Exclude;
	overlap.AddToFilter(Workspace.Map);
	const parts = Workspace.GetPartBoundsInRadius(position, radius);

	processParts(parts, fn);
}

function processParts(instances: Array<Instance>, fn: (model: Model) => void) {
	const excludedParts: Set<Instance> = new Set();

	for (const part of instances) {
		const partParent = part.Parent;
		if (!partParent) continue;

		const humanoid = partParent.FindFirstChildOfClass("Humanoid");
		if (!humanoid) continue;
		if (!partParent.IsA("Model")) continue;

		if (excludedParts.has(partParent)) {
			continue;
		}

		excludedParts.add(partParent);

		fn(partParent);
	}
}

export function getPlayersInRange(playerNames: string[], point: Vector3, range: number, minRange?: number): Player[] {
	const result: Player[] = [];

	for (const playerName of playerNames) {
		const player = playerNameToPlayer(playerName);
		if (!player) continue;

		const character = player.Character;
		if (!character) continue;

		const hrp = character.FindFirstChild("HumanoidRootPart");
		if (!hrp || !hrp.IsA("BasePart")) continue;

		const distance = player.DistanceFromCharacter(point);
		if (distance > range) continue;
		if (minRange !== undefined && distance < minRange) continue;

		result.push(player);
	}

	return result;
}

export function getClosestPlayerToPoint(playerNames: string[], point: Vector3) {
	let closestPlayer: undefined | Player;
	let closestDistance = math.huge;

	for (const playerName of playerNames) {
		const player = playerNameToPlayer(playerName);
		if (!player) continue;

		const distance = player.DistanceFromCharacter(point);
		if (distance === 0) continue;
		if (distance >= closestDistance) continue;
		closestDistance = distance;
		closestPlayer = player;
	}

	return $tuple(closestPlayer, closestDistance);
}

export function getPlayersWithProximityWeight(playerNames: string[], point: Vector3, range: number) {
	const result: Map<Player, number> = new Map();

	const playersInRange = getPlayersInRange(playerNames, point, range);
	for (const player of playersInRange) {
		const distance = player.DistanceFromCharacter(point);
		const ratio = distance / range;
		const clamped = math.clamp(ratio, 0, 1);
		const weight = 1 - clamped;
		result.set(player, weight);
	}

	return result;
}

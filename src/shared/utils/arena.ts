import { PART_SIZE, PART_GAP, GRID } from "shared/constants/game";

/**
 * Treat the y axis as the z axis when using the points.
 */
export function getArenaBounds(): [pointA: Vector2, pointB: Vector2] {
	const getCenterOfPart = (x: number, z: number) => {
		return new Vector2(x * (PART_SIZE.X + PART_GAP), z * (PART_SIZE.Z + PART_GAP));
	};
	const pA = getCenterOfPart(0, 0).sub(new Vector2(PART_SIZE.X / 2, PART_SIZE.Z / 2));
	const pB = getCenterOfPart(GRID - 1, GRID - 1).add(new Vector2(PART_SIZE.X / 2, PART_SIZE.Z / 2));
	return [pA, pB];
}

export function getRandomArenaPosition(): Vector3 {
	const [pA, pB] = getArenaBounds();
	return new Vector3(math.random(pA.X, pB.X), 0, math.random(pA.Y, pB.Y));
}

import { MAX_PLAYERS } from "shared/constants/game";

export function sqrt(x: number): number {
	if (x <= 0) return 0;

	let guess = x * 0.25 + 0.5;
	guess = 0.5 * (guess + x / guess);

	return guess;
}

export function sin(x: number): number {
	x = x % (2 * math.pi);
	if (x > math.pi) x -= 2 * math.pi;
	else if (x < -math.pi) x += 2 * math.pi;

	const B = 4 / math.pi;
	const C = -4 / (math.pi * math.pi);

	const y = B * x + C * x * math.abs(x);

	const P = 0.225;
	return P * (y * math.abs(y) - y) + y;
}

/**
 * Voronoi noise function
 * @returns a value between 0 and 1.
 */
export function voronoi(x: number, y: number, seed = 0, jitter = 0.8, range = 1): number {
	let minDistSq = 1e9;

	const cellX = math.floor(x);
	const cellY = math.floor(y);

	for (let oy = -range; oy <= range; oy++) {
		for (let ox = -range; ox <= range; ox++) {
			const gx = cellX + ox;
			const gy = cellY + oy;

			const offsetX = math.noise(gx + seed * 23.71, gy + seed * 71.17, seed) * jitter;
			const offsetY = math.noise(gx + seed * 91.17, gy + seed * 47.13, seed + 100) * jitter;

			const fx = gx + offsetX;
			const fy = gy + offsetY;

			const dx = fx - x;
			const dy = fy - y;
			const distSq = dx * dx + dy * dy;

			if (distSq < minDistSq) {
				minDistSq = distSq;
			}
		}
	}

	return math.clamp(math.sqrt(minDistSq), 0, 1);
}

export function calculateLuckMultiplier(playersInRound: number, placement: number) {
	const playerRatioRaw = playersInRound / MAX_PLAYERS;
	const playerRatio = math.pow(playerRatioRaw, 0.7);

	const placementFraction = (placement - 1) / (playersInRound - 1);

	const placementFactor = 1 - math.pow(placementFraction, 2);

	const minLuckBase = 0.25;
	const scaledMinLuck = minLuckBase * playerRatio;

	const baseLuck = scaledMinLuck + (1 - scaledMinLuck) * placementFactor;

	let baseBonus = 1.0;
	if (placement === 1) baseBonus = 2;
	else if (placement === 2) baseBonus = 1.5;
	else if (placement === 3) baseBonus = 1.25;

	const placementBonus = 1 + (baseBonus - 1) * playerRatio;

	const additive = playerRatio * 0.1;

	const minPlayersForFull = 10;
	const smallMatchPenalty = playersInRound < minPlayersForFull ? playersInRound / minPlayersForFull : 1.0;

	let luck = baseLuck * placementBonus * (1 + playerRatio * 0.5) + additive;
	luck *= smallMatchPenalty;

	const maxLuckCap = 3;
	if (luck > maxLuckCap) luck = maxLuckCap;

	return math.floor(luck * 100) / 100;
}

export function calculateRequiredXp(level: number) {
	return math.round(math.pow(level, 1.75) + level * 1);
}

export function getRandomPositionOnCircumference(radius: number, origin: Vector3): Vector3 {
	const angle = new Random().NextInteger(0, 2 * math.pi);

	const x = math.cos(angle) * radius;
	const z = math.sin(angle) * radius;

	return origin.add(new Vector3(x, 0, z));
}

import { getPlayersWithProximityWeight, getClosestPlayerToPoint, getPlayersInRange } from "shared/utils/hitboxes";
import { selectPlayersInMatch } from "shared/store/round/round-selector";
import { store } from "server/store";

/**
 * Only gets players in the match
 * @param point
 * @param range
 */
export function getMatchPlayersInRange(point: Vector3, range: number, minRange?: number): Player[] {
	const playersInMatch = store.getState(selectPlayersInMatch);

	return getPlayersInRange(playersInMatch, point, range, minRange);
}

export function getClosestMatchPlayerToPoint(point: Vector3) {
	const playersInMatch = store.getState(selectPlayersInMatch);
	return getClosestPlayerToPoint(playersInMatch, point);
}

export function getMatchPlayersWithProximityWeight(point: Vector3, range: number) {
	const playersInMatch = store.getState(selectPlayersInMatch);
	return getPlayersWithProximityWeight(playersInMatch, point, range);
}

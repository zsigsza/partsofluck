import { shuffle as s } from "@rbxts/array-utils";

export function shuffle<T extends defined>(array: Array<T>): Array<T> {
	if (array.size() <= 1) {
		return array;
	}

	if (array.size() === 2) {
		return math.random(0, 1) === 0 ? [array[0], array[1]] : [array[1], array[0]];
	}

	return s(array);
}

export type Writeable<T> = { -readonly [P in keyof T]: T[P] };

export function extractMapKeys<T>(map: Map<T, unknown>): Array<T> {
	const keys = [];
	for (const [key, _] of map) {
		keys.push(key);
	}

	return keys;
}

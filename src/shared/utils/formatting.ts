export function formatTime(seconds: number) {
	const minutes = math.floor(seconds / 60);
	const remainingSeconds = seconds % 60;
	return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
}

/**
 * Basically just makes the "part" to plural if its not 1
 */
export function formatPlateNumber(num: number) {
	return num === 1 ? `${num} part` : `${num} parts`;
}

export function formatPlayerPlural(num: number) {
	return num === 1 ? `${num} player` : `${num} players`;
}

/**
 * @link http://lua-users.org/wiki/SimpleRound
 */
export function truncate(num: number, numDecimalPlaces: number) {
	const multiplier = 10 ^ (numDecimalPlaces ?? 0);
	return math.floor(num * multiplier + 0.5) / multiplier;
}

export function formatNumber(num: number): string {
	const numStr = tostring(num);
	const parts: Array<string> = [];
	for (let i = numStr.size(); i > 0; i -= 3) {
		parts.unshift(string.sub(numStr, math.max(1, i - 2), i));
	}
	return parts.join(",");
}

export function formatToOrdinal(num: number): string {
	switch (num) {
		case 1:
			return "1st";
		case 2:
			return "2nd";
		case 3:
			return "3rd";
		default:
			return `${num}th`;
	}
}

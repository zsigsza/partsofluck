import { shuffle } from "shared/utils/table";

export type Composer =
	| "Pascal Michael Stiefel"
	| "Mr. Sauceman"
	| "Jacob Lincke"
	| "ClascyJitto"
	| "Lena Raine"
	| "Camellia";

export interface MusicItem {
	options?: {
		volumeOffset?: number;
	};
	composers: Array<Composer>;
	id: number;
}

export const MUSIC_LIST = {
	"Killing Two Birds": {
		composers: ["Pascal Michael Stiefel"],
		id: 127771935146830,
	},

	"Dungeon Freakshow": {
		composers: ["ClascyJitto"],
		id: 131322370429343,
	},
	"Hot Spaghetti": {
		composers: ["Mr. Sauceman"],
		id: 112392908937850,
	},
	"Move or Die": {
		composers: ["Jacob Lincke"],
		id: 91070488362177,
	},
	"First Steps": {
		composers: ["Lena Raine"],
		id: 78603862645116,
	},
	Flamewall: {
		composers: ["Camellia"],
		id: 124821685888993,
	},
} as const satisfies Readonly<Record<string, MusicItem>>;

export const PLAYLISTS = {
	Intense: ["Killing Two Birds"],
	Normal: ["Dungeon Freakshow"],
	Hard: ["Hot Spaghetti"],
	"???": ["Flamewall"],
} as const satisfies Record<string, Array<keyof typeof MUSIC_LIST>>;

export function getRandomMusicFromPlaylist(playlist: keyof typeof PLAYLISTS): Readonly<MusicItem> {
	const random = shuffle(PLAYLISTS[playlist])[0];
	const music = MUSIC_LIST[random];
	return music;
}

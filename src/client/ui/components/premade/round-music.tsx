import { selectRoundDifficulty, selectRoundPhase } from "shared/store/round/round-selector";
import { getRandomMusicFromPlaylist } from "shared/constants/music-list";
import { useSelectorCreator, useSelector } from "@rbxts/react-reflex";
import React, { useEffect, useState } from "@rbxts/react";
import { Music } from "client/ui/components/utils";

export function RoundMusic() {
	const [id, setId] = useState(0);
	const difficulty = useSelectorCreator(selectRoundDifficulty);
	const roundPhase = useSelector(selectRoundPhase);

	useEffect(() => {
		if (!difficulty) return;
		const music = getRandomMusicFromPlaylist(difficulty);
		setId(music.id);
	}, [difficulty]);

	useEffect(() => {
		if (roundPhase !== "Started") setId(0);
	}, [roundPhase]);

	return <Music musicVolume={1} musicId={id} />;
}

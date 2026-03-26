import { composeBindings, useMountEffect, useMotion } from "@rbxts/pretty-react-hooks";
import React, { useEffect, useState, useRef } from "@rbxts/react";
import { STANDARD, toTO } from "shared/constants/tweens";
import { createPortal } from "@rbxts/react-roblox";
import { Workspace } from "@rbxts/services";

export interface MusicProps {
	musicVolume: number;
	musicId: number;
}

export function Music({ musicVolume: volume = 1, musicId: id }: MusicProps) {
	const [offsetVolume, offsetVolumeMotion] = useMotion(0);
	const [baseMusicVolume, baseMusicVolumeMotion] = useMotion(0);
	const [musicId, setMusicId] = useState<undefined | number>();
	let fadePromise: Promise<void> | undefined;

	const soundRef = useRef<Sound>();
	const [mounted, setMounted] = useState(false);

	useMountEffect(() => {
		setMounted(true);
	});

	useEffect(() => {
		if (!mounted) return;
		const sound = soundRef.current;
		if (!sound) return;

		baseMusicVolumeMotion.tween(math.clamp(volume, 0, 1), toTO(STANDARD(0.5)));
	}, [volume, mounted]);

	useEffect(() => {
		if (!mounted) return;

		const sound = soundRef.current;
		if (!sound) return;

		if (fadePromise) fadePromise.cancel();
		offsetVolumeMotion.tween(0, toTO(STANDARD(4)));
		fadePromise = Promise.delay(4).andThen(() => {
			sound.TimePosition = 0;
			setMusicId(id);
			if (!sound.IsPlaying) sound.Play();
			offsetVolumeMotion.tween(1, toTO(STANDARD(4)));
		});
	}, [id, mounted]);

	return createPortal(
		<sound
			Volume={composeBindings(offsetVolume, baseMusicVolume, (offset, base) => {
				return offset * base;
			})}
			SoundId={`rbxassetid://${musicId ?? 0}`}
			ref={soundRef}
		/>,
		Workspace,
	);
}

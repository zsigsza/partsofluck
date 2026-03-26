import { useMountEffect, useCamera, useMotion } from "@rbxts/pretty-react-hooks";
import { rippleConfig } from "shared/constants/theme";
import { createPortal } from "@rbxts/react-roblox";
import React, { useEffect } from "@rbxts/react";
import { IS_EDIT } from "shared/constants/game";

interface BackgroundBlurProps {
	/** The size of the blur effect. */
	blurSize?: number;
}

/**
 * Renders a background blur effect based on the provided `blurSize`.
 *
 * @param props - The component props.
 * @returns The rendered background blur component.
 */
export function BackgroundBlur({ blurSize = 0 }: Readonly<BackgroundBlurProps>): React.ReactNode {
	const camera = useCamera();
	const [blur, blurMotion] = useMotion(0);

	useEffect(() => {
		blurMotion.spring(blurSize, rippleConfig.spring.stiff);
	}, [blurSize]);

	useMountEffect(() => {
		blurMotion.spring(blurSize, rippleConfig.spring.stiff);
	});

	return createPortal(<>{!IS_EDIT ? <blureffect Size={blur} /> : undefined}</>, camera);
}

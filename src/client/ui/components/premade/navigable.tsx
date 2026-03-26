import { PropsWithChildren, useEffect, useState, useMemo } from "@rbxts/react";
import { selectMenuOpen, selectPage } from "client/store/menu/menu-selector";
import { AnimatedShow } from "client/ui/components/utils/animated-show";
import { BackgroundBlur } from "client/ui/components/utils";
import { MenuPage } from "client/store/menu/menu-slice";
import { useStore } from "client/ui/hooks/use-store";
import { useSelector } from "@rbxts/react-reflex";
import React from "@rbxts/react";

export interface NavigableProps extends PropsWithChildren {
	hideHud?: boolean;
	blur?: boolean;
	page: MenuPage;
}

export function Navigable({ hideHud = false, blur = false, children, page }: NavigableProps) {
	const currentPage = useSelector(selectPage);
	const menuOpen = useSelector(selectMenuOpen);
	const [blurSize, setBlurSize] = useState(0);

	const { setHudVisible } = useStore();

	const isVisible = useMemo(() => {
		return currentPage === page && menuOpen;
	}, [currentPage, menuOpen]);

	useEffect(() => {
		if (blur) setBlurSize(isVisible ? 24 : 0);
		if (!isVisible) return;
		setHudVisible(!hideHud);
	}, [isVisible]);

	return (
		<AnimatedShow when={isVisible} disableDebug zIndex={10}>
			<BackgroundBlur blurSize={blurSize} />
			{children}
		</AnimatedShow>
	);
}

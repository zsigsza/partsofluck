import { MetadataPages, MENU_PAGES, MenuPage } from "client/store/menu/menu-slice";
import { MenuContainer } from "client/ui/components/premade/menu-container";
import { RootProvider } from "client/ui/provider/root-provider";
import { CreateReactStory, Choose } from "@rbxts/ui-labs";
import { useStore } from "client/ui/hooks/use-store";
import React, { useEffect } from "@rbxts/react";
import { deepCopy } from "@rbxts/object-utils";
import ReactRoblox from "@rbxts/react-roblox";
import { store } from "client/store";

export = CreateReactStory(
	{
		controls: {
			Menu: Choose(deepCopy(MENU_PAGES) as unknown as Writable<Array<MenuPage>>, 3, false),
		},
		reactRoblox: ReactRoblox,
		react: React,
	},
	(props) => {
		return (
			<RootProvider store={store}>
				<Wrapper menu={props.controls.Menu} />
			</RootProvider>
		);
	},
);

interface WrapperProps {
	menu: MenuPage;
}
function Wrapper({ menu }: WrapperProps) {
	const { setPage } = useStore();

	useEffect(() => {
		setPage({ page: menu as Exclude<MenuPage, MetadataPages> });
	}, [menu]);

	return <MenuContainer />;
}

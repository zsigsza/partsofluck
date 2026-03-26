import { RootState } from "client/store";

export function selectPageData(state: RootState) {
	return state.menuSlice.pageData;
}

export function selectPage(state: RootState) {
	return state.menuSlice.pageData.page;
}

export function selectMenuOpen(state: RootState) {
	return state.menuSlice.menuOpen;
}

export function selectShowHud(state: RootState) {
	return state.menuSlice.showHud;
}

export function selectLoaded(state: RootState) {
	return state.menuSlice.loaded;
}

import { inventorySlice } from "shared/store/player/inventory";
import { balanceSlice } from "shared/store/player/balance";
import { statsSlice } from "shared/store/player/stat";
import { combineProducers } from "@rbxts/reflex";

export const playerSlice = combineProducers({
	inventory: inventorySlice,
	balance: balanceSlice,
	stats: statsSlice,
});

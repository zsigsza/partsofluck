import { MockPlayer } from "shared/mocks/player";
import { IS_EDIT } from "shared/constants/game";
import { Players } from "@rbxts/services";

export const LocalPlayer = IS_EDIT ? MockPlayer() : Players.LocalPlayer;

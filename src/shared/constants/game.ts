import { RunService } from "@rbxts/services";

export const GAME_NAME = "PARTS OF LUCK";

export const IS_EDIT = RunService.IsStudio() && !RunService.IsRunning();
export const IS_SERVER = RunService.IsServer();

export const GRID = 7; // MUST BE AN ODD NUMBER TO HAVE A CENTER PART IN THE MAP
export const MAX_PLAYERS = math.pow(GRID, 2);
export const MAX_DIFFICULTY_TIME = 8 * 60;
export const DIFFICULTIES = 4;
export type Difficulty = "Intense" | "Normal" | "Hard" | "???";
export const INTERMISSION_TIME = 40;
export const EPSILON = 0.01;
export const PART_SIZE = new Vector3(20, 2, 20);
export const PART_GAP = 5;
export const HRP = "HumanoidRootPart";
export const MINIMUM_PLAYERS_REQUIRED = 2;
export const ENABLE_PART_HEALTH = false;
export const CONVEYOR_SPEED = 50;

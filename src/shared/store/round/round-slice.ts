import Object, { deepCopy } from "@rbxts/object-utils";
import { createProducer } from "@rbxts/reflex";

export type RoundPhase = "Intermission" | "Started" | "Pregame";

export interface DisasterNotification {
	cooldown: number;
	message: string;
	name: string;
}

export interface AbilityState {
	// Contains the reasons for disabling.
	disabled: Array<string>;
	isHoldingDown: boolean;
	cooldown: number;
	charge: number;
}

export interface RoundState {
	readonly disasterNotifications: Array<DisasterNotification>;
	readonly abilityState: Record<string, AbilityState>;
	readonly placements: Record<string, StringUserId>;
	readonly partHealth: Record<string, number>;
	readonly stateTimerStartingValue: number;
	readonly playersInMatch: Array<string>;
	readonly playersReady: Array<string>;
	readonly roundPhase: RoundPhase;

	readonly eventCooldown: number;
	readonly totalPlayers: number;
	readonly stateTimer: number;
}

const initialState: RoundState = {
	roundPhase: "Intermission",
	stateTimerStartingValue: 0,
	disasterNotifications: [],
	playersInMatch: [],
	eventCooldown: 5,
	playersReady: [],
	abilityState: {},
	totalPlayers: 0,
	partHealth: {},
	placements: {},
	stateTimer: 0,
};

export const roundSlice = createProducer(initialState, {
	removeDisabledReason: (state, playerName: string, reason: string) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					disabled: currentAbilityState.disabled.filter((r) => r !== reason),
				},
			},
		};
	},

	removeCharge: (state, playerName: string, charge: number) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					charge: math.clamp(currentAbilityState.charge - charge, 0, 10),
				},
			},
		};
	},

	addCharge: (state, playerName: string, charge: number) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					charge: math.clamp(currentAbilityState.charge + charge, 0, 10),
				},
			},
		};
	},

	addDisabledReason: (state, playerName: string, reason: string) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					disabled: [reason, ...currentAbilityState.disabled],
				},
			},
		};
	},

	setAbilityCooldown: (state, playerName: string, cooldown: number) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					cooldown: math.clamp(cooldown, 0, 999),
				},
			},
		};
	},
	setIsHoldingAbility: (state, playerName: string, isHolding: boolean) => {
		const currentAbilityState = state.abilityState[playerName];
		if (currentAbilityState === undefined) return state;

		return {
			...state,
			abilityState: {
				...state.abilityState,
				[playerName]: {
					...currentAbilityState,
					isHoldingDown: isHolding,
				},
			},
		};
	},
	addPlayerToMatch: (state, playerName: string) => ({
		...state,
		abilityState: {
			...state.abilityState,
			[playerName]: {
				isHoldingDown: false,
				disabled: [],
				cooldown: 0,
				charge: 0,
			},
		},
		partHealth: {
			...state.partHealth,
			[playerName]: 100,
		},
		playersInMatch: [...state.playersInMatch, playerName],
	}),
	removeFromMatch: (state, playerName: string) => {
		const newAbilityStates = { ...state.abilityState };
		delete newAbilityStates[playerName];

		return {
			...state,
			playersInMatch: state.playersInMatch.filter((id) => id !== playerName),
			abilityState: newAbilityStates,
		};
	},

	addPlacement: (state, userId: StringUserId) => {
		const placements = deepCopy(state.placements);
		const size = Object.keys(placements).size();

		placements[tostring(state.totalPlayers - size)] = userId;

		return {
			...state,
			placements: placements,
		};
	},
	damagePart: (state, playerName: string, amount: number) => ({
		...state,
		partHealth: {
			...state.partHealth,
			[playerName]: math.clamp(state.partHealth[playerName] - amount, 0, 100),
		},
	}),
	playerUnready: (state, playerName: string) => ({
		...state,
		playersReady: state.playersReady.filter((readyPlayer) => readyPlayer !== playerName),
	}),
	annotatePartAsDestroyed: (state, playerName: string) => ({
		...state,
		partHealth: {
			...state.partHealth,
			[playerName]: -1,
		},
	}),

	playerReady: (state, playerName: string) => ({
		...state,
		playersReady: [...state.playersReady, playerName],
	}),

	tickStopwatch: (state) => ({
		...state,
		stateTimer: math.clamp(state.stateTimer + 1, -1, math.huge),
	}),

	setTimer: (state, time: number) => ({
		...state,
		stateTimerStartingValue: time,
		stateTimer: time,
	}),
	tickTimer: (state) => ({
		...state,
		stateTimer: math.clamp(state.stateTimer - 1, -1, math.huge),
	}),
	clearDisasterNotifications: (state) => {
		return {
			...state,
			disasterNotifications: [],
		};
	},
	setEventCooldown: (state, cooldown: number) => ({
		...state,
		eventCooldown: cooldown,
	}),
	resetPlayersInMatch: (state) => ({
		...state,
		playersInMatch: [],
		abilityState: {},
	}),
	setTotalPlayers: (state, totalPlayers: number) => ({
		...state,
		totalPlayers,
	}),
	changePhase: (state, phase: RoundPhase) => ({
		...state,
		roundPhase: phase,
	}),

	resetPlateHealth: (state) => ({
		...state,
		partHealth: {},
	}),
	resetPlacements: (state) => ({
		...state,
		placements: {},
	}),

	resetReadyUp: (state) => ({
		...state,
		playersReady: [],
	}),
});

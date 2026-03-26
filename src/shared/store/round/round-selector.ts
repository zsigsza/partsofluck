import { DIFFICULTIES, Difficulty } from "shared/constants/game";
import { RoundPhase } from "shared/store/round/round-slice";
import { createSelector } from "@rbxts/reflex";
import { SharedState } from "shared/store";
import Object from "@rbxts/object-utils";

export const selectStateTimer = (state: SharedState) => {
	return state.round.stateTimer;
};

export const selectRoundPhase = (state: SharedState) => {
	return state.round.roundPhase;
};

export const selectReadyPlayers = (state: SharedState) => {
	return state.round.playersReady;
};

export const selectPlayersInMatch = (state: SharedState) => {
	return state.round.playersInMatch;
};

export const selectIsPlayerInGame = (playerName: string) => {
	return (state: SharedState) => state.round.playersInMatch.includes(playerName);
};

export const selectEventCooldown = (state: SharedState) => {
	return state.round.eventCooldown;
};

export const selectPlacements = (state: SharedState) => {
	return state.round.placements;
};

export const selectPodium = (state: SharedState) => {
	const placements = state.round.placements;
	return [placements["1"], placements["2"], placements["3"]];
};

export const selectPartHealth = (state: SharedState) => {
	return state.round.partHealth;
};

export const selectAbilityState = (playerName: string) => {
	return (state: SharedState) => state.round.abilityState[playerName];
};

export const selectAbilityStates = (state: SharedState) => {
	return state.round.abilityState;
};

export const selectAbilityCooldown = (playerName: string) => {
	return (state: SharedState) => {
		const abilityState = state.round.abilityState[playerName];
		if (!abilityState) return 0;

		return abilityState.cooldown;
	};
};
export const selectChargeAmount = (playerName: string) => {
	return (state: SharedState) => {
		const abilityState = state.round.abilityState[playerName];
		if (!abilityState) return 0;

		return abilityState.charge;
	};
};

export const selectIsHoldingAbility = (playerName: string) => {
	return (state: SharedState) => {
		const abilityState = state.round.abilityState[playerName];
		if (!abilityState) return 0;

		return abilityState.isHoldingDown;
	};
};

export const selectDisabledReasons = (playerName: string) => {
	return (state: SharedState) => {
		const abilityState = state.round.abilityState[playerName];
		if (!abilityState) return [];

		return abilityState.disabled;
	};
};

export const selectPlayerPlacement = (userId: StringUserId) => {
	return (state: SharedState) => {
		for (const [place, placementUserId] of Object.entries(state.round.placements)) {
			if (placementUserId !== userId) continue;
			return tonumber(place) ?? -1;
		}
		return -1;
	};
};

export const selectStateTimerStartingValue = (state: SharedState) => {
	return state.round.stateTimerStartingValue;
};

export const selectTotalPlayers = (state: SharedState) => {
	return state.round.totalPlayers;
};

export const selectRoundDifficulty = () =>
	createSelector(selectStateTimer, selectRoundPhase, (time, phase) => {
		return getDifficulty(time, phase);
	});

function getDifficulty(time: number, phase: RoundPhase): Difficulty | undefined {
	if (phase !== "Started") return;

	for (const i of $range(2, DIFFICULTIES * 2, 2)) {
		if (time >= (i - 2) * 60 && time < i * 60) {
			switch (i) {
				case 2:
					return "Normal";
				case 4:
					return "Hard";
				case 6:
					return "Intense";
				case 8:
					return "???";
			}
		}
	}
}

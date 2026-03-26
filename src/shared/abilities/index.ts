import { DiscriminatedAbilityData } from "shared/types/ability";
import { tarotCards } from "shared/abilities/tarot-cards";
import { healBubble } from "shared/abilities/heal-bubble";
import { airJump } from "shared/abilities/air-jump";

const abilities = {
	tarotCards: tarotCards,
	healBubble: healBubble,
	airJump: airJump,
} as const satisfies Record<string, DiscriminatedAbilityData>;

export default abilities;

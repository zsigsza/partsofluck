import { PlayerBalanceType } from "shared/types/player-save";
import { AbilityId } from "shared/types/ability";

type NotificationTypes = "currency" | "ability";

export interface BaseNotificationData {
	type: NotificationTypes;
	_timeSent?: number;
	duration?: number;
}

export interface CurrencyNotification extends BaseNotificationData {
	currency: PlayerBalanceType;
	type: "currency";
	amount: number;
}

export interface AbilityNotification extends BaseNotificationData {
	abilityId: AbilityId;
	type: "ability";
}

export type DiscriminatedNotificationData = CurrencyNotification | AbilityNotification;

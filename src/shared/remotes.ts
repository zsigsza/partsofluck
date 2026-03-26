import {
	DiscriminatedEffectProps,
	ShakeTypes as ShakeType,
	TweenInfoObject,
	ModelTweenInfo,
} from "shared/types/effects";
import { createRemotes, namespace, Client, remote, Server } from "@rbxts/remo";
import { DiscriminatedNotificationData } from "shared/types/notification";
import { DisasterNotification } from "shared/store/round/round-slice";
import { AbilityId } from "shared/types/ability";
import { BroadcastAction } from "@rbxts/reflex";
import { t } from "@rbxts/t";

export const remotes = createRemotes({
	effects: namespace({
		tweenModelCframe: remote<Client, [model: Model, tweenInfoLike: ModelTweenInfo<"cframe">, goal: CFrame]>(),
		tweenModelScale: remote<Client, [model: Model, tweenInfoLike: ModelTweenInfo<"scale">, goal: number]>(),
		tween: remote<Client, [instance: Instance, tweenInfoLike: TweenInfoObject, goal: object]>(),
		shake: remote<Client, [shakeType: ShakeType, intensity?: number]>(),
		spawn: remote<Client, [props: DiscriminatedEffectProps]>(),
	}),
	gui: namespace({
		sendNotification: remote<Client, [data: DiscriminatedNotificationData]>(),
		openLeaderboard: remote<Client>(),
		openShop: remote<Client>(),
	}),
	round: namespace({
		disasterNotification: remote<Client, [notification: DisasterNotification]>(),
		readyUp: remote<Server>(),
		unReady: remote<Server>(),
	}),
	shop: namespace({
		purchaseAbility: remote<Server, [sectionId: number, abilityId: AbilityId]>().returns<boolean>(t.boolean),
	}),
	ability: namespace({
		equip: remote<Server, [abilityId: AbilityId]>(),
		begin: remote<Server>(),
		end: remote<Server>(),
	}),

	store: namespace({
		dispatch: remote<Client, [actions: BroadcastAction[]]>(),
		start: remote<Server>(),
	}),
	//Fires when a player gets past the main menu.
	loaded: remote<Server>(),
});

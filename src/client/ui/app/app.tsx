import {
	selectStateTimerStartingValue,
	selectIsPlayerInGame,
	selectReadyPlayers,
	selectRoundPhase,
	selectStateTimer,
} from "shared/store/round/round-selector";
import { DisasterNotificationContainer } from "client/ui/components/premade/disaster-notification-container";
import { useUpdateEffect, useMountEffect, lerpBinding, mapBinding, lerp } from "@rbxts/pretty-react-hooks";
import { selectPlayerAbilities, selectPlayerBalance } from "shared/store/player/player-selectors";
import { NotificationContainer } from "client/ui/components/premade/notification-container";
import { CurrencyIndicator } from "client/ui/components/premade/currency-indicator";
import { MenuContainer } from "client/ui/components/premade/menu-container";
import { AnimatedShow } from "client/ui/components/utils/animated-show";
import { useCanUseAbility } from "client/ui/hooks/use-can-use-ability";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { RoundMusic } from "client/ui/components/premade/round-music";
import { HealthBar } from "client/ui/components/premade/health-bar";
import { ChargeBar } from "client/ui/components/premade/charge-bar";
import React, { useEffect, useState, useMemo } from "@rbxts/react";
import { LevelBar } from "client/ui/components/premade/level-bar";
import { useAbilityIcon } from "client/ui/hooks/use-ability-icon";
import { MINIMUM_PLAYERS_REQUIRED } from "shared/constants/game";
import { Padding } from "client/ui/components/primitive/padding";
import { selectShowHud } from "client/store/menu/menu-selector";
import { ShakeFrame } from "client/ui/components/utils/shake";
import { IconButton } from "client/ui/components/icon-buttom";
import { TextButton } from "client/ui/components/text-button";
import { LocalPlayer } from "client/constants/local-player";
import Layer from "client/ui/components/primitive/layer";
import { Empty } from "client/ui/components/utils/empty";
import { palette, styles } from "shared/constants/theme";
import Frame from "client/ui/components/primitive/frame";
import { usePlayers } from "client/ui/hooks/use-players";
import Image from "client/ui/components/primitive/image";
import { TopInfo } from "client/ui/components/premade";
import { Show } from "client/ui/components/utils/show";
import { AbilityInfo } from "shared/types/ability";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import { remotes } from "shared/remotes";
import { store } from "client/store";

//TODO: MAKE SPRINTING AND STAMINA

export interface AppProps {
	visible?: boolean;
}

export default function App({ visible = true }: AppProps) {
	const rem = useRem();
	const roundPhase = useSelector(selectRoundPhase);
	const roundState = useSelector(selectStateTimer);
	const roundMaxState = useSelector(selectStateTimerStartingValue);
	const readyPlayers = useSelector(selectReadyPlayers);
	const showHud = useSelector(selectShowHud);
	const isPlayerInGame = useSelector(selectIsPlayerInGame(LocalPlayer.Name));
	const abilityIcon = useAbilityIcon();
	const canUseAbility = useCanUseAbility();

	const players = usePlayers();

	const [roundCountdown, setRoundCountdown] = useState(0);

	const isReady = useMemo(() => {
		return readyPlayers.includes(LocalPlayer.Name);
	}, [readyPlayers]);

	const countdownIntensity = useMemo(() => {
		if (roundPhase !== "Pregame") return 1;
		return 1 - roundState / roundMaxState;
	}, [roundState, roundPhase]);

	useUpdateEffect(() => {
		if (roundPhase !== "Pregame") return;
	}, [roundState, roundPhase]);

	useEffect(() => {
		if (roundPhase !== "Pregame") return;
		setRoundCountdown(roundState);
	}, [roundState, roundPhase]);

	useEffect(() => {
		if (roundPhase === "Started") {
			store.setPage({ page: "none" });
		}
	}, [roundPhase]);

	useMountEffect(() => {
		store.subscribe(selectPlayerBalance(LocalPlayer.Name), (balance, lastBalance) => {
			if (lastBalance === undefined || balance === undefined) return;

			for (const [currency, amount] of pairs(balance)) {
				const lastAmount = lastBalance[currency];
				const difference = amount - lastAmount;

				if (difference <= 0) continue;
				store.sendNotification({
					currency: currency,
					amount: difference,
					type: "currency",
				});
			}
		});

		const getAbilityId = (ability: AbilityInfo) => {
			return ability.id;
		};

		store.observe(selectPlayerAbilities(LocalPlayer.Name), getAbilityId, (newAbility) => {
			store.sendNotification({
				abilityId: newAbility.id,
				type: "ability",
			});
		});
	});

	return (
		<>
			<RoundMusic />
			<Layer visible={visible ? showHud : false} clampUltraWide={true} displayOrder={1}>
				{/* <Show when={IS_EDIT}>
					<frame
						Position={UDim2.fromScale(0.5, 0.5)}
						Size={new UDim2(0, rem(0.25), 1, 0)}
						AnchorPoint={new Vector2(0.5, 0.5)}
					/>
				</Show> */}
				<AnimatedShow when={players.size() < MINIMUM_PLAYERS_REQUIRED}>
					<Frame
						Position={UDim2.fromScale(0.5, 0.8)}
						AutomaticSize={Enum.AutomaticSize.X}
						Size={UDim2.fromOffset(0, rem(2))}
						BackgroundColor3={styles.base}
						BackgroundTransparency={0}
					>
						<Padding paddingX={new UDim(0, rem(0.5))} />
						<uilistlayout HorizontalAlignment={"Center"} VerticalAlignment={"Center"} />
						<TextLabel automaticSize={Enum.AutomaticSize.XY} text={"Not enough players!"} textColor={styles.charge} />
					</Frame>
				</AnimatedShow>
				<AnimatedShow when={!isPlayerInGame}>
					<Empty Position={UDim2.fromScale(0.5, 0.95)} AnchorPoint={new Vector2(0.5, 0.5)} Size={new UDim2()}>
						<uilistlayout Padding={new UDim(0, rem(1))} FillDirection={"Horizontal"} VerticalAlignment={"Center"} />
						<Empty Size={new UDim2()}>
							<uilistlayout FillDirection={"Horizontal"} VerticalAlignment={"Center"} />
							<IconButton
								onClick={() => {
									store.setPage({ page: "ability-inventory" });
								}}
								size={UDim2.fromOffset(rem(2), rem(2))}
								color={palette.colors.blue.base200}
								imageId={images.ability}
							/>
						</Empty>

						<TextButton
							onClick={() => {
								if (isReady) {
									remotes.round.unReady();
								} else {
									remotes.round.readyUp();
								}
							}}
							color={isReady ? styles.danger : styles.primary}
							size={UDim2.fromOffset(rem(12), rem(3))}
							position={UDim2.fromScale(0.5, 0.95)}
							text={isReady ? "UNREADY" : "READY"}
						/>
						<Empty Size={new UDim2()}>
							<uilistlayout FillDirection={"Horizontal"} VerticalAlignment={"Center"} />
							{/* <IconButton
								color={palette.colors.scorching.base300}
								size={UDim2.fromOffset(rem(2), rem(2))}
								imageId={images.titles}
							/> */}
						</Empty>
					</Empty>
				</AnimatedShow>

				<AnimatedShow when={roundPhase === "Pregame"}>
					<ShakeFrame
						rotationIntensity={lerpBinding(countdownIntensity, 0.1, 10)}
						shakeIntensity={lerpBinding(countdownIntensity, 0.1, 8)}
						position={UDim2.fromScale(0.5, 0.5)}
					>
						<TextLabel
							textSize={mapBinding(countdownIntensity, (intensity) => {
								return rem(lerp(2, 8, intensity));
							})}
							text={tostring(roundCountdown)}
							shadow
						/>
					</ShakeFrame>
				</AnimatedShow>

				<Empty
					Position={new UDim2(0, rem(1), 1, rem(-1))}
					AnchorPoint={new Vector2(0, 1)}
					BackgroundTransparency={1}
					AutomaticSize={"XY"}
					Size={new UDim2()}
				>
					<uilistlayout Padding={new UDim(0, rem(0.5))} />
					<CurrencyIndicator currency="bits" />
					<CurrencyIndicator currency="crystals" />
					<Show when={isPlayerInGame}>
						<HealthBar />
					</Show>
					<Show when={!isPlayerInGame}>
						<LevelBar />
					</Show>
				</Empty>

				<AnimatedShow when={roundPhase === "Started"}>
					<DisasterNotificationContainer />
					<Empty Position={new UDim2(0.5, 0, 1, -rem(6))} Size={new UDim2()}>
						<ChargeBar anchorPoint={new Vector2(0.5, 1)} />
						<Image
							Position={new UDim2(-1, -rem(2), -0.65, 0)}
							Size={UDim2.fromOffset(rem(3), rem(3))}
							Image={abilityIcon}
						/>
						<Show when={canUseAbility}>
							<TextLabel position={new UDim2(-1, -rem(0.25), 0, rem(0.25))} textSize={rem(2.5)} text={"R"} shadow />
						</Show>
					</Empty>
				</AnimatedShow>

				<TopInfo position={UDim2.fromScale(0.5, 0.05)} />
			</Layer>
			<Layer visible={visible} displayOrder={2}>
				<MenuContainer />
			</Layer>
			<Layer ignoreGuiInset={false} visible={visible} displayOrder={5} clampUltraWide>
				<NotificationContainer />
			</Layer>
		</>
	);
}

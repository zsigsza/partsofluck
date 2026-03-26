import {
	selectStateTimerStartingValue,
	selectRoundDifficulty,
	selectPlayersInMatch,
	selectTotalPlayers,
	selectStateTimer,
	selectRoundPhase,
} from "shared/store/round/round-selector";
import { useUpdateEffect, BindingOrValue, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { BaseProgress } from "client/ui/components/primitive/base-progress";
import { AnimatedShow } from "client/ui/components/utils/animated-show";
import { MAX_DIFFICULTY_TIME, Difficulty } from "shared/constants/game";
import { rippleConfig, getFont, styles } from "shared/constants/theme";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { useSelectorCreator, useSelector } from "@rbxts/react-reflex";
import React, { useEffect, useState, useMemo } from "@rbxts/react";
import { Padding } from "client/ui/components/primitive/padding";
import { Card } from "client/ui/components/primitive/card";
import { Empty } from "client/ui/components/utils/empty";
import { formatTime } from "shared/utils/formatting";
import { useRem } from "client/ui/hooks/use-rem";

export interface TopInfoProps {
	position?: BindingOrValue<UDim2>;
}

export function TopInfo({ position: infoPosition }: TopInfoProps) {
	const rem = useRem();
	const [textWidth, textWidthMotion] = useMotion(0);
	const [countdownSize, countdownSizeMotion] = useMotion(0);
	const stateTimer = useSelector(selectStateTimer);
	const stateTimerStartingValue = useSelector(selectStateTimerStartingValue);
	const totalPlayers = useSelector(selectTotalPlayers);
	const playersInGame = useSelector(selectPlayersInMatch);
	const roundPhase = useSelector(selectRoundPhase);

	const { size } = useMemo(() => {
		const size = textWidth.map((width) => {
			return new UDim2(0, width + rem(3), 0, rem(2));
		});

		return { size };
	}, [rem]);

	useUpdateEffect(() => {
		countdownSizeMotion.impulse(0.025);
		countdownSizeMotion.spring(0, rippleConfig.spring.stiff);
	}, [stateTimer]);

	return (
		<frame AnchorPoint={new Vector2(0.5, 0.5)} BackgroundTransparency={1} Position={infoPosition}>
			<TextLabel
				size={countdownSize.map((s) => UDim2.fromOffset(0, rem(3 + s)))}
				textSize={countdownSize.map((s) => rem(5 + s))}
				font={getFont(Enum.FontWeight.Regular, true)}
				anchorPoint={new Vector2(0.5, 0)}
				text={formatTime(stateTimer)}
				shadow
			/>
			<AnimatedShow when={roundPhase !== "Started"} fit>
				<BaseProgress
					size={UDim2.fromOffset(rem(16), rem(0.5))}
					maxValue={stateTimerStartingValue}
					backgroundColor={styles.base}
					fillColor={styles.primary}
					direction="Horizontal"
					value={stateTimer}
					shader={false}
				/>
				<Padding allPadding={new UDim(0, 1)} />
			</AnimatedShow>
			<AnimatedShow when={roundPhase === "Started"} fit>
				<DifficultyDisplay />
			</AnimatedShow>

			<AnimatedShow when={roundPhase === "Started"} fit>
				<Card anchorPoint={new Vector2(0, 0)} color={styles.base} size={size}>
					<TextLabel
						onTextBoundChanged={(newSize) => {
							textWidthMotion.spring(newSize.X);
						}}
						text={`${playersInGame.size()} REMAINING OUT OF ${totalPlayers}`}
						size={UDim2.fromScale(1, 1)}
					/>
				</Card>
			</AnimatedShow>

			<uilistlayout HorizontalAlignment={"Center"} Padding={new UDim(0, rem(1))} FillDirection={"Vertical"} />
		</frame>
	);
}

function DifficultyDisplay() {
	const rem = useRem();
	const statusTime = useSelector(selectStateTimer);
	return (
		<Empty Size={UDim2.fromOffset(0, rem(2))} ClipsDescendants>
			<Empty Size={UDim2.fromScale(0, 1)} AutomaticSize={"X"}>
				<DifficultyItem color={styles.difficulties.normal} difficulty="Normal" />
				<DifficultyItem color={styles.difficulties.hard} difficulty="Hard" />
				<DifficultyItem color={styles.difficulties.intense} difficulty="Intense" />
				<DifficultyItem color={styles.difficulties["???"]} difficulty="???" />
				<uilistlayout HorizontalAlignment={"Center"} VerticalAlignment={"Center"} FillDirection={"Horizontal"} />
				<Padding paddingTop={new UDim(0, 1)} paddingX={new UDim(0, 1)} />
			</Empty>
			<imagelabel
				Position={new UDim2(math.clamp(statusTime / MAX_DIFFICULTY_TIME, 0, 1), 0, 0.5, rem(1))}
				Image={"http://www.roblox.com/asset/?id=76580498908447"}
				Size={UDim2.fromOffset(rem(1), rem(1))}
				AnchorPoint={new Vector2(0.5, 0.5)}
				ResampleMode={"Pixelated"}
				BackgroundTransparency={1}
			/>
		</Empty>
	);
}
interface DifficultyItemProps {
	color: BindingOrValue<Color3>;
	difficulty: Difficulty;
}

function DifficultyItem({ difficulty, color }: DifficultyItemProps) {
	const rem = useRem();
	const roundDifficulty = useSelectorCreator(selectRoundDifficulty);
	const stateTime = useSelector(selectStateTimer);
	const [active, setActive] = useState(false);

	const [sizeOffset, sizeOffsetMotion] = useMotion(0);

	useEffect(() => {
		setActive(roundDifficulty === difficulty || (stateTime >= MAX_DIFFICULTY_TIME && difficulty === "???"));
	}, [roundDifficulty]);

	useEffect(() => {
		sizeOffsetMotion.spring(active ? 0.5 : 0, rippleConfig.spring.wobbly);
		sizeOffsetMotion.impulse(0.05);
	}, [active]);

	return (
		<frame
			Size={mapBinding(sizeOffset, (offset) => {
				return UDim2.fromOffset(rem(6 + offset), rem(2 + offset));
			})}
			BackgroundColor3={color}
			BorderSizePixel={1}
		>
			<TextLabel size={UDim2.fromScale(1, 1)} text={difficulty} shadow />
		</frame>
	);
}

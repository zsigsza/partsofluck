import {
	useUnmountEffect,
	composeBindings,
	useMountEffect,
	lerpBinding,
	mapBinding,
	useMotion,
	useCamera,
} from "@rbxts/pretty-react-hooks";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { selectLoaded } from "client/store/menu/menu-selector";
import { rippleConfig, styles } from "shared/constants/theme";
import { UserInputService, Workspace } from "@rbxts/services";
import Image from "client/ui/components/primitive/image";
import Frame from "client/ui/components/primitive/frame";
import Layer from "client/ui/components/primitive/layer";
import { MUSIC_LIST } from "shared/constants/music-list";
import React, { useState, useRef } from "@rbxts/react";
import { Show } from "client/ui/components/utils/show";
import { BackgroundBlur } from "client/ui/components";
import { STANDARD } from "shared/constants/tweens";
import { useSelector } from "@rbxts/react-reflex";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import { setInterval } from "@rbxts/set-timeout";
import { IS_EDIT } from "shared/constants/game";
import { tween } from "shared/utils/object";
import { remotes } from "shared/remotes";
import { Trove } from "@rbxts/trove";
import { store } from "client/store";
import App from "client/ui/app/app";
import Make from "@rbxts/make";

export function MainMenu() {
	const rem = useRem();
	const [groupTransition, groupTransitionMotion] = useMotion(0);
	const [presentsTransition, presentsTransitionsMotion] = useMotion(0);
	const [logoTransition, logoTransitionMotion] = useMotion(0);
	const [backgroundTransparency, backgroundTransparencyMotion] = useMotion(0);
	const [inputTransition, inputTransitionMotion] = useMotion(0);
	const [tileTransparency, tileTransparencyMotion] = useMotion(0.85);
	const [blurSize, setBlurSize] = useState(24);
	const camera = useCamera();
	const music = useRef<Sound>();

	const trove = useRef(new Trove());

	useMountEffect(() => {
		if (!IS_EDIT) {
			music.current = Make("Sound", {
				SoundId: `rbxassetid://${MUSIC_LIST["Move or Die"].id}`,
				Parent: Workspace,
				Looped: true,
			});
			music.current.Play();
		}

		trove.current.addPromise(
			Promise.delay(0.25)
				.andThen(() => {
					groupTransitionMotion.spring(1, rippleConfig.spring.wobbly);
				})
				.andThenCall(Promise.delay, 1)
				.andThen(() => {
					presentsTransitionsMotion.spring(1, rippleConfig.spring.wobbly);
				})
				.andThenCall(Promise.delay, 1.5)
				.andThen(() => {
					groupTransitionMotion.spring(0, rippleConfig.spring.stiff);
					presentsTransitionsMotion.spring(0, rippleConfig.spring.stiff);
				})
				.andThenCall(Promise.delay, 0.25)
				.andThen(() => {
					logoTransitionMotion.spring(1, rippleConfig.spring.wobbly);
					backgroundTransparencyMotion.spring(1, rippleConfig.spring.gentle);
					inputTransitionMotion.spring(1, rippleConfig.spring.molassesV2);
				})
				.andThenCall(Promise.delay, 0.75)
				.andThen(() => {
					const e = UserInputService.InputBegan.Connect((input) => {
						if (input.UserInputType === Enum.UserInputType.MouseMovement) return;
						presentsTransitionsMotion.spring(0, rippleConfig.spring.stiff);
						e.Disconnect();
						logoTransitionMotion.spring(0, rippleConfig.spring.stiff);
						inputTransitionMotion.spring(0, rippleConfig.spring.stiff);
						tileTransparencyMotion.spring(1, rippleConfig.spring.stiff);
						setBlurSize(0);

						if (!IS_EDIT) {
							camera.CameraType = Enum.CameraType.Custom;
							camera.FieldOfView = 30;

							remotes.loaded.fire();

							tween(camera, STANDARD(0.5), {
								FieldOfView: 70,
							});

							const currentSound = music.current as Sound;
							if (currentSound) {
								tween(currentSound, STANDARD(1), {
									Volume: 0,
								});
							}

							Promise.delay(1).andThen(() => {
								currentSound.Destroy();
								store.setLoaded(true);
							});
						}

						trove.current.clean();
					});
				}),
		);
		if (!IS_EDIT) {
			trove.current.addPromise(
				new Promise<void>((resolve, reject, onCancel) => {
					task.wait(2);
					const cinematicFolders = Workspace.WaitForChild("MainMenuCinematic") as Folder;
					camera.FieldOfView = 30;

					let run = true;
					let currentTween: Promise<void>;
					onCancel(() => {
						run = false;
						if (currentTween) currentTween.cancel();
					});

					new Promise<void>((resolve, reject) => {
						const e = setInterval(() => {
							if (camera.CameraType === Enum.CameraType.Scriptable) {
								e();
								resolve();
							}
							camera.CameraType = Enum.CameraType.Scriptable;
						}, 0.05);
					}).await();

					while (run) {
						for (const cinematic of cinematicFolders.GetChildren()) {
							if (!run) break;
							if (!cinematic.IsA("Folder")) continue;
							new Promise<void>((resolve, reject) => {
								const e = setInterval(() => {
									if (cinematic.GetChildren().size() !== 0) {
										e();
										resolve();
									}
								}, 0.05);
							}).await();

							const points = cinematic.GetChildren() as Array<Part>;

							const firstPoint = points[0];
							camera.CFrame = firstPoint.CFrame;

							for (const point of points.filter((_, i) => i !== 0)) {
								if (!run) break;
								currentTween = tween(
									camera,
									{
										easingDirection: Enum.EasingDirection.Out,
										easingStyle: Enum.EasingStyle.Linear,
										time: 3,
									},
									{
										CFrame: point.CFrame,
									},
								);
								currentTween.await();
							}
						}
					}
				}),
			);
		}
	});

	useUnmountEffect(() => {
		trove.current.clean();
	});

	return (
		<Layer>
			<BackgroundBlur blurSize={blurSize} />
			<TextLabel
				text={`${MUSIC_LIST["Move or Die"].composers[0]} - Move or Die`}
				textYAlignment={Enum.TextYAlignment.Bottom}
				textXAlignment={Enum.TextXAlignment.Left}
				position={UDim2.fromScale(0, 1)}
				textSize={12}
				shadow
			/>
			<Frame
				BackgroundTransparency={backgroundTransparency}
				BackgroundColor3={styles.base}
				Size={UDim2.fromScale(1, 1)}
			/>
			<Image
				ImageTransparency={mapBinding(tileTransparency, (p1) => {
					return p1;
				})}
				TileSize={UDim2.fromOffset(rem(4), rem(4))}
				Size={UDim2.fromScale(1, 1)}
				Image={images.utils.tiledBg}
				ImageColor3={styles.primary}
				ScaleType={"Tile"}
			/>
			<Image
				Position={mapBinding(
					lerpBinding(logoTransition, UDim2.fromScale(0.5, 0.5), UDim2.fromScale(0.5, 0.25)),
					(p1) => {
						return p1;
					},
				)}
				Size={mapBinding(lerpBinding(logoTransition, 0, 36), (p1) => {
					return new UDim2(0, math.clamp(rem(p1), 0, 999), 0, math.clamp(rem(p1), 0, 999));
				})}
				AnchorPoint={new Vector2(0.5, 0.5)}
				ResampleMode={"Default"}
				Image={images.logo}
			/>

			<TextLabel
				position={mapBinding(lerpBinding(groupTransition, 20, 0), (p1) => {
					return new UDim2(0.5, 0, 0.4, p1);
				})}
				textTransparency={mapBinding(lerpBinding(groupTransition, 1, 0), (p1) => {
					return p1;
				})}
				text={"ZERO // DAY"}
				textSize={40}
				shadow
			/>
			<TextLabel
				position={mapBinding(lerpBinding(presentsTransition, 20, 0), (p1) => {
					return new UDim2(0.5, 0, 0.5, p1);
				})}
				textTransparency={mapBinding(lerpBinding(presentsTransition, 1, 0), (p1) => {
					return p1;
				})}
				text={"PRESENTS"}
				textSize={99}
				shadow
			/>

			<TextLabel
				position={mapBinding(lerpBinding(inputTransition, 100, 0), (p1) => {
					return new UDim2(0.5, -p1, 0.9, 0);
				})}
				textTransparency={composeBindings(lerpBinding(inputTransition, 1, 0), (p1) => {
					return p1;
				})}
				text={"PRESS ANY BUTTON TO START"}
				textSize={24}
			/>
		</Layer>
	);
}
export function Main() {
	const loaded = useSelector(selectLoaded);

	return (
		<>
			<App visible={IS_EDIT ? true : loaded} />
			<Show when={IS_EDIT ? false : !loaded}>
				<MainMenu />
			</Show>
		</>
	);
}

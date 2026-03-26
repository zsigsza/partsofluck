import { composeBindings, BindingOrValue, lerpBinding, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { DelayRender } from "client/ui/components/utils/delay-render";
import { PropsWithChildren, useEffect } from "@rbxts/react";
import { Show } from "client/ui/components/utils/show";
import { rippleConfig } from "shared/constants/theme";
import { useRem } from "client/ui/hooks/use-rem";
import { IS_EDIT } from "shared/constants/game";
import React from "@rbxts/react";

export interface AnimatedShow extends PropsWithChildren {
	position?: BindingOrValue<UDim2>;
	disableDebug?: boolean;
	zIndex?: number;
	when?: boolean;
	fit?: boolean;
}

export function AnimatedShow({
	position = new UDim2(),
	disableDebug = true,
	when = true,
	children,
	zIndex,
	fit,
}: AnimatedShow) {
	const rem = useRem();
	const [transition, transitionMotion] = useMotion(0);
	const [positionOffset, positionOffsetMotion] = useMotion(0);
	// const [rotation, rotationMotion] = useMotion(2);
	useEffect(() => {
		transitionMotion.spring(when ? 1 : 0, rippleConfig.spring.gentle);
		positionOffsetMotion.spring(when ? 0 : 2, rippleConfig.spring.wobbly);
		// rotationMotion.spring(when ? 0 : 2, rippleConfig.spring.wobbly);
	}, [when]);

	return (
		<>
			{IS_EDIT && !disableDebug ? (
				<Show when={true}>
					<canvasgroup
						AutomaticSize={fit ? Enum.AutomaticSize.XY : undefined}
						Size={!fit ? UDim2.fromScale(1, 1) : undefined}
						BackgroundTransparency={1}
						Position={position}
						BorderSizePixel={0}
						ClipsDescendants
					>
						{children}
					</canvasgroup>
				</Show>
			) : (
				<canvasgroup
					Position={composeBindings(position, positionOffset, (p, po) => {
						return p.add(new UDim2(0.5, 0, 0.5, rem(po)));
					})}
					AutomaticSize={fit ? Enum.AutomaticSize.XY : undefined}
					GroupTransparency={lerpBinding(transition, 1, 0)}
					Size={!fit ? UDim2.fromScale(1, 1) : undefined}
					AnchorPoint={new Vector2(0.5, 0.5)}
					BackgroundTransparency={1}
					Interactable={when}
					BorderSizePixel={0}
					// Rotation={rotation}
					ClipsDescendants
					ZIndex={zIndex}
				>
					<uiscale Scale={mapBinding(transition, (p1) => p1)} />
					<DelayRender shouldRender={when} unmountDelay={1}>
						{children}
					</DelayRender>
				</canvasgroup>
			)}
		</>
	);
}

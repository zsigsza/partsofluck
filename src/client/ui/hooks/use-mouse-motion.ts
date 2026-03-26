import { useEventListener, useViewport, useMouse } from "@rbxts/pretty-react-hooks";
import { useCallback, useBinding, useMemo, Binding, useRef } from "@rbxts/react";
import { rippleConfig } from "shared/constants/theme";
import { createMotion, Motion } from "@rbxts/ripple";
import { RunService } from "@rbxts/services";

function useVector2Motion(initial: Vector2): LuaTuple<[Binding<Vector2>, Motion<{ x: number; y: number }>]> {
	const motion = useMemo(() => createMotion({ x: initial.X, y: initial.Y }, { start: true }), []);

	const [binding, setValue] = useBinding(initial);

	useEventListener(RunService.Heartbeat, (dt) => {
		const stepped = motion.step(dt);
		const newV2 = new Vector2(stepped.x, stepped.y);

		const current = binding.getValue();
		if (current.X !== newV2.X || current.Y !== newV2.Y) {
			setValue(newV2);
		}
	});

	return $tuple(binding, motion);
}

export function useMouseMotion() {
	const viewport = useViewport();

	const [lerpNormBind, lerpNormMotion] = useVector2Motion(Vector2.zero);
	const [velocityBind, velocityMotion] = useVector2Motion(Vector2.zero);

	const lastLerpPosRef = useRef(Vector2.zero);

	const onMouse = useCallback(
		(pos: Vector2) => {
			const size = viewport.getValue();
			const normalized = new Vector2(pos.X / size.X - 0.5, pos.Y / size.Y - 0.5);

			lerpNormMotion.spring({ x: normalized.X, y: normalized.Y }, rippleConfig.spring.wobbly);
		},
		[viewport, lerpNormMotion],
	);

	useMouse(onMouse);

	useEventListener(RunService.Heartbeat, () => {
		const current = lerpNormBind.getValue();
		const last = lastLerpPosRef.current;

		if (current.X === last.X && current.Y === last.Y) return;

		const velocity = current.sub(last);
		velocityMotion.spring({ x: velocity.X, y: velocity.Y }, rippleConfig.spring.wobbly);

		lastLerpPosRef.current = current;
	});

	return {
		lerpNormalizedMouse: lerpNormBind,
		lerpVelocity: velocityBind,
	};
}

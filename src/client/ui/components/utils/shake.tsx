import { useEventListener, getBindingValue, BindingOrValue, mapBinding } from "@rbxts/pretty-react-hooks";
import { PropsWithChildren, useState, useRef } from "@rbxts/react";
import { Empty } from "client/ui/components/utils/empty";
import { RunService } from "@rbxts/services";
import React from "@rbxts/react";

export interface ShakeProps extends PropsWithChildren {
	rotationIntensity?: BindingOrValue<number>;
	shakeIntensity?: BindingOrValue<number>;
	anchorPoint?: BindingOrValue<Vector2>;
	shakeSpeed?: BindingOrValue<number>;
	position?: BindingOrValue<UDim2>;
	size?: BindingOrValue<UDim2>;
}

export function ShakeFrame({
	shakeIntensity = 0.003,
	position = new UDim2(),
	rotationIntensity = 2,
	size = new UDim2(),
	shakeSpeed = 0.05,
	anchorPoint,
	children,
}: ShakeProps) {
	const [positionOffset, setPositionOffset] = useState(new UDim2());
	const [rotationOffset, setRotationOffset] = useState(0);
	const elapsedRef = useRef(0);
	const timerRef = useRef(0);

	const random = useRef(new Random());

	useEventListener(RunService.Heartbeat, () => {
		const currentShakeIntensity = getBindingValue(shakeIntensity) ?? 1;
		const currentRotationIntensity = getBindingValue(rotationIntensity) ?? 2;
		const currentShakeSpeed = getBindingValue(shakeSpeed);

		timerRef.current += tick() - elapsedRef.current;

		if (timerRef.current < currentShakeSpeed) return;
		timerRef.current = 0;
		// print(`shake: ${currentShakeIntensity} | rot: ${currentRotationIntensity}`);
		if (!currentShakeIntensity) return;
		if (!currentRotationIntensity) return;
		setPositionOffset(
			new UDim2(
				0,
				random.current.NextNumber(-currentShakeIntensity * 1000, currentShakeIntensity * 1000) / 1000,
				0,
				random.current.NextNumber(-currentShakeIntensity * 1000, currentShakeIntensity * 1000) / 1000,
			),
		);
		setRotationOffset(random.current.NextNumber(-currentRotationIntensity * 100, currentRotationIntensity * 100) / 100);

		elapsedRef.current = tick();
	});

	return (
		<Empty
			Position={mapBinding(position, (pos) => {
				return pos.add(positionOffset);
			})}
			Rotation={rotationOffset}
			AnchorPoint={anchorPoint}
			Size={size}
		>
			{children}
		</Empty>
	);
}

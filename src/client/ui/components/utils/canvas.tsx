import { useEventListener, useUnmountEffect, BindingOrValue, useMountEffect } from "@rbxts/pretty-react-hooks";
import { FragmentFunction, CanvasHelper, hz } from "client/utils/draw";
import { HttpService, RunService } from "@rbxts/services";
import React, { useState, useRef } from "@rbxts/react";
import { useEffect } from "@rbxts/react";

interface CanvasProps {
	anchorPoint?: BindingOrValue<Vector2>;
	transparency?: BindingOrValue<number>;
	position?: BindingOrValue<UDim2>;
	size?: BindingOrValue<UDim2>;

	fragment: FragmentFunction;
	/**
	 * If the shader canvas is in a CanvasGroup,
	 * then it will only update the shader canvas if a property gets changes inside the canvas group.
	 *
	 * Enabling this property will set canvas's background color (which is transparent) to a random color each render, and fix the rendering issue.
	 */
	renderFix?: boolean;
	renderCap?: number;
	scale?: number;
}

const RENDER_CAP = hz(144);

const instances: Record<string, number> = {};
export function ShaderCanvas({
	renderCap = RENDER_CAP,
	renderFix = false,
	transparency = 0,
	anchorPoint,
	scale = 16,
	fragment,
	position,
	size,
}: CanvasProps) {
	const imageRef = useRef<ImageLabel>();
	const helperRef = useRef<CanvasHelper>();
	const lastWriteTimeRef = useRef(0);
	const lastShaderChanged = useRef(tick());
	const scaleRef = useRef(scale);
	const uuid = useRef<string>();
	const lastRenderedFrame = useRef(tick());

	const [renderFixColor, setRenderFixColor] = useState(new Color3(math.random(), math.random(), math.random()));

	useEffect(() => {
		const img = imageRef.current;
		if (!img) return;

		const initialW = img.AbsoluteSize.X;
		const initialH = img.AbsoluteSize.Y;

		helperRef.current = new CanvasHelper(initialW, initialH, img, scaleRef.current);
	}, [imageRef]);

	useEffect(() => {
		lastShaderChanged.current = tick();
	}, [fragment]);

	useEffect(() => {
		scaleRef.current = scale;
		const helper = helperRef.current;
		if (!helper) return;
		helper.resize(helper.getWidth(), helper.getHeight(), scaleRef.current);
	}, [scale]);

	useEventListener(RunService.Heartbeat, () => {
		const now = tick();
		const helper = helperRef.current;
		const currImg = imageRef.current;

		if (!helper || !currImg) return;

		const currSize = currImg.AbsoluteSize;
		const currWidth = currSize.X;
		const currHeight = currSize.Y;

		if (currWidth !== helper.getWidth() || currHeight !== helper.getHeight()) {
			helper.resize(currWidth, currHeight, scaleRef.current);
		}

		helper.flushBuffer();

		const instanceUUID = uuid.current;
		if (instanceUUID === undefined) return;

		const deltaTime = tick() - lastRenderedFrame.current;
		const cachedTime = instances[instanceUUID] + deltaTime;

		instances[instanceUUID] = cachedTime;

		if (now - lastWriteTimeRef.current >= renderCap) {
			lastWriteTimeRef.current = now;
			helper.runFragmentLoop(fragment, cachedTime);
			if (renderFix) {
				setRenderFixColor(new Color3(math.random(), math.random(), math.random()));
			}
			lastRenderedFrame.current = tick();
		}
	});

	useMountEffect(() => {
		uuid.current = HttpService.GenerateGUID();
		instances[uuid.current] = 0;
	});

	useUnmountEffect(() => {
		const instanceUUID = uuid.current;
		if (instanceUUID === undefined) return;
		delete instances[instanceUUID];
	});

	return (
		<imagelabel
			Position={position ?? new UDim2(0.5, 0, 0.5, 0)}
			Size={size ?? UDim2.fromOffset(512, 512)}
			BackgroundColor3={renderFixColor}
			ImageTransparency={transparency}
			BackgroundTransparency={1}
			AnchorPoint={anchorPoint}
			ResampleMode="Pixelated"
			ref={imageRef}
		/>
	);
}

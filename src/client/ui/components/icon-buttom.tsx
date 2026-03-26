import { BaseButtonProps, BaseButton } from "client/ui/components/primitive/base-button";
import Image from "client/ui/components/primitive/image";
import React from "@rbxts/react";

export interface IconButtonProps extends BaseButtonProps {
	imageId: string;
}

export function IconButton({
	disabled = false,
	onMouseEnter,
	onMouseLeave,
	onMouseDown,
	onMouseUp,
	position,
	imageId,
	enabled,
	onClick,
	onHover,
	onPress,
	zIndex,
	color,
	size,
}: IconButtonProps) {
	return (
		<BaseButton
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			onMouseDown={onMouseDown}
			onMouseUp={onMouseUp}
			position={position}
			disabled={disabled}
			onClick={onClick}
			onHover={onHover}
			enabled={enabled}
			onPress={onPress}
			zIndex={zIndex}
			color={color}
			size={size}
		>
			<Image
				Position={UDim2.fromScale(0.5, 0.5)}
				AnchorPoint={new Vector2(0.5, 0.5)}
				Size={UDim2.fromScale(0.8, 0.8)}
				Image={imageId}
			>
				<uiaspectratioconstraint AspectRatio={1} />
			</Image>
		</BaseButton>
	);
}

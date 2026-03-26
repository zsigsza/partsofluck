import { BaseButtonProps, BaseButton } from "client/ui/components/primitive/base-button";
import { composeBindings, BindingOrValue } from "@rbxts/pretty-react-hooks";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { isValidContrast } from "shared/utils/color-utils";
import { styles } from "shared/constants/theme";
import React from "@rbxts/react";

export interface TextButtonProps extends BaseButtonProps {
	shadow?: BindingOrValue<boolean>;
	text: BindingOrValue<string>;
}

export function TextButton({
	disabled = false,
	shadow = false,
	onMouseEnter,
	onMouseLeave,
	onMouseDown,
	onMouseUp,
	position,
	enabled,
	onClick,
	onHover,
	onPress,
	zIndex,
	color,
	size,
	text,
}: TextButtonProps) {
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
			<TextLabel
				textColor={composeBindings(color ?? new Color3(1, 1, 1), disabled, (p1, p2) => {
					return isValidContrast(p2 ? styles.base : p1) ? new Color3(1, 1, 1) : new Color3(0, 0, 0);
				})}
				size={UDim2.fromScale(1, 1)}
				shadow={shadow}
				text={text}
			/>
		</BaseButton>
	);
}

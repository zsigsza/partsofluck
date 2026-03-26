import { BaseButtonProps, BaseButton } from "client/ui/components/primitive/base-button";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import { Empty } from "client/ui/components/utils/empty";
import Image from "client/ui/components/primitive/image";
import { useRem } from "client/ui/hooks/use-rem";
import { AbilityId } from "shared/types/ability";
import { styles } from "shared/constants/theme";
import abilities from "shared/abilities";
import React from "@rbxts/react";

export interface AbilityButtonProps extends BaseButtonProps {
	abilityImagePosition?: BindingOrValue<UDim2>;
	decoTextPosition?: BindingOrValue<UDim2>;
	abilityId: AbilityId;
}

export function AbilityButton({
	abilityImagePosition,
	color = styles.base,
	decoTextPosition,
	onMouseEnter,
	onMouseLeave,
	onMouseDown,
	onMouseUp,
	abilityId,
	disabled,
	enabled,
	onClick,
	onHover,
	onPress,
	zIndex,
}: AbilityButtonProps) {
	const rem = useRem();
	const ability = abilities[abilityId];
	return (
		<Empty AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
			<Empty AutomaticSize={"None"}>
				<BaseButton
					position={UDim2.fromScale(0.5, 0.5)}
					size={UDim2.fromScale(1, 1)}
					onMouseEnter={onMouseEnter}
					onMouseLeave={onMouseLeave}
					onMouseDown={onMouseDown}
					onMouseUp={onMouseUp}
					disabled={disabled}
					onClick={onClick}
					onHover={onHover}
					enabled={enabled}
					onPress={onPress}
					clipsDescendants
					zIndex={zIndex}
					color={color}
				>
					<Image
						Position={abilityImagePosition ?? UDim2.fromScale(0.5, 0.5)}
						Size={new UDim2(1, -rem(1), 1, -rem(1))}
						AnchorPoint={new Vector2(0.5, 0.5)}
						Image={ability.image}
						ZIndex={2}
					/>

					<TextLabel
						textXAlignment={Enum.TextXAlignment.Center}
						position={decoTextPosition ?? new UDim2()}
						text={ability.name.split(" ").join("\n")}
						size={UDim2.fromScale(1, 1)}
						textSize={rem(2.5)}
						shadow
					/>
				</BaseButton>
			</Empty>
		</Empty>
	);
}

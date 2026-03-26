import { TextLabel } from "client/ui/components/primitive/text-label";
import { Padding } from "client/ui/components/primitive/padding";
import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import { Empty } from "client/ui/components/utils/empty";
import Image from "client/ui/components/primitive/image";
import React, { PropsWithChildren } from "@rbxts/react";
import { useRem } from "client/ui/hooks/use-rem";
import { images } from "shared/constants/images";
import { styles } from "shared/constants/theme";

export interface GuiFrameProps extends PropsWithChildren {
	accent: BindingOrValue<Color3>;
	title: BindingOrValue<string>;
	size?: BindingOrValue<UDim2>;
}
export function GuiFrame({ children, accent, title, size }: GuiFrameProps) {
	const rem = useRem();
	if (!size) {
		size = UDim2.fromOffset(rem(48), rem(24));
	}
	return (
		<frame
			Position={UDim2.fromScale(0.5, 0.5)}
			AnchorPoint={new Vector2(0.5, 0.5)}
			BackgroundColor3={styles.base}
			Size={size}
		>
			<Image
				TileSize={UDim2.fromOffset(rem(4), rem(4))}
				Size={UDim2.fromScale(1, 1)}
				Image={images.utils.tiledBg}
				ImageTransparency={0.95}
				ImageColor3={accent}
				ScaleType={"Tile"}
			/>
			<Empty AutomaticSize={Enum.AutomaticSize.None} Size={UDim2.fromScale(1, 1)}>
				<uilistlayout SortOrder={"LayoutOrder"} />
				<Empty
					Size={new UDim2(1, 0, 0, rem(4))}
					BackgroundTransparency={0}
					BackgroundColor3={accent}
					AutomaticSize={"None"}
					LayoutOrder={0}
				>
					<Padding paddingLeft={new UDim(0, rem(0.5))} />
					<uilistlayout HorizontalFlex={"SpaceBetween"} VerticalAlignment={"Center"} FillDirection={"Horizontal"} />
					<TextLabel
						textXAlignment={Enum.TextXAlignment.Left}
						automaticSize={Enum.AutomaticSize.XY}
						textSize={rem(2)}
						text={title}
						shadow
					/>
					{/* <ShaderCanvas fragment={fireShader(accent, 90, true)} size={new UDim2(0, rem(6), 1, 0)} scale={4} renderFix /> */}
				</Empty>
				{children}
			</Empty>
		</frame>
	);
}

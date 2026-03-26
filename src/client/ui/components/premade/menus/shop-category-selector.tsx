import { useUpdateEffect, lerpBinding, mapBinding, useMotion } from "@rbxts/pretty-react-hooks";
import { TextLabel } from "client/ui/components/primitive/text-label";
import { rippleConfig, styles } from "shared/constants/theme";
import { isValidContrast } from "shared/utils/color-utils";
import { Empty } from "client/ui/components/utils/empty";
import { useStore } from "client/ui/hooks/use-store";
import { Shadow } from "client/ui/components/utils";
import { useRem } from "client/ui/hooks/use-rem";
import { useMouseMotion } from "client/ui/hooks";
import React, { useState } from "@rbxts/react";

export function ShopCategorySelector() {
	const { setPage } = useStore();
	const { lerpNormalizedMouse, lerpVelocity } = useMouseMotion();

	const positionBinding = mapBinding(lerpNormalizedMouse, (p1) => {
		return new UDim2(0.5, p1.X * 25, 0.5, p1.Y * 25);
	});

	const rotationBinding = mapBinding(lerpVelocity, (p1) => {
		return math.clamp(p1.X * 300, -15, 15);
	});

	return (
		<Empty AnchorPoint={new Vector2(0.5, 0.5)} Position={positionBinding} Rotation={rotationBinding} Size={new UDim2()}>
			{/* <Tab image="http://www.roblox.com/asset/?id=12389745702" color={Color3.fromHex("#8cfac8")} title="R$ Store" /> */}
			<Tab
				onClick={() => {
					setPage({ page: "shop-abilities" });
				}}
				image="http://www.roblox.com/asset/?id=16795081061"
				color={Color3.fromHex("#908cfa")}
				title="Abilities"
			/>
			{/* <Tab image="http://www.roblox.com/asset/?id=14225257745" color={Color3.fromHex("#fa8cb2")} title="Skins" /> */}
			<Tab
				onClick={() => {
					setPage({ page: "none" });
				}}
				image="http://www.roblox.com/asset/?id=18270674323"
				color={Color3.fromHex("#fa8c8c")}
				title="Close"
			/>
			<uilistlayout HorizontalAlignment={"Center"} FillDirection={"Horizontal"} VerticalAlignment={"Center"} />
		</Empty>
	);
}

interface TabProps {
	onClick?: () => void;
	title: string;
	color: Color3;
	image: string;
}
function Tab({ onClick, color, image, title }: TabProps) {
	const rem = useRem();
	const [hoverTransition, hoverTransitionMotion] = useMotion(0);
	const [opacity, opacityMotion] = useMotion(0.3);
	const [hovering, setHovering] = useState(false);

	useUpdateEffect(() => {
		hoverTransitionMotion.spring(hovering ? 1 : 0, rippleConfig.spring.stiff);
		opacityMotion.spring(hovering ? 0 : 0.3, rippleConfig.spring.stiff);
	}, [hovering]);

	return (
		<Empty
			Size={mapBinding(hoverTransition, (s) => {
				return UDim2.fromOffset(rem(8 + s * 4), rem(24 + s * 4));
			})}
			AutomaticSize={"None"}
		>
			<Shadow shadowTransparency={lerpBinding(hoverTransition, 1, 0)} shadowBlur={rem(0.25)} shadowColor={color} />
			<canvasgroup
				Event={{
					MouseLeave: () => {
						setHovering(false);
					},
					MouseEnter: () => {
						setHovering(true);
					},
				}}
				BackgroundTransparency={lerpBinding(hoverTransition, 1, 0)}
				Size={UDim2.fromScale(1, 1)}
				GroupTransparency={opacity}
				BackgroundColor3={color}
				BorderSizePixel={1}
			>
				<textbutton
					Event={{
						Activated: () => {
							onClick?.();
						},
					}}
					Size={UDim2.fromScale(1, 1)}
					BackgroundTransparency={1}
					AutoButtonColor={false}
					BorderSizePixel={0}
					Text={""}
				>
					<imagelabel
						Size={mapBinding(hoverTransition, (s) => {
							return UDim2.fromOffset(rem(2 + s), rem(2 + s));
						})}
						BackgroundTransparency={1}
						ResampleMode={"Pixelated"}
						Image={image}
					/>
					<TextLabel
						textColor={hovering ? (isValidContrast(color) ? styles.white : styles.black) : styles.white}
						invertShadow={hovering ? (isValidContrast(color) ? false : true) : false}
						size={new UDim2(0, 0, 0, rem(1.25))}
						textSize={rem(1.5)}
						text={title}
						shadow
					/>
					<uilistlayout HorizontalAlignment={"Center"} VerticalAlignment={"Center"} />
				</textbutton>
			</canvasgroup>
		</Empty>
	);
}

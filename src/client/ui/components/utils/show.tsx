import { BindingOrValue } from "@rbxts/pretty-react-hooks";
import { PropsWithChildren } from "@rbxts/react";
import React from "@rbxts/react";

export interface ShowProps extends PropsWithChildren {
	when?: BindingOrValue<boolean>;
}

export function Show({ children, when }: ShowProps) {
	return <>{when ? children : undefined}</>;
}

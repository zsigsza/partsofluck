import { Element } from "@rbxts/react";

export interface ForProps<T extends defined> {
	fn: (item: T, index: number) => Element;
	items: ReadonlyArray<T>;
}

export function For<T extends defined>({ items, fn }: ForProps<T>) {
	const readonlyItems = items as ReadonlyArray<T>;
	return readonlyItems.map((item, index) => fn(item, index));
}

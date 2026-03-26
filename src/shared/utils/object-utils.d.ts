export declare function setTweenProperties<T extends Instance>(
	instance: Instance,
	props: Partial<ExtractMembers<T, Tweenable>>,
): void;

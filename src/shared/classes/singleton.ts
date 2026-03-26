export class Singleton {
	private static instance: Map<new () => unknown, unknown> = new Map();

	public constructor() {}

	public static getInstance<T>(this: new () => T): T {
		if (!Singleton.instance.has(this)) {
			Singleton.instance.set(this, new this());
		}
		return Singleton.instance.get(this) as T;
	}
}

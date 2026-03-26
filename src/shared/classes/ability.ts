export abstract class Ability {
	public abstract name: string;
	public abstract iconId: number;
	public abstract description: string;

	public abstract chargeRequired: number;
	public abstract cooldown: number;

	public abstract isHoldable: boolean;

	public abstract cleanUp(): void;

	public use(): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			resolve();
		});
	}
	public holdBegin(): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			resolve();
		});
	}
	public holdEnd(): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			resolve();
		});
	}
}

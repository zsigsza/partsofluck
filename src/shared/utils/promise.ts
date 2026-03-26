/**
 * Similar to Promise.all, but cancels the child promises when the main promise gets canceled
 * @note does not return promise values.
 */
export function promiseAllCancelPropagated<T extends Promise<void>[]>(values: [...T]): Promise<void> {
	return new Promise<void>((resolve, reject, onCancel) => {
		let remaining = values.size();

		const tryResolve = () => {
			if (remaining === 0) {
				resolve();
			}
		};

		values.forEach((promise) => {
			promise
				.then(() => {
					remaining -= 1;
					tryResolve();
				})
				.catch(reject);
		});

		onCancel(() => {
			values.forEach((promise) => promise.cancel());
			resolve();
		});
	});
}

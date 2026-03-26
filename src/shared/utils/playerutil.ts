import { Players } from "@rbxts/services";

//TODO: Make a cache for this thing
export function userIdToPlayer(userId: number) {
	for (const player of Players.GetPlayers()) {
		if (player.UserId !== userId) continue;
		return player;
	}
}

export function getHumanoid(
	playerOrModel: Player | Model,
): LuaTuple<[humanoid: undefined | Humanoid, character: undefined | Model]> {
	let character: undefined | Model;
	if (playerOrModel.IsA("Model")) {
		character = playerOrModel;
	} else {
		character = playerOrModel.Character;
	}

	if (!character) return $tuple(undefined, undefined);

	const humanoid = character.FindFirstChildOfClass("Humanoid");
	if (!humanoid) return $tuple(undefined, undefined);

	return $tuple(humanoid, character);
}

export function playerNameToPlayer(playerName: string) {
	return Players.GetPlayers().find((player) => player.Name === playerName);
}

const _getPlayerDescription = (userId: number) => {
	return new Promise<HumanoidDescription>((resolve, reject) => {
		try {
			const description = Players.GetHumanoidDescriptionFromUserId(userId);
			resolve(description);
		} catch (err) {
			reject(err);
		}
	});
};

const _getPlayerModel = (userId: number) => {
	return _getPlayerDescription(userId).then((description) => {
		return new Promise<Model>((resolve, reject) => {
			try {
				const model = Players.CreateHumanoidModelFromDescription(description, Enum.HumanoidRigType.R6);
				resolve(model);
			} catch (err) {
				reject(err);
			}
		});
	});
};

const modelCache: Record<
	number,
	{
		lastUsed: number;
		model: Model;
	}
> = {};

export function getPlayerModel(userId: number, onlyCache: boolean = false): Promise<undefined | Model> {
	cleanupOldCache(userId);

	const cachedModel = modelCache[userId];

	if (cachedModel !== undefined) {
		if (onlyCache) {
			return Promise.resolve(undefined) as Promise<undefined | Model>;
		}

		return Promise.resolve(cachedModel.model.Clone()) as Promise<undefined | Model>;
	}

	if (onlyCache) {
		return Promise.resolve(undefined) as Promise<undefined | Model>;
	}

	return _getPlayerModel(userId)
		.then((model) => {
			if (model.PrimaryPart) {
				model.PrimaryPart.Anchored = true;
			}

			modelCache[userId] = {
				model: model.Clone(),
				lastUsed: os.clock(),
			};

			return model;
		})
		.catch((err) => {
			warn(`Failed to get player model for userId ${userId}:`, err);
			return undefined;
		});
}

export function precachePlayerAvatar(player: Player) {
	getPlayerModel(player.UserId, false).then((model) => {
		if (model) {
			model.Destroy();
		}
	});
}
export function deletePlayerAvatarCache(player: Player) {
	const cached = modelCache[player.UserId];
	if (cached !== undefined) {
		if (cached.model && cached.model.Parent !== undefined) {
			cached.model.Destroy();
		}
		delete modelCache[player.UserId];
	}
}

export function cleanupOldCache(excludeUserId?: number) {
	for (const [cachedUserId, info] of pairs(modelCache)) {
		if (excludeUserId !== undefined && cachedUserId === excludeUserId) continue;

		if (os.clock() - info.lastUsed >= 600) {
			if (info.model && info.model.Parent !== undefined) {
				info.model.Destroy();
			}
			delete modelCache[cachedUserId];
		}
	}
}

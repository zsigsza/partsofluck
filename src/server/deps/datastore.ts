import { DataStoreService, RunService } from "@rbxts/services";
import DataStoreServiceMock from "@rbxts/lapis-mockdatastore";
import { AddMarker } from "shared/types/add-marker";
import { Modding } from "@flamework/core";

export function registerDatabase() {
	Modding.registerDependency<InjectDatastore>(() =>
		RunService.IsStudio() ? new DataStoreServiceMock() : DataStoreService,
	);
}

export type InjectDatastore = AddMarker<DataStoreService>;

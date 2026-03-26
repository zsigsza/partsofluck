import { registerDatabase } from "server/deps/datastore";
import { Flamework } from "@flamework/core";

registerDatabase();

Flamework.addPaths("src/server/components");
Flamework.addPaths("src/server/hooks");
Flamework.addPaths("src/server/services");
Flamework.addPaths("src/shared/components");

Flamework.ignite();

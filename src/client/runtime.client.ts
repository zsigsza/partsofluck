import { Flamework } from "@flamework/core";
import { store } from "client/store";
store.flush();

Flamework.addPaths("src/client/components");
Flamework.addPaths("src/client/hooks");
Flamework.addPaths("src/client/controllers");
Flamework.addPaths("src/shared/components");

Flamework.ignite();

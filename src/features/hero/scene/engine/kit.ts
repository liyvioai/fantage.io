import { createBuilders } from "./builders";
import type { Materials } from "./materials";
import { createPeople } from "./people";
import { createPlants } from "./plants";
import { createVehicles } from "./vehicles";

/** Everything the island and its shops are built with. */
export function createKit(mats: Materials) {
  const builders = createBuilders(mats);
  return {
    ...builders,
    ...createPeople(builders),
    ...createPlants(builders),
    ...createVehicles(builders),
  };
}

export type Kit = ReturnType<typeof createKit>;

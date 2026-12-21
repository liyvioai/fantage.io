import { Plane, Raycaster, Vector2, Vector3 } from "three";
import type { Frame } from "../protocol";
import { CITY } from "./city/layout";
import type { View } from "./view";
import type { World } from "./world";

/** Finds the places on the stage that the page's labels point at. */
export function createAnchors(view: View, world: World) {
  const { machines, vault, islandPosition: island } = world;
  /** The market label stays over one spot in the city. */
  const market = new Vector3();
  let marketFound = false;

  const findMarket = () => {
    const raycaster = new Raycaster();
    raycaster.setFromCamera(new Vector2(0.06, 0.765), view.camera);
    const ground = new Plane(new Vector3(0, 1, 0), -CITY.y);
    marketFound = raycaster.ray.intersectPlane(ground, market) !== null;
  };

  const onIsland = (x: number, y: number, z: number) =>
    view.toStage(x + island.x, y + island.y, z + island.z);

  /** The machine at work, or the debt that grows without Fantage. */
  const active = (power: number) => {
    const machine = machines[world.activeMachine()];
    if (power > 0.05 && machine) {
      const { x, y, z } = machine.position;
      return onIsland(x, y + machine.top * 0.6, z + 0.3);
    }
    const [x, y, z] = vault.stackPoint(0.5);
    return onIsland(x, y, z + 0.16);
  };

  return {
    /** After a resize the camera is different. */
    invalidate() {
      marketFound = false;
    },

    read(time: number): Frame {
      if (!marketFound) findMarket();
      const power = world.power();
      const [stackX, stackTop, stackZ] = vault.stackPoint(1);
      return {
        time,
        machines: machines.map(({ position: { x, y, z }, top }) =>
          onIsland(x, y + top + 0.14, z),
        ),
        lever: onIsland(3.74, -1.95, 3.25),
        vault: onIsland(-3.3, -3, 3.03),
        city: view.toStage(market.x, CITY.y, market.z),
        now: onIsland(stackX, stackTop + 0.1, stackZ),
        shop: onIsland(-1.35, 1.35, -0.1),
        machineRoom: onIsland(-3.25, -1.6, 2.3),
        active: active(power),
        power,
        level: world.level(),
      };
    },
  };
}

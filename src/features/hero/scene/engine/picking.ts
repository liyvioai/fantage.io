import { Raycaster, Vector2, Vector3 } from "three";
import type { Target } from "../protocol";
import { LEVER_BOX } from "./lever";
import { SHOP } from "./shops";
import type { View } from "./view";
import type { World } from "./world";

/** Finds what is under the pointer, by boxes: cheap enough for every move. */
export function createPicker(view: View, world: World) {
  const raycaster = new Raycaster();
  const { ray } = raycaster;
  const pointer = new Vector2();
  const hit = new Vector3();

  return (x: number, y: number): Target | null => {
    raycaster.setFromCamera(pointer.set(x, y), view.camera);
    ray.origin.sub(world.islandPosition);
    if (ray.intersectBox(LEVER_BOX, hit)) return "lever";
    ray.origin.sub(SHOP);
    const { solids } = world.shop();
    return solids.some((box) => ray.intersectsBox(box)) ? "shop" : null;
  };
}

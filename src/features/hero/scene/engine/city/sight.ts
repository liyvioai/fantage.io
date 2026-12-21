import {
  Box3,
  type PerspectiveCamera,
  Ray,
  type Vector2,
  Vector3,
} from "three";
import { SHOP } from "../shops";
import { CITY } from "./layout";

/** The island as a block, from its street down to the rock. */
const ISLAND = new Box3(new Vector3(-4, -5.5, -3), new Vector3(4, 0.35, 3));

/**
 * Tells whether a spot in the city can be seen: not behind the island or the
 * building on it, and not under the copy.
 */
export function createSight(
  camera: PerspectiveCamera,
  island: Vector3,
  solids: () => readonly Box3[],
  fadeX: Vector2,
) {
  const spot = new Vector3();
  const origin = new Vector3();
  const ray = new Ray();
  const hit = new Vector3();

  return (x: number, z: number) => {
    spot.set(x, CITY.y, z);
    origin.copy(camera.position).sub(island);
    ray.origin.copy(origin);
    ray.direction.copy(spot).sub(camera.position).normalize();
    if (ray.intersectBox(ISLAND, hit)) return false;
    ray.origin.sub(SHOP);
    if (solids().some((box) => ray.intersectsBox(box))) return false;
    spot.project(camera);
    return (
      spot.x > Math.max(-0.95, fadeX.y + 0.02) &&
      spot.x < 0.98 &&
      spot.y > -0.72 &&
      spot.y < 0.84
    );
  };
}

export type Sight = ReturnType<typeof createSight>;

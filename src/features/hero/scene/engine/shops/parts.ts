import { Mesh, type Object3D, PlaneGeometry, Vector3 } from "three";
import type { Kit } from "../kit";
import type { Vec2, Vec3 } from "../math";
import type { Puff } from "../smoke";

/** The kit, plus the parts that every shop has. */
export function createShopKit(kit: Kit, puff: Puff) {
  const { cylinder, rounded, sphere, mats } = kit;

  const antenna = (parent: Object3D, [x, y, z]: Vec3) => {
    const metal = mats.graphiteLight;
    cylinder(parent, metal, [0.014, 0.014, 0.5], [x, y + 0.25, z], 8);
    cylinder(parent, metal, [0.05, 0.06, 0.04], [x, y + 0.02, z], 12);
    const tip = new Vector3(x, y + 0.53, z);
    const bulb = sphere(parent, mats.antenna, 0.05, [x, y + 0.53, z], 14, 10);
    bulb.castShadow = false;
    return tip;
  };

  const cornerRun = (
    parent: Object3D,
    x: number,
    z: number,
    height: number,
  ) => {
    cylinder(parent, mats.conduit, [0.02, 0.02, height], [x, height / 2, z], 8);
    return {
      top: new Vector3(x, height, z),
      bottom: new Vector3(x, 0.02, z),
    };
  };

  const plinth = (
    parent: Object3D,
    width: number,
    depth: number,
    material = mats.stoneDark,
  ) =>
    rounded(
      parent,
      material,
      [width + 0.3, 0.1, depth + 0.3],
      [0, 0.05, 0],
      0.025,
    );

  const glassPane = (parent: Object3D, size: Vec2, position: Vec3) => {
    const pane = new Mesh(new PlaneGeometry(...size), mats.glass);
    pane.position.set(...position);
    parent.add(pane);
  };

  return { ...kit, puff, antenna, cornerRun, plinth, glassPane };
}

export type ShopKit = ReturnType<typeof createShopKit>;

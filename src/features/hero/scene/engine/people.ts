import {
  CapsuleGeometry,
  Group,
  Mesh,
  type Object3D,
  SphereGeometry,
} from "three";
import type { Builders } from "./builders";
import { standard } from "./materials";
import { pick, type Vec3 } from "./math";

type Options = {
  pants?: string;
  sleeve?: string;
  hair?: string;
  hat?: "chef" | "hard" | "helmet";
  seated?: boolean;
  /** Which way they face, in radians. */
  ry?: number;
};

/** Legs and arms hang from groups, so they swing from the hip and shoulder. */
export type Person = {
  group: Group;
  legs: readonly [Group, Group];
  arms: readonly [Group, Group];
};

/** Poses a walking person at `phase` of their stride. */
export function stride({ legs, arms }: Person, phase: number, reach: number) {
  const swing = Math.sin(phase) * reach;
  legs[0].rotation.x = swing;
  legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing * 0.8;
  arms[1].rotation.x = swing * 0.8;
}

export function createPeople({ cylinder, sphere, matte, mats }: Builders) {
  const skins = ["#C99A74", "#8D5F44", "#E0B99A", "#6B4532", "#B98563"].map(
    (color) => standard(color, 0.7),
  );
  const torsoShape = new CapsuleGeometry(0.052, 0.1, 4, 10);
  const legShape = new CapsuleGeometry(0.024, 0.1, 3, 8);
  const armShape = new CapsuleGeometry(0.017, 0.09, 3, 6);
  const headShape = new SphereGeometry(0.045, 14, 10);
  const hairShape = new SphereGeometry(
    0.048,
    14,
    8,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.55,
  );
  let count = 0;

  const person = (
    parent: Object3D,
    position: Vec3,
    top: string,
    {
      pants = "#2B2F36",
      sleeve = top,
      hair = "#2A211B",
      hat,
      seated,
      ry = 0,
    }: Options = {},
  ): Person => {
    const group = new Group();
    group.position.set(...position);
    group.rotation.y = ry;
    parent.add(group);

    const part = (
      shape: CapsuleGeometry | SphereGeometry,
      color: Mesh["material"],
      y: number,
      to: Object3D = group,
    ) => {
      const mesh = new Mesh(shape, color);
      mesh.position.y = y;
      mesh.castShadow = true;
      to.add(mesh);
      return mesh;
    };
    const joint = (x: number, y: number) => {
      const pivot = new Group();
      pivot.position.set(x, y, 0);
      group.add(pivot);
      return pivot;
    };

    const hip = seated ? 0.12 : 0.14;
    const leg = (side: number) => {
      const pivot = joint(side * 0.027, hip);
      if (seated) pivot.rotation.x = -1.45;
      part(legShape, matte(pants), -0.074, pivot);
      return pivot;
    };
    const arm = (side: number) => {
      const pivot = joint(side * 0.066, hip + 0.16);
      part(armShape, matte(sleeve), -0.06, pivot);
      return pivot;
    };
    const legs = [leg(-1), leg(1)] as const;
    const arms = [arm(-1), arm(1)] as const;
    part(torsoShape, matte(top), hip + 0.085);
    part(headShape, pick(skins, count++), hip + 0.235);

    if (hat === "chef") {
      cylinder(group, mats.white, [0.04, 0.034, 0.07], [0, hip + 0.3, 0], 14);
      sphere(group, mats.white, 0.05, [0, hip + 0.345, 0], 12, 8);
    } else if (hat) {
      const color = hat === "hard" ? "#F2C230" : "#E8E4DA";
      const helmet = sphere(
        group,
        matte(color, 0.45),
        0.052,
        [0, hip + 0.25, 0],
        12,
        8,
      );
      helmet.scale.y = 0.75;
    } else {
      const mesh = part(hairShape, matte(hair, 0.9), hip + 0.238);
      mesh.castShadow = false;
      mesh.rotation.x = -0.25;
    }
    return { group, legs, arms };
  };

  return { person };
}

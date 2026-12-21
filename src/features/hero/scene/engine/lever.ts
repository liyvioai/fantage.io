import { Box3, Group, type Object3D, Vector3 } from "three";
import type { Kit } from "./kit";
import { AMBER, EMERALD } from "./materials";
import { outBack } from "./math";

const UP = 0.55;
const DOWN = 2.59;

/** Where a click throws the lever, in the island's space. */
export const LEVER_BOX = new Box3(
  new Vector3(3.45, -1.85, 2.9),
  new Vector3(4.03, -0.92, 3.55),
);

/** The Fantage switch on the side of the machine room. */
export function createLever(
  { rounded, sphere, glow, mats }: Kit,
  island: Object3D,
  startsOn: boolean,
) {
  const { graphite, porcelain, knob } = mats;
  rounded(island, graphite, [0.34, 0.52, 0.1], [3.74, -1.42, 3.05], 0.04);
  rounded(island, porcelain, [0.24, 0.05, 0.015], [3.74, -1.62, 3.105], 0.01);
  const lever = new Group();
  lever.position.set(3.74, -1.38, 3.12);
  island.add(lever);
  rounded(lever, porcelain, [0.06, 0.34, 0.06], [0, 0.17, 0], 0.025);
  const ball = sphere(lever, knob, 0.065, [0, 0.36, 0], 16, 12);
  const halo = glow("#F5A524", 0.55, 0.6);
  ball.add(halo);

  let angle = startsOn ? UP : DOWN;
  let from = angle;

  return {
    group: lever,
    /** Starts a throw from wherever the lever is now. */
    grab() {
      from = angle;
    },
    update(time: number, on: boolean, since: number, still: boolean) {
      const target = on ? UP : DOWN;
      angle = still ? target : from + (target - from) * outBack(since / 0.38);
      lever.rotation.x = angle;
      const color = on ? EMERALD : AMBER;
      knob.emissive.copy(color);
      halo.material.color.copy(color);
      halo.material.opacity = on
        ? 0.45
        : 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(time * 4));
    },
  };
}

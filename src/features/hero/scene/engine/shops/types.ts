import type { Group, Object3D, Vector3 } from "three";
import type { Vec3 } from "../math";

/** How a customer leaves the shop after a sale. */
export type Exit = "bags" | "walk" | "jog";

export type Chimney = { position: Vec3; every: number };

/** All positions are in the shop's own space. */
export type Shop = {
  group: Group;
  /** The tip of the antenna, where messages arrive. */
  antenna: Vector3;
  /** The conduit that takes a message down the corner of the building. */
  run: { top: Vector3; bottom: Vector3 };
  door: Vector3;
  /** The light that falls out of the shop window. */
  light: string;
  lightStrength: number;
  chimneys: readonly Chimney[];
  exit: Exit | null;
  /** Parts that move in one piece, and people whose arms or legs swing. */
  rigid: readonly Object3D[];
  posed: readonly Object3D[];
  onSale(time: number): void;
  reset(): void;
  animate(time: number, still: boolean): void;
};

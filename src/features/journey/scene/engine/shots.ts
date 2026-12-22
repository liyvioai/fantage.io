import type { Subject } from "../../rooms";
import { lerp, smooth, type Vec3 } from "./math";

/** Where the camera stands at one stop of the journey. */
export type Shot = {
  /** What it looks at. */
  at: Vec3;
  distance: number;
  /** Around the island and above it, in radians. */
  turn: number;
  tilt: number;
  /** Degrees from the top of the picture to the bottom. */
  lens: number;
  /** Moves the picture right and down, as a share of the stage. */
  shift: readonly [number, number];
  /** On upright screens the camera makes this fit next to the words. */
  subject: Subject;
  /** On upright screens: darkens the bottom, where the words are. */
  floor: number;
  /** How high the cloud deck is, and how far it opens in front. */
  deck: number;
  part: number;
  /** Darkens the left side and the bottom, where the words are. */
  shade: readonly [left: number, bottom: number];
  /** The bottom of the picture turns into the bright page below it. */
  mist: number;
};

/** One for each stop in stops.ts. */
export const SHOTS: readonly Shot[] = [
  // Dusk: the shop above the clouds.
  {
    at: [0, 1.1, 0],
    distance: 19.5,
    turn: 0.42,
    tilt: 0.085,
    lens: 34,
    shift: [0, 0.35],
    subject: { width: 9.4, up: 2.4, down: 1.7 },
    floor: 0,
    deck: 1.75,
    part: 0,
    shade: [0, 0],
    mist: 0,
  },
  // Closing time: down at the shop door.
  {
    at: [-0.1, 1.3, -0.6],
    distance: 12.5,
    turn: 0.72,
    tilt: 0.12,
    lens: 32,
    shift: [0.2, 0.08],
    subject: { width: 6.6, up: 2, down: 2.4 },
    floor: 0,
    deck: 1.4,
    part: 0,
    shade: [0.35, 0],
    mist: 0,
  },
  // Missed: customers fall past the roof.
  {
    at: [0, 1.7, -0.4],
    distance: 13.5,
    turn: 0.16,
    tilt: 0.06,
    lens: 32,
    shift: [0.2, 0.12],
    subject: { width: 7, up: 2.1, down: 2 },
    floor: 0,
    deck: 1.3,
    part: 0,
    shade: [0.35, 0],
    mist: 0,
  },
  // Under the street: the room nobody sees.
  {
    at: [0, -1.7, 1],
    distance: 19.2,
    turn: 0.32,
    tilt: 0.05,
    lens: 28,
    shift: [0.235, 0.01],
    subject: { width: 8.6, up: 4.7, down: 4 },
    floor: 0,
    deck: 1.2,
    part: 1,
    shade: [0.3, 0],
    mist: 0,
  },
  {
    at: [-1.75, -1.95, 1.6],
    distance: 8.8,
    turn: 0.24,
    tilt: 0.09,
    lens: 28,
    shift: [0, -0.13],
    subject: { width: 3.6, up: 1.5, down: 1.2 },
    floor: 1,
    deck: 1.2,
    part: 1.4,
    shade: [0, 1],
    mist: 0,
  },
  {
    at: [0, -1.95, 1.6],
    distance: 8.6,
    turn: 0,
    tilt: 0.09,
    lens: 28,
    shift: [0, -0.13],
    subject: { width: 3.6, up: 1.5, down: 1.2 },
    floor: 1,
    deck: 1.2,
    part: 1.4,
    shade: [0, 1],
    mist: 0,
  },
  {
    at: [1.75, -1.95, 1.6],
    distance: 8.8,
    turn: -0.24,
    tilt: 0.09,
    lens: 28,
    shift: [0, -0.13],
    subject: { width: 3.6, up: 1.5, down: 1.2 },
    floor: 1,
    deck: 1.2,
    part: 1.4,
    shade: [0, 1],
    mist: 0,
  },
  // The vault.
  {
    at: [0, -3.5, 2],
    distance: 13,
    turn: 0.3,
    tilt: 0.05,
    lens: 28,
    shift: [0.32, 0],
    subject: { width: 7, up: 3.2, down: 1.9 },
    floor: 0.9,
    deck: 1.6,
    part: 1.2,
    shade: [0.4, 0],
    mist: 0,
  },
  // Morning: high above the clouds, everything in the sun.
  {
    at: [0, -0.95, 0],
    distance: 23.5,
    turn: 0.36,
    tilt: 0.12,
    lens: 28,
    shift: [0.2, 0.02],
    subject: { width: 11.4, up: 5.6, down: 5.2 },
    floor: 0,
    deck: -4.2,
    part: 0.4,
    shade: [0, 0],
    mist: 0,
  },
  // Into the bright day.
  {
    at: [0, 1.5, 0],
    distance: 24,
    turn: 0.4,
    tilt: 0.12,
    lens: 30,
    shift: [0, 0],
    subject: { width: 10, up: 2.4, down: 2 },
    floor: 0,
    deck: 1.9,
    part: 0,
    shade: [0, 0],
    mist: 0.8,
  },
];

const mix = (from: readonly number[], to: readonly number[], k: number) =>
  from.map((value, i) => lerp(value, to[i] ?? value, k));

/** Where a position is between two stops. It rests a little at each one. */
export function between(position: number) {
  const index = Math.max(0, Math.min(SHOTS.length - 2, Math.floor(position)));
  const along = Math.max(0, Math.min(1, position - index));
  return { index, k: lerp(along, smooth(along), 0.85) };
}

export function shotAt(position: number): Shot {
  const { index, k } = between(position);
  const from = SHOTS[index];
  const to = SHOTS[index + 1];
  if (!from || !to) throw new Error("The journey needs two shots");
  const number = (
    name:
      | "distance"
      | "turn"
      | "tilt"
      | "lens"
      | "deck"
      | "part"
      | "mist"
      | "floor",
  ) => lerp(from[name], to[name], k);
  return {
    at: mix(from.at, to.at, k) as unknown as Vec3,
    shift: mix(from.shift, to.shift, k) as [number, number],
    subject: from.subject,
    floor: number("floor"),
    distance: number("distance"),
    turn: number("turn"),
    tilt: number("tilt"),
    lens: number("lens"),
    deck: number("deck"),
    part: number("part"),
    shade: mix(from.shade, to.shade, k) as [number, number],
    mist: number("mist"),
  };
}

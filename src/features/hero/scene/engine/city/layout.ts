import { clamp } from "../math";

/** The height of the city, far below the island, and its edges. */
export const CITY = { y: -15, left: -104, right: 26, back: -210, front: 10 };

export type Random = () => number;

/** The city must look the same on every visit, so it has its own randomness. */
export function createRandom(seed = 1234567): Random {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export const riverX = (z: number) =>
  -24 + 9 * Math.sin(z * 0.028 + 0.6) + 3 * Math.sin(z * 0.071);

export const inRiver = (x: number, z: number, margin: number) =>
  Math.abs(x - riverX(z)) < 2.3 + margin;

type Lane = { at: number; avenue: boolean };

/** Uneven blocks. Every fifth street is an avenue. */
function lanes(from: number, to: number, random: Random) {
  const list: Lane[] = [];
  for (let at = from; at < to; at += 1.75 + random() * 0.8) {
    list.push({ at, avenue: list.length % 5 === 0 });
  }
  return list;
}

export const createGrid = (random: Random) => ({
  columns: lanes(CITY.left, CITY.right, random),
  rows: lanes(CITY.back, CITY.front, random),
});

export type Grid = ReturnType<typeof createGrid>;

/** The position of the lane closest to `value`. */
export const nearestLane = (list: readonly Lane[], value: number) =>
  list.reduce(
    (best, { at }) =>
      Math.abs(at - value) < Math.abs(best - value) ? at : best,
    list[0]?.at ?? value,
  );

/** Neighbouring pairs: [a, b], [b, c], [c, d]. */
function* pairs(list: readonly Lane[]) {
  let previous: Lane | undefined;
  for (const lane of list) {
    if (previous) yield [previous, lane] as const;
    previous = lane;
  }
}

type StreetOptions = {
  brightness: number;
  /** Crosses the river. */
  bridge: boolean;
  /** The share of short pieces to leave dark. */
  gaps: number;
};

/** Every street as short line pieces, ready for the GPU. */
export function createStreets({ columns, rows }: Grid, random: Random) {
  const position: number[] = [];
  const brightness: number[] = [];
  const distance: number[] = [];

  const street = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    { brightness: light, bridge, gaps }: StreetOptions,
  ) => {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.max(1, Math.ceil(length / 2));
    for (let i = 0; i < count; i++) {
      const [a, b] = [i / count, (i + 1) / count];
      const [xa, za] = [x0 + (x1 - x0) * a, z0 + (z1 - z0) * a];
      const [xb, zb] = [x0 + (x1 - x0) * b, z0 + (z1 - z0) * b];
      if (!bridge && inRiver((xa + xb) / 2, (za + zb) / 2, 0)) continue;
      if (gaps > 0 && random() < gaps) continue;
      position.push(xa, CITY.y, za, xb, CITY.y, zb);
      brightness.push(light, light);
      distance.push(a * length, b * length);
    }
  };

  const look = (avenue: boolean, bridge: boolean): StreetOptions => ({
    brightness: avenue ? 0.42 + random() * 0.14 : 0.1 + random() * 0.12,
    bridge,
    gaps: avenue ? 0 : 0.3,
  });
  const isMissing = (avenue: boolean) => !avenue && random() < 0.12;

  for (const { at, avenue } of columns) {
    for (const [from, to] of pairs(rows)) {
      if (isMissing(avenue)) continue;
      street(at, from.at, at, to.at, look(avenue, false));
    }
  }
  for (const { at, avenue } of rows) {
    for (const [from, to] of pairs(columns)) {
      if (isMissing(avenue)) continue;
      street(from.at, at, to.at, at, look(avenue, avenue));
    }
  }
  // One diagonal boulevard, then the river banks.
  street(-100, -204, 16, -40, { brightness: 0.55, bridge: true, gaps: 0 });
  for (let z = CITY.back; z < CITY.front; z += 1.3) {
    for (const bank of [-2.6, 2.6]) {
      const [x, nextX] = [riverX(z) + bank, riverX(z + 1.3) + bank];
      position.push(x, CITY.y, z, nextX, CITY.y, z + 1.3);
      brightness.push(0.28, 0.28);
      distance.push(z, z + 1.3);
    }
  }

  return {
    position: new Float32Array(position),
    brightness: new Float32Array(brightness),
    distance: new Float32Array(distance),
  };
}

/** Homes inside the blocks: the people the business can reach. */
export function createHomes({ columns, rows }: Grid, random: Random) {
  const position: number[] = [];
  const seed: number[] = [];
  for (const [left, right] of pairs(columns)) {
    for (const [back, front] of pairs(rows)) {
      const x0 = left.at + 0.35;
      const z0 = back.at + 0.35;
      const width = right.at - 0.35 - x0;
      const depth = front.at - 0.35 - z0;
      if (random() < 0.08) continue;
      // Denser around the city centre.
      const fromCentre =
        (x0 + width / 2 + 30) ** 2 + (z0 + depth / 2 + 110) ** 2;
      const count =
        1 +
        Math.floor(random() * 2.2) +
        Math.floor(3 * Math.exp(-fromCentre / 2500));
      for (let k = 0; k < count; k++) {
        const x = x0 + width * random();
        const z = z0 + depth * random();
        if (inRiver(x, z, 0.5)) continue;
        position.push(x, CITY.y + 0.02, z);
        seed.push(random());
      }
    }
  }
  return {
    position: new Float32Array(position),
    seed: new Float32Array(seed),
  };
}

export type Homes = ReturnType<typeof createHomes>;

/** Homes sorted by how far they are from the business. */
export function createNeighbours({ position }: Pick<Homes, "position">) {
  const count = position.length / 3;
  const coordinate = (home: number, axis: 0 | 2) =>
    position[home * 3 + axis] ?? 0;
  const distances = Float32Array.from({ length: count }, (_, home) =>
    Math.hypot(coordinate(home, 0), coordinate(home, 2)),
  );
  const order = Uint32Array.from({ length: count }, (_, home) => home).sort(
    (a, b) => (distances[a] ?? 0) - (distances[b] ?? 0),
  );
  distances.sort();

  return {
    /** How many homes are closer than `radius`. */
    within(radius: number) {
      let low = 0;
      let high = count;
      while (low < high) {
        const middle = (low + high) >> 1;
        if ((distances[middle] ?? 0) < radius) low = middle + 1;
        else high = middle;
      }
      return low;
    },
    /** The home at a place in the queue: 0 is the closest. */
    at(rank: number): readonly [x: number, z: number] {
      const home = order[clamp(rank, 0, count - 1)] ?? 0;
      return [coordinate(home, 0), coordinate(home, 2)];
    },
  };
}

export type Neighbours = ReturnType<typeof createNeighbours>;

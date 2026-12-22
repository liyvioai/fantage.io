import { fitInto, type Room, type Subject } from "@/features/journey/rooms";

/** How the camera looks at one shape of the dots. */
type View = {
  /** Around it and above it, in radians, and how far away. */
  turn: number;
  tilt: number;
  distance: number;
  /** Where its middle is on the screen: 1 is the right edge, or the top. */
  shift: readonly [number, number];
  /** On an upright screen it has to fit above the words. */
  subject?: Subject;
};

/** One for each stage: the crowd first, then as in content/system.ts. */
export const VIEWS: readonly View[] = [
  { turn: 0, tilt: 0.2, distance: 10, shift: [0, -0.5] },
  {
    turn: 0.5,
    tilt: 0.6,
    distance: 12,
    shift: [0.42, 0.02],
    subject: { width: 6, up: 1.8, down: 1.4 },
  },
  {
    turn: 0.12,
    tilt: 0.16,
    distance: 11,
    shift: [0.34, -0.02],
    subject: { width: 5.8, up: 1.9, down: 1.5 },
  },
  {
    turn: 0.42,
    tilt: 0.1,
    distance: 10.4,
    shift: [0.44, 0.02],
    subject: { width: 6.7, up: 2.2, down: 2.2 },
  },
  {
    turn: 0,
    tilt: 0.42,
    distance: 11.4,
    shift: [0.42, 0.02],
    subject: { width: 7.6, up: 2.4, down: 2 },
  },
  {
    turn: -0.42,
    tilt: 0.24,
    distance: 12,
    shift: [0.42, 0.04],
    subject: { width: 9, up: 2.8, down: 1.8 },
  },
];

const LENS = 1 / Math.tan((34 * Math.PI) / 360);
const NEAR = 0.1;
const FAR = 60;

/** Where the camera stands on an upright screen, and how high it aims. */
export type Place = { distance: number; up: number };

/** Finds a place for each shape, in the room that its words leave free. */
export function placesIn(
  rooms: readonly (Room | null)[],
  { width, height }: { width: number; height: number },
): Place[] {
  const aspect = width / height;
  return VIEWS.map(({ subject }, stage) => {
    const room = rooms[stage];
    // The crowd is wider than any screen, and lies below its words.
    if (!subject || !room) {
      return { distance: 11 * Math.max(0.72, 0.52 / aspect), up: -0.45 };
    }
    const { across, middle } = fitInto(subject, room, width);
    return {
      distance: (across * LENS) / (2 * aspect),
      up: 1 - (2 * middle) / height,
    };
  });
}

type Look = {
  turn: number;
  tilt: number;
  aspect: number;
  /** Only on an upright screen, where the words are below the dots. */
  places: readonly Place[] | null;
};

const smooth = (k: number) => k * k * (3 - 2 * k);

/** The camera at a stage between two views, as a column-major matrix. */
export function cameraAt(stage: number, { turn, tilt, aspect, places }: Look) {
  const index = Math.max(0, Math.min(VIEWS.length - 2, Math.floor(stage)));
  const from = VIEWS[index] as View;
  const to = VIEWS[index + 1] as View;
  const k = smooth(Math.max(0, Math.min(1, stage - index)));
  const mix = (pick: (view: View) => number) =>
    pick(from) + (pick(to) - pick(from)) * k;

  const yaw = mix((view) => view.turn) + turn;
  const pitch = mix((view) => view.tilt) + tilt;
  // A narrow window needs more room on both sides.
  const narrow = Math.max(1, 1.62 / aspect);
  const near = places?.[index];
  const next = places?.[index + 1];
  const upright = near &&
    next && {
      distance: near.distance + (next.distance - near.distance) * k,
      up: near.up + (next.up - near.up) * k,
    };
  const distance = upright?.distance ?? mix((view) => view.distance) * narrow;
  const right = upright ? 0 : mix((view) => view.shift[0]);
  const up = upright?.up ?? mix((view) => view.shift[1]);

  const [sy, cy, sx, cx] = [
    Math.sin(yaw),
    Math.cos(yaw),
    Math.sin(pitch),
    Math.cos(pitch),
  ];
  // Rows of the view: turn around y, then tilt around x, then step back.
  const x = [cy, 0, -sy, 0];
  const y = [-sx * sy, cx, -sx * cy, 0];
  const z = [cx * sy, sx, cx * cy, -distance];
  const depth = (FAR + NEAR) / (NEAR - FAR);
  const matrix = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    const w = -(z[column] ?? 0);
    matrix[column * 4] = ((x[column] ?? 0) * LENS) / aspect + right * w;
    matrix[column * 4 + 1] = (y[column] ?? 0) * LENS + up * w;
    matrix[column * 4 + 2] =
      (z[column] ?? 0) * depth +
      (column === 3 ? (2 * FAR * NEAR) / (NEAR - FAR) : 0);
    matrix[column * 4 + 3] = w;
  }
  return { matrix, distance };
}

/** Where a point is in the window, from 0 to 1, or null behind the camera. */
export function project(matrix: Float32Array, at: readonly number[]) {
  const [a = 0, b = 0, c = 0] = at;
  const row = (i: number) =>
    (matrix[i] ?? 0) * a +
    (matrix[4 + i] ?? 0) * b +
    (matrix[8 + i] ?? 0) * c +
    (matrix[12 + i] ?? 0);
  const w = row(3);
  if (w <= 0) return null;
  return [0.5 + row(0) / w / 2, 0.5 - row(1) / w / 2] as const;
}

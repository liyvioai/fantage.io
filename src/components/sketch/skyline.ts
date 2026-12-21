import type { Draw } from "./Sketch";

/** Seconds until the lights have reached the right end. */
const SPREAD = 2.6;
/** Pixels around the pointer in which every window lights up. */
const REACH = 120;
const FRAME = 1000 / 24;

type Window = {
  x: number;
  y: number;
  /** Decides when the window lights up, and how it blinks. */
  seed: number;
};
type Block = { x: number; y: number; alpha: number; seed: number };

/** The same city on every visit. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

type Random = () => number;

/** How tall each column is: houses on the left, towers on the right. */
function silhouette(columns: number, rows: number, random: Random) {
  const buildings: { start: number; width: number; height: number }[] = [];
  for (let start = 0; start < columns; ) {
    const growth = 0.16 + 0.84 * (start / columns) ** 1.25;
    const height = Math.round(rows * growth * (0.45 + 0.55 * random()));
    const width = 3 + 2 * Math.floor(random() * 3);
    buildings.push({ start, width, height: Math.max(2, height) });
    start += width;
  }
  return buildings;
}

function plan(columns: number, rows: number) {
  const random = createRandom(4217);
  const back = silhouette(columns, rows, random);
  const front = silhouette(columns, rows * 0.72, random);
  const windows: Window[] = [];
  const loose: Block[] = [];
  for (const { start, width, height } of front) {
    for (let x = 1; x < width; x += 2) {
      for (let y = 1; y < height; y += 2) {
        windows.push({ x: start + x, y, seed: random() });
      }
    }
  }
  // The next blocks of each tower are already on their way.
  for (const { start, width, height } of back) {
    const count = 1 + (width * start * 1.1) / columns;
    for (let i = 0; i < count; i++) {
      const above = Math.floor(random() ** 1.6 * 5);
      loose.push({
        x: start + Math.floor(random() * width),
        y: height + above,
        alpha: 0.9 / (above + 1),
        seed: random(),
      });
    }
  }
  return { back, front, windows, loose };
}

/** The top edge of the footer: a small city that grows from left to right. */
export const draw: Draw = (canvas, signal) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const style = getComputedStyle(canvas);
  const [wall, off, on] = ["--wall", "--pane", "--light"].map((name) =>
    style.getPropertyValue(name),
  ) as [string, string, string];

  let cell = 16;
  let size = { width: 0, height: 0 };
  let city = plan(1, 1);
  const pointer = { x: -999, y: -999 };

  const paint = (seconds: number) => {
    const { width, height } = size;
    const top = (y: number) => height - (y + 1) * cell;
    context.clearRect(0, 0, width, height);
    for (const [buildings, color] of [
      [city.back, off],
      [city.front, wall],
    ] as const) {
      context.fillStyle = color;
      for (const { start, width: wide, height: tall } of buildings) {
        // Half a pixel wider, so there is no gap between two buildings.
        context.fillRect(
          start * cell,
          top(tall - 1),
          wide * cell + 0.5,
          tall * cell,
        );
      }
    }
    context.fillStyle = off;
    for (const { x, y, alpha, seed } of city.loose) {
      const rise = still ? 0 : (seconds * (0.1 + seed * 0.16) + seed) % 1;
      context.globalAlpha = alpha * (1 - rise * 0.8);
      context.fillRect(x * cell, top(y + rise), cell - 2, cell - 2);
    }
    context.globalAlpha = 1;
    const half = cell / 2;
    for (const { x, y, seed } of city.windows) {
      const [left, up] = [x * cell, top(y)];
      const arrived = seconds / SPREAD > (left / width) * 0.9 + seed * 0.3;
      const blink = Math.sin(seconds * (0.25 + seed * 0.5) + seed * 60) > -0.1;
      const near =
        Math.hypot(left + half - pointer.x, up + half - pointer.y) < REACH;
      context.fillStyle = (arrived && blink) || near ? on : off;
      context.fillRect(left + cell * 0.2, up + cell * 0.2, half, cell * 0.62);
    }
  };

  let started = 0;
  const elapsed = () => (still ? 60 : (performance.now() - started) / 1000);

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    size = { width, height };
    cell = width < 700 ? 9 : 12;
    // Room above the towers for the loose blocks.
    city = plan(Math.ceil(width / cell), Math.floor(height / cell) - 4);
    paint(elapsed());
  });
  resize.observe(canvas);

  let timer = 0;
  const visible = new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (!entry?.isIntersecting || still) return;
    started ||= performance.now();
    timer = window.setInterval(() => paint(elapsed()), FRAME);
  });
  visible.observe(canvas);

  canvas.addEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = clientX - box.left;
      pointer.y = clientY - box.top;
      if (still) paint(elapsed());
    },
    { signal, passive: true },
  );
  signal.addEventListener("abort", () => {
    clearInterval(timer);
    resize.disconnect();
    visible.disconnect();
  });
};

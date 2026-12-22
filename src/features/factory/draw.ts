import type { Draw } from "@/components/sketch/Sketch";
import { onTheme } from "@/lib/theme";
import { createLine, SPACING } from "./line";
import { gear, people, type Spot } from "./shapes";

type Station = {
  x: number;
  y: number;
  /** Pixels from the start of the line. */
  stop: number;
  hand: readonly Spot[];
  /** 0 is people, 1 is the machine. */
  mix: number;
  turned: number;
};

type Lost = { x: number; y: number; age: number };

const GEAR = gear();
const TAU = 6.2832;
/** Seconds that people need to turn into a gear. */
const CHANGE = 0.7;
const FALL = 0.9;

const smooth = (value: number) => {
  const v = Math.max(0, Math.min(1, value));
  return v * v * (3 - 2 * v);
};

/**
 * A line of jobs. Leads come in at one end and leave as customers at the other.
 * `data-handed` on the canvas says which jobs the system does; each
 * `[data-job]` next to it marks the place of a job.
 */
export const draw: Draw = (canvas, signal) => {
  const context = canvas.getContext("2d");
  const board = canvas.closest<HTMLElement>("[data-factory]");
  if (!context || !board) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const style = getComputedStyle(canvas);
  let stations: Station[] = [];
  let size = { width: 0, height: 0 };
  let radius = 0;
  let belt = 0;
  /** On a phone the line runs down. */
  let down = false;
  let colors = { dot: "", accent: "", money: "" };
  let request = 0;
  let visible = false;
  let last = 0;

  const lost: Lost[] = [];
  const place = (along: number): [number, number] =>
    down ? [belt, along] : [along, belt];
  const line = createLine(() => {
    const [x, y] = place(4);
    lost.push({ x, y, age: 0 });
  });
  const handed = () =>
    Array.from(canvas.dataset.handed ?? "", (job) => job === "1");

  const arrange = () => {
    const from = canvas.getBoundingClientRect();
    const marks = [...board.querySelectorAll<HTMLElement>("[data-job]")];
    const boxes = marks.map((mark) => mark.getBoundingClientRect());
    const [first, second] = boxes;
    if (!first || !second) return;
    down = second.top > first.top + 4;
    radius = down
      ? Math.min(first.height * 0.44, (first.width - 20) / 2)
      : Math.min((first.height - 26) / 2, first.width * 0.36);
    belt = down ? first.right - from.left - 5 : first.bottom - from.top - 9;
    const before = stations;
    stations = boxes.map((box, i) => {
      const x = down
        ? belt - 13 - radius
        : box.left + box.width / 2 - from.left;
      const y = down ? box.top + box.height / 2 - from.top : belt - 13 - radius;
      return {
        x,
        y,
        stop: down ? y : x,
        hand: people(Number(marks[i]?.dataset.job)),
        mix: before[i]?.mix ?? (handed()[i] ? 1 : 0),
        turned: before[i]?.turned ?? 0,
      };
    });
  };

  const step = (delta: number) => {
    const jobs = handed();
    const stops = stations.map(({ stop }) => stop);
    line.step(delta, stops, down ? size.height : size.width, jobs);
    for (const [i, station] of stations.entries()) {
      const way = jobs[i] ? 1 : -1;
      station.mix = Math.max(
        0,
        Math.min(1, station.mix + (way * delta) / CHANGE),
      );
      // Neighbours turn against each other, like gears that touch.
      station.turned += delta * smooth(station.mix) * (i % 2 ? -0.9 : 0.9);
    }
    for (const dot of lost) dot.age += delta;
    while (lost[0] && lost[0].age > FALL) lost.shift();
  };

  const drawStation = (station: Station, now: number) => {
    const { x, y, hand, mix, turned } = station;
    const [cos, sin] = [Math.cos(turned), Math.sin(turned)];
    const count = Math.max(GEAR.length, hand.length);
    const dot = radius * 0.041;
    context.fillStyle = mix > 0.5 ? colors.accent : colors.dot;
    context.beginPath();
    for (let i = 0; i < count; i++) {
      const [hx, hy] = hand[i % hand.length] ?? [0, 0];
      const [gx, gy] = GEAR[i % GEAR.length] ?? [0, 0];
      // The dots do not all leave at once.
      const k = smooth(mix * 1.6 - ((i * 0.618) % 1) * 0.6);
      const breath = still ? 0 : Math.sin(now * 2.2 + hx * 3) * 0.016;
      const px = hx + (gx * cos - gy * sin - hx) * k;
      const py = hy + breath + (gx * sin + gy * cos - hy - breath) * k;
      // The spare dots of the shorter list fade out.
      const spare = (i >= hand.length ? k : 1) * (i >= GEAR.length ? 1 - k : 1);
      const r = dot * spare;
      if (r < 0.1) continue;
      const [cx, cy] = [x + px * radius, y + py * radius];
      context.moveTo(cx + r, cy);
      context.arc(cx, cy, r, 0, TAU);
    }
    context.fill();
  };

  const dots = (color: string, spots: Iterable<[number, number, number]>) => {
    context.fillStyle = color;
    context.beginPath();
    for (const [x, y, r] of spots) {
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, TAU);
    }
    context.fill();
  };

  const paint = (now: number) => {
    context.clearRect(0, 0, size.width, size.height);
    const end = down ? size.height : size.width;
    const ground: [number, number, number][] = [];
    for (let at = 4; at < end; at += SPACING) {
      const [x, y] = place(at);
      ground.push(down ? [x + 5, y, 0.8] : [x, y + 7, 0.8]);
    }
    dots(colors.dot, ground);
    for (const station of stations) drawStation(station, now);
    const last = stations.length;
    const spots = (customers: boolean) =>
      line.leads
        .filter(({ done }) => done >= last === customers)
        .map(({ at }): [number, number, number] => {
          const [x, y] = place(at);
          return [x, y, customers ? 4 : 3.2];
        });
    dots(colors.accent, spots(false));
    dots(colors.money, spots(true));
    for (const { x, y, age } of lost) {
      const k = age / FALL;
      context.globalAlpha = 1 - k;
      const away = 46 * k * k;
      dots(colors.dot, [
        [x + (down ? away * 0.4 : 14 * k), y + (down ? 0 : away), 3.2],
      ]);
    }
    context.globalAlpha = 1;
  };

  const settle = () => {
    for (let i = 0; i < 500; i++) step(0.03);
  };
  const frame = (time: number) => {
    request = 0;
    const delta = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!still) step(delta);
    paint(time / 1000);
    if (visible && !still) ask();
  };
  const ask = () => {
    request ||= requestAnimationFrame(frame);
  };

  const recolor = () => {
    colors = {
      dot: style.getPropertyValue("--dot"),
      accent: style.getPropertyValue("--dot-accent"),
      money: style.getPropertyValue("--dot-money"),
    };
    ask();
  };
  recolor();
  const forget = onTheme(recolor);
  const changes = new MutationObserver(() => {
    if (!still) return;
    settle();
    ask();
  });
  changes.observe(canvas, { attributeFilter: ["data-handed"] });

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    size = { width, height };
    arrange();
    if (still) settle();
    ask();
  });
  resize.observe(canvas);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) ask();
  });
  watch.observe(canvas);

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(request);
    forget();
    changes.disconnect();
    resize.disconnect();
    watch.disconnect();
  });
};

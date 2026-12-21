import { onTheme } from "@/lib/theme";
import type { Draw } from "./Sketch";

const CELL = 9;
/** Pixels around the pointer in which the dots move away. */
const REACH = 90;

type Dot = { x: number; y: number; ink: number; dx: number; dy: number };

/** Letters made of dots, like a printed photo. They dodge the pointer. */
export const draw: Draw = (canvas, signal) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const style = getComputedStyle(canvas);
  let dots: Dot[] = [];
  let size = { width: 0, height: 0 };
  let request = 0;
  let visible = false;
  let colors = ["#000", "#000"];
  const pointer = { x: -999, y: -999 };

  /** Writes the letters small, one pixel for each dot, and reads the pixels. */
  const read = () => {
    const columns = Math.ceil(size.width / CELL);
    const rows = Math.ceil(size.height / CELL);
    const page = new OffscreenCanvas(columns, rows).getContext("2d", {
      willReadFrequently: true,
    });
    if (!page) return;
    const height = Math.min(rows * 1.02, columns * 0.62);
    page.font = `700 ${height}px ${style.getPropertyValue("--font-funnel-display")}, sans-serif`;
    page.textAlign = "center";
    page.letterSpacing = `${height * -0.05}px`;
    page.fillText(
      canvas.dataset.text ?? "",
      columns / 2,
      rows / 2 + height * 0.35,
    );
    const { data } = page.getImageData(0, 0, columns, rows);
    dots = Array.from({ length: columns * rows }, (_, i) => ({
      x: ((i % columns) + 0.5) * CELL,
      y: (Math.floor(i / columns) + 0.5) * CELL,
      ink: (data[i * 4 + 3] ?? 0) / 255,
      dx: 0,
      dy: 0,
    }));
  };

  const frame = (now: number) => {
    request = 0;
    const seconds = still ? 0 : now / 1000;
    context.clearRect(0, 0, size.width, size.height);
    for (const [layer, color] of colors.entries()) {
      context.fillStyle = color;
      context.beginPath();
      for (const dot of dots) {
        if (dot.ink > 0.35 !== (layer === 1)) continue;
        const [ax, ay] = [dot.x - pointer.x, dot.y - pointer.y];
        const far = Math.hypot(ax, ay) || 1;
        const push = far < REACH ? (1 - far / REACH) ** 2 * 30 : 0;
        dot.dx += ((ax / far) * push - dot.dx) * 0.16;
        dot.dy += ((ay / far) * push - dot.dy) * 0.16;
        const wave =
          0.5 + 0.5 * Math.sin(dot.x * 0.017 + dot.y * 0.024 - seconds * 1.15);
        const radius =
          layer === 1 ? CELL * (0.3 + 0.15 * wave * dot.ink) : 0.7 + wave * 0.7;
        const [x, y] = [dot.x + dot.dx, dot.y + dot.dy];
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, 6.2832);
      }
      context.fill();
    }
    if (visible && !still) ask();
  };
  const ask = () => {
    request ||= requestAnimationFrame(frame);
  };

  const paint = () => {
    colors = ["--dot", "--dot-accent"].map((name) =>
      style.getPropertyValue(name),
    );
    ask();
  };
  paint();
  const forget = onTheme(paint);

  const resize = new ResizeObserver(async () => {
    await document.fonts.ready;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || signal.aborted) return;
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    size = { width, height };
    read();
    ask();
  });
  resize.observe(canvas);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) ask();
  });
  watch.observe(canvas);

  const options = { signal, passive: true } as const;
  canvas.addEventListener(
    "pointermove",
    ({ offsetX, offsetY }) => {
      pointer.x = offsetX;
      pointer.y = offsetY;
    },
    options,
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      pointer.x = -999;
    },
    options,
  );
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(request);
    forget();
    resize.disconnect();
    watch.disconnect();
  });
};

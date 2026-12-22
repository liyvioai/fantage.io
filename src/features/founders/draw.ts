import type { Draw } from "@/components/sketch/Sketch";
import { onTheme } from "@/lib/theme";

const CELL = 9;
/** Pixels around the pointer in which the dots move away. */
const REACH = 90;
/** How far the dots fly while their face is turned away. */
const SCATTER = 130;

type Dot = {
  x: number;
  y: number;
  ink: number;
  /** Where this dot flies when the cube turns. */
  toX: number;
  toY: number;
  dx: number;
  dy: number;
};

/**
 * Letters made of dots, like a printed photo. They dodge the pointer, and come
 * loose while the cube turns.
 */
export const draw: Draw = (canvas, signal) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const style = getComputedStyle(canvas);
  const cube = canvas.closest<HTMLElement>(".founders-cube");
  const face = Number(canvas.closest<HTMLElement>("[data-face]")?.dataset.face);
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
    dots = Array.from({ length: columns * rows }, (_, i) => {
      const angle = Math.random() * 6.2832;
      const far = SCATTER * (0.25 + 0.75 * Math.random());
      return {
        x: ((i % columns) + 0.5) * CELL,
        y: (Math.floor(i / columns) + 0.5) * CELL,
        ink: (data[i * 4 + 3] ?? 0) / 255,
        toX: Math.cos(angle) * far,
        toY: Math.sin(angle) * far,
        dx: 0,
        dy: 0,
      };
    });
  };

  /** 0 when the face looks at the visitor, 1 when it is turned away. */
  const looseness = () => {
    const turn = Number(cube?.style.getPropertyValue("--turn") || face);
    return still ? 0 : Math.min(1, Math.abs(turn - face) * 1.35);
  };

  const frame = (now: number) => {
    request = 0;
    const seconds = still ? 0 : now / 1000;
    const loose = looseness() ** 1.5;
    context.clearRect(0, 0, size.width, size.height);
    for (const [layer, color] of colors.entries()) {
      context.fillStyle = color;
      context.beginPath();
      for (const dot of dots) {
        if (dot.ink > 0.35 !== (layer === 1)) continue;
        const [ax, ay] = [dot.x - pointer.x, dot.y - pointer.y];
        const far = Math.hypot(ax, ay) || 1;
        const push = far < REACH ? (1 - far / REACH) ** 2 * 30 : 0;
        const away = layer * loose;
        dot.dx += ((ax / far) * push + dot.toX * away - dot.dx) * 0.16;
        dot.dy += ((ay / far) * push + dot.toY * away - dot.dy) * 0.16;
        const wave =
          0.5 + 0.5 * Math.sin(dot.x * 0.017 + dot.y * 0.024 - seconds * 1.15);
        const radius =
          layer === 1
            ? CELL * (0.3 + 0.15 * wave * dot.ink) * (1 - 0.35 * loose)
            : 0.7 + wave * 0.7;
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

import type { Draw } from "@/components/sketch/Sketch";
import { isDark, onTheme } from "@/lib/theme";

const CELL = 9;
/** Pixels around the pointer in which the dots move away. */
const REACH = 90;
/** How far the dots fly while their face is turned away. */
const SCATTER = 130;

type Dot = {
  x: number;
  y: number;
  /** How much of the person is in this cell. */
  body: number;
  /** How light the photo is here. */
  light: number;
  /** The glow of dots around the person. */
  glow: number;
  /** Where this dot flies when the cube turns. */
  toX: number;
  toY: number;
  dx: number;
  dy: number;
};

/**
 * The founder in dots, like a printed photo, in a crowd of dots. At rest the
 * real photo lies over the person. The dots come loose while the cube turns.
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
  let night = false;
  const photo = new Image();
  photo.src = canvas.dataset.photo ?? "";
  let colors = ["#000", "#000"];
  const pointer = { x: -999, y: -999 };

  /** Draws the photo small, one pixel for each dot, and reads the pixels. */
  const read = () => {
    const columns = Math.ceil(size.width / CELL);
    const rows = Math.ceil(size.height / CELL);
    const page = new OffscreenCanvas(columns, rows).getContext("2d", {
      willReadFrequently: true,
    });
    if (!page) return;
    // The same as `object-fit: cover` at the bottom, in founders.css.
    const { naturalWidth, naturalHeight } = photo;
    const scale =
      Math.max(size.width / naturalWidth, size.height / naturalHeight) / CELL;
    const [wide, tall] = [naturalWidth * scale, naturalHeight * scale];
    page.drawImage(
      photo,
      (size.width / CELL - wide) / 2,
      size.height / CELL - tall,
      wide,
      tall,
    );
    const { data } = page.getImageData(0, 0, columns, rows);
    dots = Array.from({ length: columns * rows }, (_, i) => {
      const angle = Math.random() * 6.2832;
      const far = SCATTER * (0.25 + 0.75 * Math.random());
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(i * 4);
      const x = ((i % columns) + 0.5) * CELL;
      const y = (Math.floor(i / columns) + 0.5) * CELL;
      const away = Math.hypot(
        (x / size.width - 0.5) * 1.25,
        y / size.height - 0.55,
      );
      return {
        x,
        y,
        body: alpha / 255,
        light: (red * 0.3 + green * 0.59 + blue * 0.11) / 255,
        glow: Math.max(0, 1 - away / 0.62),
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
    // Under the photo the person's dots shrink, or they would stick out of it.
    const free = still ? 0 : Math.min(1, loose * 14);
    for (const [layer, color] of colors.entries()) {
      context.fillStyle = color;
      context.beginPath();
      for (const dot of dots) {
        const person = dot.body > 0.4;
        if (person && !free) continue;
        if ((person || dot.glow > 0.12) !== (layer === 1)) continue;
        const [ax, ay] = [dot.x - pointer.x, dot.y - pointer.y];
        const far = Math.hypot(ax, ay) || 1;
        const push = far < REACH ? (1 - far / REACH) ** 2 * 30 : 0;
        const away = person ? loose : 0;
        dot.dx += ((ax / far) * push + dot.toX * away - dot.dx) * 0.16;
        dot.dy += ((ay / far) * push + dot.toY * away - dot.dy) * 0.16;
        const wave =
          0.5 + 0.5 * Math.sin(dot.x * 0.017 + dot.y * 0.024 - seconds * 1.15);
        // Light dots on dark paper show the light, dark dots the shade.
        const ink = night ? dot.light : 1 - dot.light;
        const radius = person
          ? CELL * (0.12 + 0.42 * ink) * (1 - 0.3 * loose) * free
          : 0.7 + wave * 0.7 + dot.glow * (1.2 + wave * 2.2);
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
    night = isDark();
    ask();
  };
  paint();
  const forget = onTheme(paint);

  const resize = new ResizeObserver(async () => {
    await photo.decode().catch(() => {});
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || !photo.naturalWidth || signal.aborted) return;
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

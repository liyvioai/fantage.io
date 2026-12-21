import type { Draw } from "@/components/sketch/Sketch";

type Dot = {
  x: number;
  y: number;
  r: number;
  tx: number;
  ty: number;
  tr: number;
};

const PAINTS = [
  { color: "#ffffff", alpha: 1 },
  { color: "#ffffff", alpha: 0.32 },
  { color: "#ffcf9a", alpha: 1 },
] as const;

/** The biggest cells with which `count` dots fit into the box. */
function cellFor(count: number, width: number, height: number) {
  let cell = Math.sqrt((width * height) / count);
  while (Math.floor(width / cell) * Math.floor(height / cell) < count) {
    cell *= 0.985;
  }
  return Math.min(cell, 34);
}

/**
 * Everyone who shows interest: those who stay, those who leave, and the ones
 * you could win back. The numbers are in the canvas's data attributes.
 */
export const draw: Draw = (canvas, signal) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dots: Dot[] = [];
  let groups = [0, 0, 0] as [number, number, number];
  let size = { width: 0, height: 0 };
  let request = 0;
  let visible = false;
  const pointer = { x: -999, y: -999 };

  const arrange = () => {
    const { width, height } = size;
    if (!width) return;
    const { stay, lost, won } = canvas.dataset;
    // Those you win back are some of those who leave.
    groups = [Number(stay), Number(lost) - Number(won), Number(won)];
    const count = groups[0] + groups[1] + groups[2];
    const cell = cellFor(count, width, height);
    const rows = Math.floor(height / cell);
    const columns = Math.ceil(count / rows);
    const left = (width - columns * cell) / 2;
    const top = (height - rows * cell) / 2;
    while (dots.length < count) {
      dots.push({
        x: width,
        y: height * Math.random(),
        r: 0,
        tx: 0,
        ty: 0,
        tr: 0,
      });
    }
    dots.length = count;
    for (const [i, dot] of dots.entries()) {
      const gone = i >= groups[0] && i < groups[0] + groups[1];
      dot.tx = left + (Math.floor(i / rows) + 0.5) * cell;
      dot.ty = top + ((i % rows) + 0.5) * cell;
      dot.tr = cell * (gone ? 0.2 : 0.36);
    }
    ask();
  };

  const frame = (now: number) => {
    request = 0;
    const { width, height } = size;
    const ease = still ? 1 : 0.13;
    context.clearRect(0, 0, width, height);
    let index = 0;
    for (const [group, count] of groups.entries()) {
      const { color, alpha } = PAINTS[group] ?? PAINTS[0];
      context.fillStyle = color;
      context.globalAlpha = alpha;
      context.beginPath();
      for (const end = index + count; index < end; index++) {
        const dot = dots[index];
        if (!dot) continue;
        dot.x += (dot.tx - dot.x) * ease;
        dot.y += (dot.ty - dot.y) * ease;
        dot.r += (dot.tr - dot.r) * ease;
        let { x, y, r } = dot;
        if (!still) {
          // Those who leave drift, those you win back breathe.
          if (group === 1) y += Math.sin(now / 900 + index) * r * 0.9;
          if (group === 2) r *= 1 + 0.16 * Math.sin(now / 420 + index * 0.4);
          const [dx, dy] = [x - pointer.x, y - pointer.y];
          const push = 26 * Math.exp(-(dx * dx + dy * dy) / 2600);
          const far = Math.hypot(dx, dy) || 1;
          x += (dx / far) * push;
          y += (dy / far) * push;
        }
        context.moveTo(x + r, y);
        context.arc(x, y, Math.max(0, r), 0, 6.2832);
      }
      context.fill();
    }
    if (visible && !still) ask();
  };
  const ask = () => {
    request ||= requestAnimationFrame(frame);
  };

  const numbers = new MutationObserver(arrange);
  numbers.observe(canvas, {
    attributeFilter: ["data-stay", "data-lost", "data-won"],
  });
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    size = { width, height };
    arrange();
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
    numbers.disconnect();
    resize.disconnect();
    watch.disconnect();
  });
};

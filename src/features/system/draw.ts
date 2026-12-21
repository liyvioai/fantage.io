import type { Draw } from "@/components/sketch/Sketch";
import { findMarks, positionAt } from "@/features/journey/marks";
import { onTheme } from "@/lib/theme";
import { FRAGMENT, VERTEX } from "./shaders";
import { cameraAt, project } from "./views";

const BESIDE = "(min-width: 901px) and (min-aspect-ratio: 6/5)";

/** Compiles beside the page, not in its way: that can take half a second. */
async function compile(gl: WebGL2RenderingContext) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  ) {
    await new Promise(requestAnimationFrame);
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) {
    console.warn("The dots did not start.", gl.getProgramInfoLog(program));
  }
  return null;
}

/** "#0a1b2c" becomes three numbers from 0 to 1. */
const toRgb = (hex: string) => {
  const value = Number.parseInt(hex.trim().slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
};

/**
 * The dots behind the stages of the system. The scrollbar decides which shape
 * they take. The labels and the row of stages are in the same section.
 */
export const draw: Draw = async (canvas, signal) => {
  const root = canvas.closest<HTMLElement>("[data-system]");
  const gl = canvas.getContext("webgl2", { antialias: false });
  const program = gl && (await compile(gl));
  if (!root || !gl || !program || signal.aborted) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const beside = window.matchMedia(BESIDE);
  const count = window.innerWidth < 901 ? 14_000 : 30_000;
  const columns = Math.round(Math.sqrt(count * 1.7));
  const rows = Math.floor(count / columns);

  const seeds = new Float32Array(columns * rows * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    camera: uniform("camera"),
    time: uniform("time"),
    stage: uniform("stage"),
    size: uniform("size"),
    distance: uniform("distance"),
    beside: uniform("beside"),
    pointer: uniform("pointer"),
    aspect: uniform("aspect"),
  };
  gl.uniform2f(uniform("grid"), columns, rows);

  const labels = [...root.querySelectorAll<HTMLElement>("[data-at]")].map(
    (label) => ({
      label,
      stage: Number(label.dataset.stage),
      at: (label.dataset.at ?? "").split(" ").map(Number),
    }),
  );
  const links = [...root.querySelectorAll<HTMLElement>("[data-link]")];

  let marks = findMarks(root);
  let size = { width: 1, height: 1 };
  let stage = -1;
  let seconds = 0;
  let last = 0;
  let request = 0;
  let current = -1;
  const pointer = { x: 9, y: 9 };
  const lean = { x: 0, y: 0 };

  const showLabels = (matrix: Float32Array) => {
    for (const { label, stage: own, at } of labels) {
      const near = Math.max(0, 1 - Math.abs(stage - own) * 5);
      const place = near > 0 && project(matrix, at);
      // On a phone the words are below the dots.
      const hidden = !place || (!beside.matches && place[1] > 0.4);
      label.style.opacity = hidden ? "0" : String(near);
      if (hidden) continue;
      const x = Math.max(60, Math.min(size.width - 60, place[0] * size.width));
      const y = place[1] * size.height;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    const now = Math.round(stage);
    if (now === current) return;
    current = now;
    for (const [i, link] of links.entries()) {
      if (i + 1 === now) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
    root.dataset.now = String(now);
  };

  const frame = (now: number) => {
    request = 0;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) seconds += delta;
    const target = positionAt(marks, window.scrollY);
    if (still) stage = Math.round(target);
    else if (stage < 0) stage = target;
    else stage += (target - stage) * (1 - Math.exp(-delta * 9));
    // The last shape is a whole number: there is nothing to mix it with.
    stage = Math.min(stage, 4.9999);

    const follow = 1 - Math.exp(-delta * 4);
    const inside = Math.abs(pointer.x) <= 1;
    lean.x += ((inside ? pointer.x * 0.14 : 0) - lean.x) * follow;
    lean.y += ((inside ? -pointer.y * 0.06 : 0) - lean.y) * follow;

    const aspect = size.width / size.height;
    const { matrix, distance } = cameraAt(stage, {
      turn: still ? 0 : lean.x + Math.sin(seconds * 0.2) * 0.05,
      tilt: lean.y,
      aspect,
      beside: beside.matches,
    });
    gl.uniformMatrix4fv(at.camera, false, matrix);
    gl.uniform1f(at.time, seconds + 20);
    gl.uniform1f(at.stage, stage);
    gl.uniform1f(at.beside, beside.matches ? 1 : 0);
    gl.uniform1f(at.distance, distance);
    // Further away the dots shrink less than they should, to stay visible.
    gl.uniform1f(at.size, canvas.height * 0.034 * Math.sqrt(distance / 11));
    gl.uniform2f(at.pointer, pointer.x, pointer.y);
    gl.uniform1f(at.aspect, aspect);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, columns * rows);
    showLabels(matrix);
    if (!still && visible) request = requestAnimationFrame(frame);
  };
  const ask = () => {
    request ||= requestAnimationFrame(frame);
  };

  const paint = () => {
    const style = getComputedStyle(canvas);
    for (const [name, color] of [
      ["plain", "--dot"],
      ["accent", "--dot-accent"],
      ["money", "--dot-money"],
    ] as const) {
      gl.uniform3fv(uniform(name), toRgb(style.getPropertyValue(color)));
    }
    ask();
  };
  paint();
  const forget = onTheme(paint);

  const resize = new ResizeObserver(() => {
    marks = findMarks(root);
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    size = { width, height };
    const ratio = Math.min(1.5, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    ask();
  });
  resize.observe(canvas);
  resize.observe(root);

  let visible = false;
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    last = performance.now();
    if (visible) ask();
  });
  watch.observe(canvas);

  const options = { signal, passive: true } as const;
  if (still) window.addEventListener("scroll", ask, options);
  root.addEventListener(
    "pointermove",
    ({ clientX, clientY, pointerType }) => {
      if (pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.x = ((clientX - box.left) / box.width) * 2 - 1;
      pointer.y = 1 - ((clientY - box.top) / box.height) * 2;
    },
    options,
  );
  root.addEventListener(
    "pointerleave",
    () => {
      pointer.x = 9;
      pointer.y = 9;
    },
    options,
  );
  root.dataset.ready = "";

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(request);
    forget();
    resize.disconnect();
    watch.disconnect();
  });
};

import type { Draw } from "@/components/sketch/Sketch";
import { STAGES } from "@/content/system";
import { isDark, onTheme } from "@/lib/theme";
import { compile, toRgb } from "@/lib/webgl";
import { isPage, LETTERS, layOutEdge, noiseAt, writeWords } from "./cells";
import { layOutClouds } from "./clouds";
import { lookAt } from "./looks";
import { type Box, drawLetters, drawLogo, PADDING } from "./pictures";
import { BOX, CELLS, CLOUD, cloudVertex, LOGO, SKY } from "./shaders";

const CELL = { width: 15, height: 22 };
/** Pixels around the pointer in which the cells open. */
const REACH = 118;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

async function loadClouds() {
  const response = await fetch("/hero/clouds.webp");
  if (!response.ok) throw new Error(`Clouds: HTTP ${response.status}`);
  return createImageBitmap(await response.blob(), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

/** Sets uniforms by name. One that the program does not use is skipped. */
function setter(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const places = new Map<string, WebGLUniformLocation | null>();
  return (name: string, ...values: readonly number[]) => {
    let place = places.get(name);
    if (place === undefined) {
      place = gl.getUniformLocation(program, name);
      places.set(name, place);
    }
    const [x = 0, y = 0, z = 0, w = 0] = values;
    if (values.length === 1) gl.uniform1f(place, x);
    else if (values.length === 2) gl.uniform2f(place, x, y);
    else if (values.length === 3) gl.uniform3f(place, x, y, z);
    else gl.uniform4f(place, x, y, z, w);
  };
}

/**
 * The last shot of the film: the logo stands in the clouds, and the sun comes
 * up behind it. Above it the page falls apart into letters. The pointer opens
 * them, and only them.
 */
export const draw: Draw = async (canvas, signal) => {
  const footer = canvas.closest("footer");
  const holder = footer?.querySelector<HTMLElement>("[data-logo]");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true });
  if (!footer || !holder || !gl) return;

  const clouds = layOutClouds();
  const [sky, cloud, logo, cells, picture] = await Promise.all([
    compile(gl, BOX, SKY),
    compile(gl, cloudVertex(clouds.count), CLOUD),
    compile(gl, BOX, LOGO),
    compile(gl, BOX, CELLS),
    loadClouds().catch(() => null),
    document.fonts.ready,
  ]);
  if (!sky || !cloud || !logo || !cells || !picture || signal.aborted) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const style = getComputedStyle(canvas);
  const words = STAGES.flatMap(({ builds }) => builds);

  const texture = (
    unit: number,
    source: TexImageSource | null,
    mipmaps = true,
  ) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const filter = mipmaps ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (source) fill(unit, source);
  };
  const fill = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const MAPS = { clouds: 0, logo: 1, letters: 2, cells: 3 };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  texture(MAPS.clouds, picture);
  texture(MAPS.logo, null);
  texture(
    MAPS.letters,
    drawLetters(style.getPropertyValue("--font-funnel-display")),
  );
  texture(MAPS.cells, null, false);

  const programs = { sky, cloud, logo, cells };
  const set = {
    sky: setter(gl, sky),
    cloud: setter(gl, cloud),
    logo: setter(gl, logo),
    cells: setter(gl, cells),
  };
  const choose = (name: keyof typeof programs) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
    gl.useProgram(programs[name]);
  };
  const sample = (program: WebGLProgram, name: string, unit: number) =>
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  choose("cloud");
  sample(cloud, "map", MAPS.clouds);
  gl.uniform4fv(gl.getUniformLocation(cloud, "places"), clouds.places);
  gl.uniform4fv(gl.getUniformLocation(cloud, "looks"), clouds.looks);
  const first = gl.getUniformLocation(cloud, "first");
  choose("logo");
  sample(logo, "logo", MAPS.logo);
  choose("cells");
  sample(cells, "cells", MAPS.cells);
  sample(cells, "letters", MAPS.letters);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let view = { width: 1, height: 1 };
  let sign: Box = { x: 0, y: 0, width: 1, height: 1 };
  let footing = 1;
  let columns = 1;
  let rows = 1;
  let edge = new Float32Array(1);
  let lines = new Uint8Array(1);
  let state = new Uint8Array(4);
  let pages = new Float32Array(1);
  let opens = new Float32Array(1);

  let seconds = 0;
  let last = 0;
  let request = 0;
  let visible = false;
  let day = isDark() ? 0 : 1;
  let rise = 0;
  const pointer = { x: -999, y: -999, size: 0, inside: false };

  /** Decides what each cell shows: the page, the sky, or the words. */
  const updateCells = (delta: number, shift: number) => {
    const beat = Math.floor(seconds * 1.4);
    const grow = still ? 1 : 1 - Math.exp(-delta * 16);
    const reach = REACH * pointer.size;
    for (let row = 0; row < rows; row++) {
      const y = (row + 0.5) * CELL.height;
      for (let column = 0; column < columns; column++) {
        const i = row * columns + column;
        const seed = noiseAt(column, row + 17);
        const end = (edge[column] ?? 0) + shift;
        const page = isPage(column, row, end, Math.floor(beat + seed * 7) % 7);
        const paged = pages[i] ?? 0;
        pages[i] = paged + ((page ? 1 : 0) - paged) * grow;

        const x = (column + 0.5) * CELL.width;
        const low = Math.max(0, row - rows + 3) * 16;
        const far = Math.hypot(x - pointer.x, y - pointer.y) + seed * 34 + low;
        const open = far < reach ? 1 : 0;
        const pace = open ? 20 : 2.4 + noiseAt(column + 9, row) * 6;
        const now = opens[i] ?? 0;
        const next =
          now + (open - now) * (still ? 1 : 1 - Math.exp(-delta * pace));
        opens[i] = next;

        // More letters from row to row. Some change now and then.
        const shown = noiseAt(column + 3, row + 60) < 0.1 + 0.12 * row;
        const turn = Math.floor(seconds * 0.5 + seed * 30);
        const other = noiseAt(turn, seed * 99) < 0.4;
        const opened = next > 0.05;
        const letter =
          other && !opened
            ? 1 + Math.floor(noiseAt(turn, i) * (LETTERS.length - 3))
            : (lines[i] ?? 0);
        state[i * 4] = letter;
        state[i * 4 + 1] = Math.round((pages[i] ?? 0) * 255);
        state[i * 4 + 2] = opened ? Math.round(next * 255) : 0;
        state[i * 4 + 3] = opened || shown ? 255 : 0;
      }
    }
    gl.activeTexture(gl.TEXTURE0 + MAPS.cells);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      columns,
      rows,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      state,
    );
  };

  const frame = (now: number) => {
    request = 0;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) seconds += delta;

    // 0 when the footer peeks in at the bottom, 1 when it fills the screen.
    const { top, height } = footer.getBoundingClientRect();
    const screen = window.innerHeight;
    const room = Math.min(height, screen);
    const arrived = still ? 1 : clamp01((screen - top) / room);
    const follow = 1 - Math.exp(-delta * 7);
    rise += (clamp01((arrived - 0.3) / 0.7) - rise) * (still ? 1 : follow);
    const light = isDark() ? 0 : 0.12 + 0.88 * rise;
    day += (light - day) * (still ? 1 : 1 - Math.exp(-delta * 4));

    const wanted = pointer.inside ? 1 : 0;
    pointer.size += (wanted - pointer.size) * (1 - Math.exp(-delta * 9));
    // The blocks climb up into the page while the footer comes in.
    updateCells(delta, (1 - clamp01(arrived * 1.8)) * rows);

    const pad = sign.width * PADDING;
    // The letters end higher than the mark: that is where the clouds begin.
    const foot = sign.y + sign.height * footing;
    const sunk = (1 - rise) ** 2 * sign.height * 0.62;
    const box = [
      sign.x - pad,
      sign.y - pad + sunk,
      sign.width + 2 * pad,
      sign.height + 2 * pad,
    ];
    const unit = Math.max(view.width, sign.height * 3.1);
    const level = foot - unit * 0.075;
    const sun = [
      view.width * 0.63,
      level + (0.35 - 0.62 * day) * sign.height * 0.62,
    ];
    const colors = lookAt(day);
    const common = (name: keyof typeof programs) => {
      choose(name);
      set[name]("view", view.width, view.height);
      set[name]("day", day);
      set[name]("time", seconds + 40);
      set[name]("level", level);
      set[name]("sun", ...sun);
      for (const { name: color, color: value } of colors) {
        set[name](color, ...value);
      }
    };
    const all = [0, 0, view.width, view.height];

    common("sky");
    set.sky("haze", Math.max(60, level - sign.y + 20));
    set.sky("box", ...all);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    common("cloud");
    set.cloud("unit", unit);
    set.cloud("deck", foot);
    set.cloud("rise", rise);
    gl.uniform1i(first, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, clouds.behind);

    common("logo");
    set.logo("box", ...box);
    set.logo("away", view.width * 0.5, sign.y - sign.height * 0.55);
    set.logo("foot", foot);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    choose("cloud");
    gl.uniform1i(first, clouds.behind);
    gl.drawArraysInstanced(
      gl.TRIANGLE_STRIP,
      0,
      4,
      clouds.count - clouds.behind,
    );

    choose("cells");
    set.cells("view", view.width, view.height);
    set.cells("box", 0, 0, view.width, rows * CELL.height);
    set.cells("cell", CELL.width, CELL.height);
    set.cells("erase", 1);
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    set.cells("erase", 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (visible && !still) ask();
  };
  const ask = () => {
    request ||= requestAnimationFrame(frame);
  };

  const paint = () => {
    choose("cells");
    for (const [name, color] of [
      ["plain", "--footer-dot"],
      ["accent", "--footer-accent"],
    ] as const) {
      set.cells(name, ...toRgb(style.getPropertyValue(color)));
    }
    ask();
  };
  paint();
  const forget = onTheme(paint);

  const measure = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    view = { width, height };
    const ratio = Math.min(1.5, window.devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const from = canvas.getBoundingClientRect();
    const boxOf = (element: Element): Box => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left - from.left, y: top - from.top, width, height };
    };
    const [mark, letters] = [...holder.children].map(boxOf);
    if (!mark || !letters) return;
    sign = boxOf(holder);
    footing = (letters.y + letters.height * 1.12 - sign.y) / sign.height;
    const drawn = drawLogo(
      sign,
      mark,
      letters,
      Math.min(2400, Math.round(sign.width * ratio * 1.1)),
    );
    if (drawn) fill(MAPS.logo, drawn);

    // The footer lies over the end of the page by this much: see footer.css.
    const over = -Number.parseFloat(getComputedStyle(footer).marginTop);
    columns = Math.ceil(width / CELL.width);
    rows = Math.max(1, Math.round(over / CELL.height));
    edge = layOutEdge(columns, rows);
    lines = writeWords(columns, rows, words);
    state = new Uint8Array(columns * rows * 4);
    pages = new Float32Array(columns * rows);
    opens = new Float32Array(columns * rows);
    ask();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  resize.observe(holder);

  const watch = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    last = performance.now();
    if (visible) ask();
  });
  watch.observe(canvas);

  const options = { signal, passive: true } as const;
  if (still) window.addEventListener("scroll", ask, options);
  const aimAt = ({ clientX, clientY }: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = clientX - box.left;
    pointer.y = clientY - box.top;
    pointer.inside = pointer.y < rows * CELL.height;
    if (still) ask();
  };
  footer.addEventListener("pointermove", aimAt, options);
  footer.addEventListener("pointerdown", aimAt, options);
  footer.addEventListener(
    "pointerleave",
    () => {
      pointer.inside = false;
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

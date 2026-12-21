import {
  CanvasTexture,
  type ColorSpace,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

type Draw = (
  context: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
) => void;

export function canvasTexture(
  width: number,
  height: number,
  draw: Draw,
  colorSpace: ColorSpace = NoColorSpace,
) {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is not available");
  draw(context, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  return texture;
}

/** A colour texture that repeats across a surface. */
function tile(
  width: number,
  height: number,
  repeat: [number, number],
  draw: Draw,
) {
  const texture = canvasTexture(width, height, draw, SRGBColorSpace);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = 4;
  return texture;
}

function gradient(
  gradient: CanvasGradient,
  stops: readonly (readonly [number, string])[],
) {
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

const white = (alpha: number) => `rgba(255,255,255,${alpha})`;

function softDisc(size: number, stops: readonly (readonly [number, number])[]) {
  return canvasTexture(size, size, (g) => {
    const half = size / 2;
    g.fillStyle = gradient(
      g.createRadialGradient(half, half, 0, half, half, half),
      stops.map(([offset, alpha]) => [offset, white(alpha)] as const),
    );
    g.fillRect(0, 0, size, size);
  });
}

export const glowTexture = () =>
  softDisc(128, [
    [0, 1],
    [0.22, 0.5],
    [1, 0],
  ]);

export const smokeTexture = () =>
  softDisc(64, [
    [0, 0.85],
    [0.45, 0.4],
    [1, 0],
  ]);

/** Fades from the lamp down to the ground. */
export const lightConeTexture = () =>
  canvasTexture(4, 128, (g, w, h) => {
    g.fillStyle = gradient(g.createLinearGradient(0, 0, 0, h), [
      [0, white(1)],
      [0.5, white(0.32)],
      [1, white(0)],
    ]);
    g.fillRect(0, 0, w, h);
  });

export const headlightBeamTexture = () =>
  canvasTexture(128, 64, (g) => {
    g.fillStyle = gradient(g.createRadialGradient(0, 32, 0, 0, 32, 128), [
      [0, white(0.95)],
      [0.55, white(0.25)],
      [1, white(0)],
    ]);
    g.beginPath();
    g.moveTo(0, 25);
    g.lineTo(128, 0);
    g.lineTo(128, 64);
    g.lineTo(0, 39);
    g.closePath();
    g.fill();
  });

export const floorTexture = () =>
  tile(256, 256, [2.2, 1.7], (g, w, h) => {
    g.fillStyle = "#15181A";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#1F2427";
    for (let i = 0; i <= 4; i++) {
      g.fillRect((i * w) / 4 - 1, 0, 2, h);
      g.fillRect(0, (i * h) / 4 - 1, w, 2);
    }
  });

export const wallTexture = () =>
  tile(256, 256, [3, 1], (g, w, h) => {
    g.fillStyle = "#181C1F";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#101315";
    for (let i = 0; i < 4; i++) g.fillRect((i * w) / 4, 0, 3, h);
    g.fillStyle = "#20262A";
    g.fillRect(0, Math.round(h * 0.7), w, 2);
  });

export const rollerDoorTexture = () =>
  tile(32, 128, [1, 1], (g, w, h) => {
    for (let i = 0; i < 18; i++) {
      g.fillStyle = i % 2 ? "#2C3136" : "#383E44";
      g.fillRect(0, (i * h) / 18, w, h / 18 + 1);
    }
  });

const stripe = (index: number) => (index % 2 ? "#E8DECB" : "#7A2B25");

export const awningTexture = () =>
  tile(384, 64, [1, 1], (g, _w, h) => {
    for (let i = 0; i < 24; i++) {
      g.fillStyle = stripe(i);
      g.fillRect(i * 16, 0, 16, h);
    }
  });

/** The awning's scalloped edge. */
export const valanceTexture = () =>
  tile(384, 48, [1, 1], (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      g.fillStyle = stripe(i);
      g.fillRect(i * 16, 0, 16, 24);
      g.beginPath();
      g.arc(i * 16 + 8, 24, 8, 0, Math.PI);
      g.fill();
    }
  });

/** A lit room behind a window: ceiling light, then curtains or blinds. */
export const roomTexture = (kind: "curtains" | "blinds") =>
  canvasTexture(
    64,
    96,
    (g) => {
      const curtains = kind === "curtains";
      g.fillStyle = gradient(g.createLinearGradient(0, 0, 0, 96), [
        [0, curtains ? "#FFD9A3" : "#FFE4BE"],
        [1, curtains ? "#B8794A" : "#C9935C"],
      ]);
      g.fillRect(0, 0, 64, 96);
      g.fillStyle = gradient(g.createRadialGradient(32, 16, 0, 32, 16, 30), [
        [0, "rgba(255,246,226,0.95)"],
        [1, "rgba(255,246,226,0)"],
      ]);
      g.fillRect(0, 0, 64, 96);
      if (curtains) {
        g.fillStyle = "rgba(104,56,32,0.85)";
        g.fillRect(0, 0, 11, 96);
        g.fillRect(53, 0, 11, 96);
        g.fillStyle = "rgba(58,34,20,0.8)";
        g.fillRect(15, 70, 34, 26);
        return;
      }
      g.fillStyle = "rgba(110,72,44,0.32)";
      for (let y = 2; y < 42; y += 5) g.fillRect(0, y, 64, 2);
      g.fillStyle = "rgba(52,36,24,0.82)";
      g.fillRect(7, 76, 30, 20);
      g.fillStyle = "rgba(38,58,40,0.88)";
      g.beginPath();
      g.arc(50, 72, 8, 0, Math.PI * 2);
      g.fill();
      g.fillRect(47, 78, 6, 18);
    },
    SRGBColorSpace,
  );

/** The spinning studio above the gym. */
export const studioTexture = () =>
  canvasTexture(
    128,
    64,
    (g) => {
      g.fillStyle = gradient(g.createLinearGradient(0, 0, 0, 64), [
        [0, "#E9F2FF"],
        [1, "#7F93AE"],
      ]);
      g.fillRect(0, 0, 128, 64);
      g.fillStyle = white(0.9);
      g.fillRect(6, 4, 116, 3);
      g.strokeStyle = "rgba(28,34,44,0.9)";
      g.fillStyle = "rgba(28,34,44,0.9)";
      g.lineWidth = 3;
      for (const x of [22, 64, 106]) {
        g.beginPath();
        g.arc(x - 9, 52, 7, 0, Math.PI * 2);
        g.arc(x + 9, 52, 7, 0, Math.PI * 2);
        g.stroke();
        g.fillRect(x - 3, 30, 5, 12);
        g.beginPath();
        g.arc(x, 24, 5, 0, Math.PI * 2);
        g.fill();
      }
    },
    SRGBColorSpace,
  );

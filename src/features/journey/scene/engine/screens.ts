import { SRGBColorSpace } from "three";
import { canvasTexture } from "./textures";

const DARK = "#05231B";
const DEEP = "#0B3A2C";
const GREEN = "#17A877";
const MINT = "#A7F3D0";
const PALE = "#E6FBF2";
const GOLD = "#E9BE62";

type Context = OffscreenCanvasRenderingContext2D;

const box = (
  g: Context,
  color: string,
  [x, y, w, h]: readonly [number, number, number, number],
  radius = 4,
) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, radius);
  g.fill();
};

const text = (
  g: Context,
  words: string,
  [x, y]: readonly [number, number],
  size: number,
  color = PALE,
) => {
  g.fillStyle = color;
  g.font = `600 ${size}px system-ui, sans-serif`;
  g.fillText(words, x, y);
};

const curve = (
  g: Context,
  points: readonly (readonly [number, number])[],
  color: string,
  width: number,
) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.stroke();
};

/** What is on each machine's screen. The parts that move lie on top. */
const PICTURES = {
  /** A shop's page: a headline, a big button and three products. */
  website: {
    size: [480, 304],
    draw(g: Context) {
      box(g, PALE, [0, 0, 480, 304], 0);
      box(g, DARK, [18, 16, 58, 12]);
      for (const x of [330, 372, 414]) box(g, "#7FA598", [x, 18, 30, 8]);
      box(g, DARK, [18, 58, 196, 20]);
      box(g, DARK, [18, 86, 150, 20]);
      box(g, "#7FA598", [18, 120, 170, 8]);
      box(g, "#7FA598", [18, 134, 130, 8]);
      box(g, GREEN, [18, 156, 104, 30], 15);
      box(g, "#BFE5D6", [244, 50, 218, 136], 10);
      g.fillStyle = GREEN;
      g.beginPath();
      g.arc(353, 128, 42, 0, Math.PI * 2);
      g.fill();
      box(g, DEEP, [312, 122, 82, 64], 8);
    },
  },
  /** Deals move from new, to talking, to won. */
  pipeline: {
    size: [384, 320],
    draw(g: Context) {
      box(g, DARK, [0, 0, 384, 320], 0);
      for (const [i, label] of ["New", "Offer", "Won"].entries()) {
        const x = 14 + i * 122;
        box(g, DEEP, [x, 14, 112, 292], 10);
        text(g, label, [x + 12, 44], 21, i === 2 ? GOLD : MINT);
      }
      for (const [x, y, color] of [
        [24, 60, "#2B7B62"],
        [24, 118, "#2B7B62"],
        [24, 176, "#2B7B62"],
        [146, 60, GREEN],
        [146, 118, GREEN],
        [268, 60, GOLD],
        [268, 118, GOLD],
        [268, 176, GOLD],
      ] as const) {
        box(g, color, [x, y, 92, 46], 7);
        box(g, "#05231B", [x + 10, y + 12, 44, 7], 3);
        box(g, "#05231B", [x + 10, y + 27, 26, 7], 3);
      }
    },
  },
  /** An app that brings a customer back. */
  app: {
    size: [240, 488],
    draw(g: Context) {
      box(g, PALE, [0, 0, 240, 488], 0);
      text(g, "Welcome back", [18, 62], 23, DARK);
      box(g, GREEN, [16, 84, 208, 108], 14);
      text(g, "8 of 10", [32, 122], 24);
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i < 8 ? GOLD : "#0E7F5A";
        g.beginPath();
        g.arc(40 + (i % 5) * 26, 146 + Math.floor(i / 5) * 24, 8, 0, 7);
        g.fill();
      }
      box(g, DARK, [16, 420, 208, 48], 24);
      text(g, "Order again", [62, 451], 20);
    },
  },
  /** Everyone who could buy, and the part of the market that will. */
  market: {
    size: [360, 360],
    draw(g: Context) {
      box(g, DARK, [0, 0, 360, 360], 0);
      g.lineWidth = 2;
      g.strokeStyle = "#1E6B54";
      for (const radius of [58, 112, 166]) {
        g.beginPath();
        g.arc(180, 180, radius, 0, Math.PI * 2);
        g.stroke();
      }
      box(g, "#123F31", [179, 8, 2, 344], 0);
      box(g, "#123F31", [8, 179, 344, 2], 0);
      g.fillStyle = "#1E6B54";
      g.beginPath();
      g.moveTo(180, 180);
      g.arc(180, 180, 166, -1.25, -0.25);
      g.fill();
      for (let i = 0; i < 90; i++) {
        const angle = i * 2.39996;
        const radius = 17 * Math.sqrt(i);
        const x = 180 + Math.cos(angle) * radius;
        const y = 180 + Math.sin(angle) * radius;
        g.fillStyle = angle % 6.283 > 5.03 ? MINT : "#3E8F75";
        g.beginPath();
        g.arc(x, y, 3.6, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
  /** One offer, and how much of the budget each channel gets. */
  campaign: {
    size: [560, 326],
    draw(g: Context) {
      box(g, DARK, [0, 0, 560, 326], 0);
      box(g, GREEN, [20, 20, 226, 286], 14);
      text(g, "New", [42, 92], 56);
      text(g, "offer", [42, 150], 56);
      box(g, GOLD, [42, 246, 118, 36], 18);
      for (const [i, label] of ["Search", "Ads", "Social", "Email"].entries()) {
        text(g, label, [272, 44 + i * 55.7], 19, MINT);
        box(g, DEEP, [293, 53 + i * 55.7, 236, 29], 8);
      }
    },
  },
  /** Profit, month by month. */
  profit: {
    size: [640, 390],
    draw(g: Context) {
      box(g, DARK, [0, 0, 640, 390], 0);
      text(g, "Profit", [28, 52], 34);
      for (let y = 100; y < 380; y += 62) box(g, DEEP, [28, y, 584, 2], 1);
      curve(
        g,
        [
          [54, 306],
          [146, 286],
          [238, 262],
          [330, 214],
          [422, 176],
          [514, 120],
          [590, 66],
        ],
        GOLD,
        7,
      );
      curve(
        g,
        [
          [556, 66],
          [592, 64],
          [594, 100],
        ],
        GOLD,
        7,
      );
    },
  },
} as const;

export type Picture = keyof typeof PICTURES;

export function screenTexture(name: Picture) {
  const { size, draw } = PICTURES[name];
  const texture = canvasTexture(size[0], size[1], draw, SRGBColorSpace);
  texture.anisotropy = 8;
  return texture;
}

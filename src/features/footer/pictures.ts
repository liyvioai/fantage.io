import { MARK, LETTERS as WORDMARK } from "@/components/ui/Logo";
import { LETTERS } from "./cells";

export type Box = { x: number; y: number; width: number; height: number };

const paper = (width: number, height: number) =>
  new OffscreenCanvas(width, height).getContext("2d");

/** Room around the logo, for its depth and its soft edges. */
export const PADDING = 0.04;

/**
 * The logo in its three colours: red is the letters, green and blue are the
 * two colours of the mark. The boxes say where the page has put both parts.
 */
export function drawLogo(all: Box, mark: Box, letters: Box, width: number) {
  const pad = all.width * PADDING;
  const scale = width / (all.width + 2 * pad);
  const context = paper(width, Math.round((all.height + 2 * pad) * scale));
  if (!context) return null;
  context.globalCompositeOperation = "lighter";
  const put = (path: string, color: string, box: Box, view: number[]) => {
    const [left = 0, top = 0, wide = 1] = view;
    const size = (box.width / wide) * scale;
    context.setTransform(
      size,
      0,
      0,
      size,
      (box.x - all.x + pad) * scale - left * size,
      (box.y - all.y + pad) * scale - top * size,
    );
    context.fillStyle = color;
    context.fill(new Path2D(path));
  };
  put(WORDMARK, "#f00", letters, [109.4, 21.8, 267]);
  put(MARK.green, "#0f0", mark, [0, 0, 100.42]);
  put(MARK.grey, "#00f", mark, [0, 0, 100.42]);
  return context.canvas;
}

export const SHEET = { columns: 8, cell: 64 };

/** All letters of the grid on one sheet. */
export function drawLetters(font: string) {
  const { columns, cell } = SHEET;
  const context = paper(columns * cell, columns * cell);
  if (!context) return null;
  context.font = `600 46px ${font}, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#fff";
  for (const [i, letter] of [...LETTERS].entries()) {
    const x = ((i % columns) + 0.5) * cell;
    const y = (Math.floor(i / columns) + 0.5) * cell + 16;
    context.fillText(letter, x, y);
  }
  return context.canvas;
}

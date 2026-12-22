/** Letters the grid can show. The place in this text is the number of a letter. */
export const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ&-";

/** A number from 0 to 1 that is always the same for the same place. */
export function noiseAt(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const smooth = (value: number) => value * value * (3 - 2 * value);

/** Hills: a soft line between random heights. */
function hillAt(x: number, seed: number) {
  const from = Math.floor(x);
  const share = smooth(x - from);
  const a = noiseAt(from, seed);
  return a + (noiseAt(from + 1, seed) - a) * share;
}

/** Rows over which the page falls apart into single blocks. */
const SPREAD = 4;

/**
 * How many rows the page reaches down in each column. The footer starts where
 * the page falls apart, like the skyline of a city.
 */
export function layOutEdge(columns: number, rows: number) {
  return Float32Array.from({ length: columns }, (_, column) => {
    const hills = hillAt(column / 13, 3) * 0.65 + hillAt(column / 5, 8) * 0.35;
    return 1 + hills * Math.max(1, rows - 3.2);
  });
}

/** Whether a cell still belongs to the page. `beat` lets a few change. */
export function isPage(column: number, row: number, edge: number, beat = 0) {
  if (row < edge - 1) return true;
  // Neighbours often share a number, which makes wide blocks.
  const joined = column - (noiseAt(column, row + 40) < 0.45 ? 1 : 0);
  const chance = noiseAt(joined, row);
  const changing = noiseAt(column, row + 90) < 0.1;
  const now = changing ? (chance + beat * 0.37) % 1 : chance;
  return now > (row - edge + 1) / SPREAD;
}

/** Fills the rows with words, each row from another start. */
export function writeWords(
  columns: number,
  rows: number,
  words: readonly string[],
) {
  const line = `${words.join("  ").toUpperCase()}  `;
  const letters = new Uint8Array(columns * rows);
  for (let row = 0; row < rows; row++) {
    const start = Math.floor(noiseAt(row, 5) * line.length);
    for (let column = 0; column < columns; column++) {
      const letter = line[(start + column) % line.length] ?? " ";
      letters[row * columns + column] = Math.max(0, LETTERS.indexOf(letter));
    }
  }
  return letters;
}

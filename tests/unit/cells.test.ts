import { describe, expect, it } from "vitest";
import {
  isPage,
  LETTERS,
  layOutEdge,
  writeWords,
} from "@/features/footer/cells";

const COLUMNS = 120;
const ROWS = 7;

describe("the letters above the footer", () => {
  it("starts as page and ends as sky", () => {
    const edge = layOutEdge(COLUMNS, ROWS);
    const pages = (row: number) =>
      Array.from(edge, (end, column) => isPage(column, row, end)).filter(
        Boolean,
      ).length;
    expect(pages(0)).toBe(COLUMNS);
    expect(pages(ROWS - 1)).toBeLessThan(COLUMNS * 0.15);
    for (let row = 1; row < ROWS; row++) {
      expect(pages(row)).toBeLessThanOrEqual(pages(row - 1));
    }
  });

  it("writes the words in full, in letters that it can draw", () => {
    const words = ["Landing pages", "Win-back", "Search and AI search"];
    const letters = writeWords(COLUMNS, 1, words);
    const line = Array.from(letters, (letter) => LETTERS[letter]).join("");
    for (const word of words) expect(line).toContain(word.toUpperCase());
  });
});

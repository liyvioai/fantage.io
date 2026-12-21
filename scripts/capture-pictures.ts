/**
 * Makes the still pictures of the film: one per chapter for visitors without
 * the 3D scene, and the share image.
 * Start `pnpm dev`, then run `node scripts/capture-pictures.ts`. Needs a
 * graphics card. Set CHROMIUM_PATH to use another browser.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const PAGE = process.env.PAGE ?? "http://localhost:3000";
const FOLDER = "public/hero";
/** The scene behind the share image, which cannot read AVIF. */
const SHARE_SCENE = "src/app/share-scene.jpg";

/**
 * Wider than any window. The film's lens follows the height of the window, so
 * a picture that is only cropped at its sides matches the live scene exactly.
 */
const WIDE = { width: 2160, height: 900, scale: 1 };
/** On a phone the lens follows the width. */
const TALL = { width: 460, height: 1000, scale: 1.5 };

type Picture = {
  file: string;
  screen: typeof WIDE;
  /** Where the camera is, and seconds into the scene. */
  stop: number;
  time: number;
  maxKB: number;
};

/** The first one is what everybody sees until the scene runs. */
const PICTURES: Picture[] = [
  ...[0, 2, 3, 7, 8].flatMap((stop) => {
    const time = stop === 0 ? 3 : 14;
    const name = `${FOLDER}/night-${stop}`;
    return [
      { file: `${name}-wide.avif`, screen: WIDE, stop, time, maxKB: 110 },
      { file: `${name}-tall.avif`, screen: TALL, stop, time, maxKB: 60 },
    ];
  }),
  {
    file: SHARE_SCENE,
    screen: { width: 1200, height: 630, scale: 1 },
    stop: 0,
    time: 3,
    maxKB: 200,
  },
];

const toAvif = async (png: Buffer, maxKB: number) => {
  for (let quality = 62; quality >= 30; quality -= 4) {
    const avif = await sharp(png).avif({ quality, effort: 6 }).toBuffer();
    if (avif.length <= maxKB * 1024) return avif;
  }
  throw new Error(`Cannot get the picture below ${maxKB} KB`);
};

/** `node scripts/capture-pictures.ts night-3` only makes files with that name. */
const only = process.argv[2] ?? "";
const { CHROMIUM_PATH } = process.env;
const browser = await chromium.launch({
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"],
  ...(CHROMIUM_PATH && { executablePath: CHROMIUM_PATH }),
});
await mkdir(FOLDER, { recursive: true });

for (const picture of PICTURES) {
  const { file, screen, stop, time, maxKB } = picture;
  if (!file.includes(only)) continue;
  const { width, height, scale } = screen;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
  });
  await page.goto(`${PAGE}/?scene-time=${time}&scene-at=${stop}`);
  await page.waitForFunction(() => window.journeyScene, null, {
    timeout: 60_000,
  });
  // Only the scene: the words are HTML on top of it.
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      [data-stage] canvas { visibility: visible !important }`,
  });
  const png = await page.screenshot({ animations: "disabled" });
  const image = file.endsWith(".avif")
    ? await toAvif(png, maxKB)
    : await sharp(png).jpeg({ quality: 84 }).toBuffer();
  await writeFile(file, image);
  console.log(file, `${Math.round(image.length / 1024)} KB`);
  await page.close();
}
await browser.close();

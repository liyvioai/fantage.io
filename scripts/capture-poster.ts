/**
 * Makes the hero posters: the 3D scene with Fantage on, as AVIF.
 * Start `pnpm dev`, then run `node scripts/capture-poster.ts`. Needs a
 * graphics card. Set CHROMIUM_PATH to use another browser.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const PAGE = process.argv[2] ?? "http://localhost:3000";
const FOLDER = "public/hero";
/** Seconds into the scene: Fantage is on and the coins are high. */
const MOMENT = 14;

/**
 * Named after the screens they are for. The desktop one is wider than most
 * screens: the page then crops the sides, exactly like the live camera does.
 */
const POSTERS = [
  { name: "1440", width: 1710, height: 900, scale: 1, maxKB: 120 },
  { name: "768", width: 768, height: 900, scale: 1.5, maxKB: 90 },
  { name: "390", width: 390, height: 844, scale: 2, maxKB: 60 },
];

const toAvif = async (png: Buffer, maxKB: number) => {
  for (let quality = 62; quality >= 30; quality -= 4) {
    const avif = await sharp(png).avif({ quality, effort: 7 }).toBuffer();
    if (avif.length <= maxKB * 1024) return { avif, quality };
  }
  throw new Error(`Cannot get the poster below ${maxKB} KB`);
};

/** The scene behind the share image, which cannot read AVIF. */
const SHARE_SCENE = "src/app/share-scene.jpg";

const { CHROMIUM_PATH } = process.env;
const browser = await chromium.launch({
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"],
  ...(CHROMIUM_PATH && { executablePath: CHROMIUM_PATH }),
});
await mkdir(FOLDER, { recursive: true });

for (const { name, width, height, scale, maxKB } of POSTERS) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
  });
  await page.goto(`${PAGE}/?scene-time=${MOMENT}`);
  // The scene only starts when it is in view.
  const stage = page.locator("[data-hero=stage]");
  await stage.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.heroScene, null, { timeout: 60_000 });
  // Only the scene: the copy and the labels are HTML on top of it.
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      [data-hero=stage], [data-hero=stage] canvas { visibility: visible !important }`,
  });
  const png = await stage.screenshot({
    animations: "disabled",
    timeout: 10_000,
  });
  const { avif, quality } = await toAvif(png, maxKB);
  const file = `${FOLDER}/poster-${name}.avif`;
  await writeFile(file, avif);
  console.log(file, `${Math.round(avif.length / 1024)} KB`, `q${quality}`);
  if (name === "1440") {
    await sharp(png)
      .resize(1200, 630, { position: "right" })
      .jpeg({ quality: 82 })
      .toFile(SHARE_SCENE);
  }
  await page.close();
}
await browser.close();

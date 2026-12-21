import { expect, type Locator, type Page, test } from "@playwright/test";
import { RESULTS } from "@/content/home";
import { NIGHT } from "@/content/journey";
import { LAUNCH, WEEKS } from "@/content/launch";
import { STAGES } from "@/content/system";

/** Pictures instead of the 3D scene, so the tests also run without a GPU. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    });
  });
  await page.goto("/");
});

test("nothing makes the page scroll sideways", async ({ page }) => {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(extra).toBe(0);
});

test("every section fits on a laptop screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones scroll");
  await page.setViewportSize({ width: 1536, height: 730 });
  for (const id of [
    "gtm",
    "calculator",
    "results",
    "how",
    "about",
    "faq",
    "contact",
  ]) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(Math.round(box?.height ?? 0), id).toBeLessThanOrEqual(735);
  }
});

const SOON = { timeout: 1000 };

/** Tries again until the code of a section has loaded and answers. */
const whenLive = (attempt: () => Promise<void>) => expect(attempt).toPass();

/** Playwright scrolls the page when it clicks a button that is still moving. */
const settled = (button: Locator) =>
  button.evaluate((element) =>
    Promise.all(
      element.getAnimations({ subtree: true }).map(({ finished }) => finished),
    ).then(() => {}),
  );

/** Puts the top of a section at the top of the screen. */
const jumpTo = (page: Page, id: string) =>
  page.evaluate(
    (id) =>
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
    id,
  );

test("the header is clear at the top, then glass that fits the page", async ({
  page,
}) => {
  const header = page.locator("header.site-nav");
  await expect(header).not.toHaveAttribute("data-scrolled");
  await jumpTo(page, "how");
  await expect(header).toHaveAttribute("data-scrolled");
  await expect(header).toHaveClass(/\bthemed\b/);
  await jumpTo(page, "calculator");
  await expect(header).not.toHaveClass(/\bthemed\b/);
});

test("the theme button comes after the film, and remembers the choice", async ({
  page,
}) => {
  const theme = page.getByRole("switch", { name: "Dark theme" });
  await expect(theme).toBeHidden();
  await jumpTo(page, "system");
  await expect(theme).toBeVisible();
  await expect(theme).not.toBeChecked();
  await settled(theme);
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await jumpTo(page, "system");
  await expect(theme).toBeChecked();
  await settled(theme);
  await theme.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
});

test("the switch turns profit into loss and back", async ({ page }) => {
  const morning = page.locator(".chapter", {
    has: page.getByRole("heading", { name: NIGHT.morning.title }),
  });
  const power = morning.getByRole("switch");
  await power.scrollIntoViewIfNeeded();
  const kept = morning.locator("dd").last();
  await expect(power).toBeChecked();
  await expect(kept).toHaveClass(/text-gain/);
  await power.click();
  await expect(power).not.toBeChecked();
  await expect(kept).toHaveClass(/text-loss/);
  await power.click();
  await expect(kept).toHaveClass(/text-gain/);
});

test("every stage of the system says what we build", async ({ page }) => {
  for (const { id, title, builds } of STAGES) {
    const stage = page.locator(`#${id}`);
    await expect(stage.getByRole("heading", { name: title })).toBeAttached();
    await expect(stage.getByRole("listitem")).toHaveCount(builds.length);
  }
});

test("the launch plan shows the week the visitor picks", async ({ page }) => {
  const plan = page.locator("#gtm");
  const week = WEEKS[8];
  await plan.scrollIntoViewIfNeeded();
  await whenLive(async () => {
    await plan.getByLabel(LAUNCH.slider).fill("8");
    await plan.getByLabel(LAUNCH.slider).fill("9");
    await expect(plan.getByText(week?.news ?? "")).toBeVisible(SOON);
  });
  await expect(plan).toContainText(`Search ${week?.split?.[0]}%`);
});

test("the results show what the visitor asks for", async ({ page }) => {
  const results = page.locator("#results");
  await results.scrollIntoViewIfNeeded();
  for (const { name, unit } of RESULTS.measures) {
    const button = results.getByRole("button", { name });
    await whenLive(async () => {
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true", SOON);
    });
    await expect(results).toContainText(unit);
  }
});

test("the calculator follows its sliders", async ({ page }) => {
  const result = page.locator("#calculator output");
  await expect(result).toContainText("$7,200");
  await result.scrollIntoViewIfNeeded();
  await whenLive(async () => {
    await page.getByLabel("Lost on the way").fill("40");
    await page.getByLabel("Lost on the way").fill("80");
    await expect(page.locator("#calculator")).toContainText("80%", SOON);
  });
});

test("an empty form names what is missing", async ({ page }) => {
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please add your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
});

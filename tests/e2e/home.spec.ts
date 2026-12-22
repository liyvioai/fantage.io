import { expect, type Locator, type Page, test } from "@playwright/test";
import { FACTORY, FACTORY_JOBS } from "@/content/factory";
import { FOUNDERS } from "@/content/founders";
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
  for (const part of [
    "#gtm",
    "#factory",
    "#calculator",
    "#results",
    "#how",
    ".founders-screen",
    "#faq",
    "#booking",
    "footer",
  ]) {
    const box = await page.locator(part).boundingBox();
    expect(Math.round(box?.height ?? 0), part).toBeLessThanOrEqual(735);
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

test("a job moves to the system and back", async ({ page }) => {
  const factory = page.locator("#factory");
  const [job] = FACTORY_JOBS;
  const button = factory.getByRole("button", { name: job.name });
  await factory.scrollIntoViewIfNeeded();
  for (const [pressed, words] of [
    ["false", FACTORY.byHand],
    ["true", job.system],
  ] as const) {
    await whenLive(async () => {
      if ((await button.getAttribute("aria-pressed")) !== pressed) {
        await button.click();
      }
      await expect(button).toHaveAttribute("aria-pressed", pressed, SOON);
    });
    await expect(button).toContainText(words);
  }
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

/** Scrolls a number of screens past the top of a section. */
const scrollPast = (page: Page, id: string, screens: number) =>
  page.evaluate(
    ([id, screens]) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top ?? 0;
      window.scrollTo({
        top: window.scrollY + top + screens * window.innerHeight,
        behavior: "instant",
      });
    },
    [id, screens] as const,
  );

test("the cube turns from the first founder to the second", async ({
  page,
}) => {
  const [first, second] = FOUNDERS.map(({ name }) =>
    page.getByRole("heading", { name }),
  ) as [Locator, Locator];
  const facing = async (name: Locator) => {
    const box = await name.boundingBox();
    // A face that is turned away has no height, or on a phone no width.
    return (box?.height ?? 0) > 20 && (box?.width ?? 0) > 60;
  };
  await whenLive(async () => {
    await scrollPast(page, "about", 0.2);
    expect(await facing(first)).toBe(true);
    expect(await facing(second)).toBe(false);
  });
  await whenLive(async () => {
    await scrollPast(page, "about", 1.55);
    expect(await facing(first)).toBe(false);
    expect(await facing(second)).toBe(true);
  });
});

test("the wheel glides and the cursor is ours, except in text fields", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Touch screens keep their own scroll and no cursor");
  await page.mouse.move(400, 300);
  await expect(page.locator(".followers")).toBeAttached();
  await page.mouse.wheel(0, 700);
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)))
    .toBeGreaterThan(690);

  const cursorOf = (part: string) =>
    page
      .locator(part)
      .first()
      .evaluate((element) => getComputedStyle(element).cursor);
  expect(await cursorOf("h1")).toContain("arrow.svg");
  expect(await cursorOf("header a")).toContain("point.svg");
  expect(await cursorOf("#contact textarea")).toBe("text");
});

test("a link in the header glides to its section", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The links are in the menu");
  await page.mouse.move(400, 300);
  await expect(page.locator(".followers")).toBeAttached();
  await page.getByRole("link", { name: "How it works" }).first().click();
  await expect
    .poll(async () => {
      const box = await page.locator("#how").boundingBox();
      return Math.abs(box?.y ?? 999);
    })
    .toBeLessThan(3);
});

test("a phone keeps its own scroll", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only for touch screens");
  await jumpTo(page, "how");
  await page.waitForTimeout(500);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator(".followers")).toHaveCount(0);
});

for (const [name, width, height] of [
  ["small phone", 360, 640],
  ["phone", 390, 844],
  ["upright tablet", 820, 1180],
  ["large upright tablet", 1024, 1366],
  ["sideways tablet", 1024, 768],
  ["sideways phone", 844, 390],
] as const) {
  test(`the founders fit on a ${name}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "only for touch screens");
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => {
      const about = document.querySelector("#about");
      const top = (about?.getBoundingClientRect().top ?? 0) + window.scrollY;
      window.scrollTo({ top: top + 2, behavior: "instant" });
    });
    const panel = page.locator("[data-face='0'] > .founder-face").nth(1);
    await expect(panel).toBeInViewport({ ratio: 0.97 });
    const cut = await panel.evaluate(
      (face) => face.scrollHeight - face.clientHeight,
    );
    expect(cut).toBeLessThanOrEqual(1);
  });
}

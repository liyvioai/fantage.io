import { expect, test } from "@playwright/test";
import { BUILD } from "@/content/home";
import { NIGHT } from "@/content/journey";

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
    "build",
    "calculator",
    "how",
    "results",
    "about",
    "faq",
    "contact",
  ]) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(Math.round(box?.height ?? 0), id).toBeLessThanOrEqual(735);
  }
});

test("the header is clear at the top, then glass that fits the page", async ({
  page,
}) => {
  const header = page.locator("header.site-nav");
  await expect(header).not.toHaveAttribute("data-scrolled");
  await page.locator("#how").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    document.querySelector("#how")?.scrollIntoView({ behavior: "instant" }),
  );
  await expect(header).toHaveAttribute("data-scrolled");
  await expect(header).toHaveClass(/\bday\b/);
  await page.evaluate(() =>
    document.querySelector("#contact")?.scrollIntoView({ behavior: "instant" }),
  );
  await expect(header).not.toHaveClass(/\bday\b/);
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

test("each goal shows what we would build for it", async ({ page }) => {
  for (const { label, build } of BUILD.goals) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.getByText(build)).toBeVisible();
  }
});

test("the calculator follows its sliders", async ({ page }) => {
  const result = page.locator("#calculator output");
  await expect(result).toContainText("$7,200");
  await page.getByLabel("Lost on the way").fill("80");
  await expect(page.locator("#calculator")).toContainText("80%");
});

test("an empty form names what is missing", async ({ page }) => {
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please add your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
});

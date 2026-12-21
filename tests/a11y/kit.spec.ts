import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the kit has no accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/__kit");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

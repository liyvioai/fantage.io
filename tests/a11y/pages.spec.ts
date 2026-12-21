import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/privacy", "/terms", "/no-such-page"].flatMap((path) =>
  ["light", "dark"].map((theme) => ({ path, theme })),
);

for (const { path, theme } of PAGES) {
  test(`${path} has no accessibility violations, ${theme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Pictures instead of the 3D scene, so every run sees the same page.
    await page.addInitScript((theme) => {
      localStorage.setItem("theme", theme);
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true },
      });
    }, theme);
    await page.goto(path);
    // Axe cannot see the picture of the morning sky behind these words.
    await page.addStyleTag({
      content: ".chapter.day { background: var(--color-mist) }",
    });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

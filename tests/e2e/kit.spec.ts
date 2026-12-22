import { expect, type Locator, test } from "@playwright/test";

const css = (locator: Locator, property: string) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );

const toRgb = (hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgb(${value >> 16}, ${(value >> 8) & 255}, ${value & 255})`;
};

test.beforeEach(async ({ page }) => {
  await page.goto("/__kit");
});

test("colour tokens render the exact values", async ({ page }) => {
  const swatches = await page.locator("[data-swatch]").all();
  expect(swatches).toHaveLength(19);
  for (const swatch of swatches) {
    const value = (await swatch.getAttribute("data-swatch")) ?? "";
    expect(await css(swatch, "background-color")).toBe(toRgb(value));
  }
});

test("radius tokens render the exact values", async ({ page }) => {
  for (const box of await page.locator("[data-radius]").all()) {
    const value = await box.getAttribute("data-radius");
    expect(await css(box, "border-top-left-radius")).toBe(value);
  }
});

test("buttons have the right heights", async ({ page }) => {
  for (const variant of ["primary", "glass", "ghost"]) {
    await expect(page.getByTestId(`${variant}-sm`)).toHaveCSS("height", "44px");
    await expect(page.getByTestId(`${variant}-md`)).toHaveCSS("height", "52px");
    await expect(page.getByTestId(`${variant}-lg`)).toHaveCSS("height", "58px");
  }
});

test("a loading button keeps its width and its name", async ({ page }) => {
  const rest = page.getByTestId("primary-md");
  const loading = page.locator('#button [aria-busy="true"]').first();
  await expect(loading).toHaveAccessibleName("Boost my business");
  const widths = await Promise.all(
    [rest, loading].map((button) =>
      button.evaluate((element: HTMLElement) => element.offsetWidth),
    ),
  );
  expect(widths[0]).toBe(widths[1]);
});

test("one chip is active at a time and works by keyboard", async ({ page }) => {
  const chips = page.locator("#chip");
  const clinic = chips.getByRole("button", { name: "Clinic" });
  await clinic.focus();
  await page.keyboard.press("Enter");
  await expect(clinic).toHaveAttribute("aria-pressed", "true");
  await expect(
    chips.getByRole("button", { name: "Restaurant" }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("chips are 42px tall, or 44px on touch screens", async ({
  page,
  isMobile,
}) => {
  const height = isMobile ? "44px" : "42px";
  for (const chip of await page.locator("#chip [data-magnetic]").all()) {
    await expect(chip).toHaveCSS("height", height);
  }
});

test("nothing scrolls sideways", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the switch toggles by click and by keyboard", async ({ page }) => {
  const toggle = page.getByRole("switch", { name: "With Fantage" }).first();
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await toggle.press("Space");
  await expect(toggle).not.toBeChecked();
});

test("buttons lean toward the pointer and spring back", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "There is no hover on touch screens");
  // The code for it loads with the first move of the mouse.
  await page.mouse.move(5, 5);
  await expect(page.locator(".followers")).toBeAttached();
  const button = page.getByTestId("primary-lg");
  const box = await button.boundingBox();
  if (!box) throw new Error("The button is not visible");
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2);
  await expect(button).toHaveAttribute("style", /translate: [5-7]/);
  await page.mouse.move(0, 0);
  await expect(button).not.toHaveAttribute("style", /translate: \S/);
});

/** Gaps from the button's edges to its label and its arrow. */
const layout = (button: Locator) =>
  button.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const arrow = element.querySelector("svg")?.parentElement;
    const label = [...element.children].find((child) => child.textContent);
    if (!arrow || !label) throw new Error("The button has no arrow or label");
    const a = arrow.getBoundingClientRect();
    const l = label.getBoundingClientRect();
    return {
      arrowLeft: Math.round(a.left - box.left),
      arrowRight: Math.round(box.right - a.right),
      labelLeft: Math.round(l.left - box.left),
      labelRight: Math.round(box.right - l.right),
    };
  });

for (const [size, height] of [
  ["md", 1000],
  ["lg", 1000],
  ["lg", 800],
] as const) {
  test(`the ${size} arrow slides right and back at ${height}px tall`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "There is no hover on touch screens");
    await page.setViewportSize({ width: 1440, height });
    const button = page.getByTestId(`primary-${size}`);
    const rest = await layout(button);
    expect(rest.arrowLeft).toBeLessThan(rest.arrowRight);
    await button.hover();
    await expect
      .poll(() => layout(button))
      .toEqual({
        arrowLeft: rest.arrowRight,
        arrowRight: rest.arrowLeft,
        labelLeft: rest.labelRight,
        labelRight: rest.labelLeft,
      });
    await page.mouse.move(0, 0);
    await expect.poll(() => layout(button)).toEqual(rest);
  });
}

test("the arrow stays put with reduced motion", async ({ page, isMobile }) => {
  test.skip(isMobile, "There is no hover on touch screens");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const button = page.getByTestId("primary-lg");
  const rest = await layout(button);
  await button.hover();
  expect(await layout(button)).toEqual(rest);
});

test("reduced motion stops every animation", async ({ page }) => {
  const running = () => page.evaluate(() => document.getAnimations().length);
  expect(await running()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await running()).toBe(0);
});

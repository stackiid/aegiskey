import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

declare global {
  interface Window {
    readonly motionEvents: string[];
  }
}

// Observe actual CSS events instead of racing a short animation with a sleep.
async function watchMotion(
  page: Page,
  reducedMotion: "reduce" | "no-preference",
) {
  await page.emulateMedia({ reducedMotion, colorScheme: "light" });
  await page.addInitScript(() => {
    const events: string[] = [];
    Object.defineProperty(window, "motionEvents", { value: events });
    document.addEventListener("animationstart", (e) =>
      events.push(e.animationName),
    );
    document.addEventListener("transitionrun", (e) => {
      events.push(e.propertyName);
      if (
        e.propertyName === "clip-path" &&
        e.target instanceof Element &&
        e.target.matches(".nav")
      ) {
        events.push(
          e.target.classList.contains("open") ? "menu-enter" : "menu-exit",
        );
      }
      if (
        e.target instanceof Element &&
        e.target.matches(".theme-icon") &&
        e.propertyName === "transform"
      )
        events.push("theme-rotation");
    });
  });
  await page.goto("./");
  await page.locator(".dial").waitFor();
}
function readEvents(page: Page) {
  return page.evaluate(() => window.motionEvents);
}

test("the dial sweeps once, then follows the latest value without replacing the slider", async ({
  page,
}) => {
  await watchMotion(page, "no-preference");
  await expect.poll(() => readEvents(page)).toContain("stroke-dashoffset");
  await expect.poll(() => readEvents(page)).toContain("lock-close");
  const slider = page.getByRole("slider");
  await slider.focus();
  for (const key of ["End", "Home", "End", "ArrowLeft"])
    await slider.press(key);
  await expect(slider).toBeFocused();
  await expect(slider).toHaveValue("31");
  await expect(page.locator(".readout strong")).toHaveText("184.6");
  await expect.poll(() => readEvents(page)).toContain("value-change");
  await expect
    .poll(
      async () =>
        (await readEvents(page)).filter((name) => name === "stroke-dashoffset")
          .length,
    )
    .toBeGreaterThan(1);
  await expect(page.locator(".dial-progress")).toHaveCSS(
    "stroke-dashoffset",
    "3.125px",
  );
  expect(
    (await readEvents(page)).filter((name) => name === "lock-close"),
  ).toHaveLength(1);
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length))
    .toBe(0);
});

test("theme, dialog, mobile menu and page transitions leave focus and history intact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await watchMotion(page, "no-preference");
  const info = page.getByRole("button", { name: "How the explorer works" });
  await info.click();
  await expect.poll(() => readEvents(page)).toContain("dialog-enter");
  await page.keyboard.press("Escape");
  await expect(info).toBeFocused();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect.poll(() => readEvents(page)).toContain("theme-rotation");
  const surfaces = page.locator("body, .format-card, .format-card h3");
  const crossfades = await surfaces.evaluateAll((nodes) =>
    nodes
      .filter(
        (node) =>
          getComputedStyle(node).transitionDuration !== "0s" &&
          getComputedStyle(node)
            .transitionProperty.split(", ")
            .some((property) =>
              ["background-color", "color", "all"].includes(property),
            ),
      )
      .map((node) => node.tagName),
  );
  expect(crossfades).toEqual([]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect.poll(() => readEvents(page)).toContain("menu-enter");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByText("Generators")
    .click();
  await expect(page.getByRole("main")).toBeFocused();
  await expect.poll(() => readEvents(page)).toContain("menu-exit");
  await expect.poll(() => readEvents(page)).toContain("page-enter");
  await page
    .getByRole("link", { name: "Character password", exact: true })
    .click();
  await page
    .getByRole("checkbox", { name: "Capitalize first letter" })
    .uncheck();
  await page.getByRole("switch").click();
  await expect(page.getByText(/56 choices per position/)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Generators",
  );
  await expect(page.getByRole("main")).toBeFocused();
});

test("reduced motion skips animations and transitions, including the backdrop", async ({
  page,
}) => {
  await watchMotion(page, "reduce");
  await page.getByRole("slider").press("End");
  await expect(page.locator(".readout strong")).toHaveText("190.5");
  await page.getByRole("button", { name: "How the explorer works" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  const card = page.locator(".format-card").first();
  await card.hover();
  await expect(card).toHaveCSS("transform", "none");
  await card.click();
  await page
    .getByRole("checkbox", { name: "Capitalize first letter" })
    .uncheck();
  await page.getByRole("switch").click();
  await page.getByRole("slider").press("Home");
  await expect(page.getByRole("status")).toHaveText(/greater than zero/);
  expect(await readEvents(page)).toEqual([]);
});

test("changing motion preference mid-session preserves the selected length and the pointer position", async ({
  page,
}) => {
  await watchMotion(page, "no-preference");
  const slider = page.getByRole("slider");
  await slider.press("End");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(slider).toHaveValue("32");
  await expect(page.locator(".dial-progress")).toHaveCSS(
    "stroke-dashoffset",
    "0px",
  );
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length))
    .toBe(0);
  await slider.press("Home");
  const dial = page.locator(".dial");
  const left = await dial.evaluate((el) => el.getBoundingClientRect().left);
  await slider.press("End");
  const position = await dial.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const pointer = el.querySelector(".dial-pointer")!.getBoundingClientRect();
    return {
      left: box.left,
      offset: pointer.left + pointer.width / 2 - box.left - box.width / 2,
    };
  });
  expect(position.left).toBeCloseTo(left, 1);
  expect(position.offset).toBeCloseTo(0, 1);
});

test("group proportions follow exclusions and reset on navigation without persisting planner settings", async ({
  page,
}) => {
  await watchMotion(page, "no-preference");
  await page.locator(".card-character").click();
  await page
    .getByRole("checkbox", { name: "Capitalize first letter" })
    .uncheck();
  const toggle = page.getByRole("switch");
  await toggle.focus();
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await expect.poll(() => readEvents(page)).toContain("flex-grow");
  await expect(page.locator(".pool-bar .digits")).toHaveCSS("flex-grow", "8");
  await page.getByRole("checkbox", { name: "Symbols" }).click();
  await expect(page.getByText(/68 choices per position/)).toBeVisible();
  await expect(page.locator(".pool-bar .symbols")).toHaveCSS("flex-grow", "12");
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
  await page.goBack();
  await page.locator(".card-character").click();
  await expect(toggle).not.toBeChecked();
  await expect(
    page.getByText(/26 uppercase choices first, then 36 choices per position/),
  ).toBeVisible();
});

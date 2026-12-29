import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { levels } from "../../src/core/strength/model";

// No field values in driver logs, snapshots, traces or assertions.
test.use({ screenshot: "off", trace: "off", video: "off" });
const path = "./#/strength-checker";
const field = (page: Page) => page.locator("#check-input");
async function enter(page: Page, kind: number | "row" | "unicode" | "long") {
  await field(page).evaluate((element: HTMLInputElement, mode) => {
    if (mode === "row") element.value = ["qwer", "tyuiop"].join("");
    else if (mode === "long") element.value = "x".repeat(257);
    else if (mode === "unicode") element.value = "م♞D𐐀5 ";
    else
      element.value = String.fromCodePoint(
        ...[
          122, 54, 33, 77, 98, 82, 56, 94, 119, 74, 48, 43, 81, 55, 116, 112,
          78,
        ].slice(0, mode),
      );
    element.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }, kind);
}
async function expectBlank(page: Page) {
  await expect
    .poll(() =>
      field(page).evaluate((e: HTMLInputElement) => ({
        empty: e.value.length === 0,
        masked: e.type === "password",
      })),
    )
    .toEqual({ empty: true, masked: true });
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await expect(page.getByRole("status")).toHaveText("No estimate yet");
  await expect(page.locator(".category-list")).toHaveCount(0);
  await expect(page.locator(".filled")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Pattern report" }),
  ).toHaveCount(0);
}

test("loads the local dictionary only for the checker and shows all six levels offline", async ({
  page,
  context,
}) => {
  let bundles = 0;
  page.on("request", (req) => {
    if (req.url().includes("strength.worker")) bundles++;
  });
  await page.goto("./");
  await page.locator(".dial").waitFor();
  expect(bundles).toBe(0);
  const loaded = page.waitForEvent("worker");
  await page
    .getByRole("link", { name: "Strength checker", exact: true })
    .click();
  await loaded;
  expect(bundles).toBe(1);
  await expectBlank(page);
  await context.setOffline(true);
  const meter = page.getByRole("progressbar");
  await expect(meter).toHaveAttribute("aria-valuemax", "6");
  const colors = new Set<string>();
  for (const [index, n] of [1, 4, 6, 9, 12, 17].entries()) {
    const level = index + 1;
    await enter(page, n);
    await expect(meter).toHaveAttribute(
      "aria-valuetext",
      `${Object.values(levels)[index]}, ${level} of 6`,
    );
    await expect(page.locator(".filled")).toHaveCount(level);
    colors.add(
      await page
        .locator(".filled")
        .first()
        .evaluate((node) => getComputedStyle(node, "::before").backgroundColor),
    );
  }
  expect(colors.size).toBe(6);
  await page.getByRole("button", { name: "Clear" }).click();
  await expectBlank(page);
  await enter(page, "row");
  await expect(meter).toHaveAttribute("aria-valuenow", "1");
  await expect(
    page.getByRole("heading", { name: "Keyboard pattern" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Common password" }),
  ).toBeVisible();
  expect(bundles).toBe(1);
});

test("keeps checks out of requests, storage, markup, console, clipboard, history and print", async ({
  page,
}) => {
  let messages = 0,
    traffic = 0;
  page.on("console", () => messages++);
  page.on("pageerror", () => messages++);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText() {
          throw new Error("Unexpected clipboard call");
        },
      },
    });
  });
  const ready = page.waitForEvent("worker");
  await page.goto(path);
  await ready;
  await page.evaluate(() => document.fonts.ready);
  page.on("request", () => traffic++);
  await enter(page, 17);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "6",
  );
  await page.getByRole("button", { name: "Show password" }).press("Enter");
  expect(
    await field(page).evaluate(
      (e: HTMLInputElement) =>
        e.type === "text" &&
        e.value.length === 17 &&
        !document.documentElement.outerHTML.includes(e.value) &&
        !e.hasAttribute("value") &&
        !location.href.includes(e.value) &&
        !e.form &&
        !e.name &&
        e.autocomplete === "off" &&
        !e.spellcheck,
    ),
  ).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(field(page)).toBeHidden();
  await expect(page.getByRole("progressbar")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Hide password" }).press("Enter");
  await expect(field(page)).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await page.getByRole("button", { name: "Clear" }).press("Enter");
  await expect(field(page)).toBeFocused();
  await field(page).press("Control+z");
  await expectBlank(page);
  expect(
    await page.evaluate(
      async () =>
        !localStorage.length &&
        !sessionStorage.length &&
        !document.cookie &&
        !history.state &&
        !(await indexedDB.databases()).length &&
        !(await caches.keys()).length,
    ),
  ).toBe(true);
  expect(traffic).toBe(0);
  expect(messages).toBe(0);
});

test("rapid replacement, deleting, page exit, and navigating back discard earlier results", async ({
  page,
}) => {
  await page.goto(path);
  await enter(page, "row");
  await enter(page, 17);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "6",
  );
  await enter(page, "long");
  await expect(page.getByRole("alert")).toContainText("No part was scored");
  await expect(page.locator(".category-list")).toHaveCount(0);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await enter(page, 0);
  await expectBlank(page);
  await enter(page, "unicode");
  await expect(page.getByText("6 characters")).toBeVisible();
  await expect(page.getByText("Other letters")).toBeVisible();
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(field(page)).toHaveAttribute("type", "text");
  // Inspect the DOM in the same task. A later browser round trip can hide
  // an incomplete reset when the page is about to enter the back/forward cache.
  const atExit = await field(page).evaluate((previous: HTMLInputElement) => {
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: true }),
    );
    const current = document.querySelector<HTMLInputElement>("#check-input");
    return {
      previousEmpty: previous.value.length === 0,
      replaced: !previous.isConnected,
      empty: current?.value.length === 0,
      masked: current?.type === "password",
      score: document
        .querySelector('[role="progressbar"]')
        ?.getAttribute("aria-valuenow"),
      reportCleared: !document.querySelector(".category-list"),
    };
  });
  expect(atExit).toEqual({
    previousEmpty: true,
    replaced: true,
    empty: true,
    masked: true,
    score: "0",
    reportCleared: true,
  });
  await expectBlank(page);
  await enter(page, 17);
  await page.getByRole("link", { name: "Generators", exact: true }).click();
  await expect(field(page)).toHaveCount(0);
  await page.goBack();
  await expectBlank(page);
  await enter(page, "row");
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
  await page.reload();
  await expectBlank(page);
});

for (const theme of ["light", "dark"] as const) {
  test(`populated checker in ${theme} mode respects motion settings, reflows and passes axe`, async ({
    page,
  }) => {
    const motion = theme === "light" ? "no-preference" : "reduce";
    await page.emulateMedia({ colorScheme: theme, reducedMotion: motion });
    await page.setViewportSize({
      width: theme === "light" ? 1100 : 320,
      height: 840,
    });
    await page.addInitScript(() => {
      document.addEventListener("animationstart", (e) => {
        if (e.animationName === "fill-level")
          document.documentElement.dataset.animated = "yes";
      });
    });
    await page.goto(path);
    await enter(page, "row");
    await expect(page.locator(".character-count")).toBeVisible();
    if (motion === "no-preference")
      await expect(page.locator("html")).toHaveAttribute(
        "data-animated",
        "yes",
      );
    else {
      expect(
        await page
          .locator(".filled")
          .first()
          .evaluate((node) => getComputedStyle(node, "::before").animationName),
      ).toBe("none");
      expect(
        await page.locator("html").getAttribute("data-animated"),
      ).toBeNull();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}

test("worker startup failure gives no score and retry recovers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    Object.defineProperty(window, "Worker", {
      configurable: true,
      value: function DisabledWorker() {
        throw new Error("Unavailable");
      },
    });
    document.addEventListener(
      "click",
      () => Object.defineProperty(window, "Worker", { value: NativeWorker }),
      { capture: true, once: true },
    );
  });
  await page.goto(path);
  await expect(page.getByRole("alert")).toContainText(
    "Local analysis could not run",
  );
  await enter(page, 17);
  await expect(page.getByRole("alert")).toContainText(
    "Local analysis could not run",
  );
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "6",
  );
});

test("a same-task round trip cannot restore the previous checker session", async ({
  page,
}) => {
  await page.goto(path);
  await enter(page, 17);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "6",
  );
  await page.getByRole("button", { name: "Show password" }).click();
  await page.evaluate(() => {
    location.hash = "#/generator/custom";
    location.hash = "#/strength-checker";
  });
  await expect(page.getByRole("status")).toHaveText("No estimate yet");
  await expectBlank(page);
});

import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";

// Test only properties of freshly generated results. Keep values out of test artifacts.
test.use({ trace: "off", video: "off", screenshot: "off" });
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const run = (page: Page) => page.locator(".generate-btn").click();
const masks = (page: Page) => page.locator(".output-mask");
const revealed = (page: Page) => page.locator(".result-content .secret");

for (const mode of [
  "quick",
  "character",
  "pin",
  "passphrase",
  "custom",
] as const) {
  test(`${mode} generates on demand, hides, replaces and clears locally`, async ({
    page,
  }) => {
    let requests = 0,
      logs = 0;
    page.on("pageerror", () => logs++);
    page.on("console", (m) => {
      if (m.type() !== "warning") logs++;
    });
    await page.goto(mode === "quick" ? "./" : "./#/generator/" + mode);
    await page.locator(".generate-btn").waitFor();
    await page.waitForLoadState("networkidle");
    await expect(masks(page)).toHaveCount(0);
    page.on("request", () => requests++);
    await run(page);
    await expect(masks(page)).toHaveCount(1);
    await expect(revealed(page)).toHaveCount(0);
    await btn(page, "Show").click();
    const valid = await revealed(page).evaluate((e, kind) => {
      const v = e.textContent ?? "";
      if (
        !v ||
        location.href.includes(v) ||
        [...document.querySelectorAll("*")].some((node) =>
          [...node.attributes].some((a) => a.value.includes(v)),
        )
      )
        return false;
      switch (kind) {
        case "quick":
          return /^[a-zA-Z0-9]{16}$/.test(v);
        case "character":
          return /^[A-Z][a-z0-9]{15}$/.test(v);
        case "pin":
          return /^\d{6}$/.test(v);
        case "passphrase":
          return (
            v.split("-").length === 5 &&
            v.split("-").every((w) => /^[A-Z][a-z]{2,8}$/.test(w))
          );
        case "custom":
          return /^[a-zA-Z0-9]{20}$/.test(v);
      }
    }, mode);
    expect(valid).toBe(true);
    await btn(page, "Hide").click();
    await expect(revealed(page)).toHaveCount(0);
    await btn(page, "Show").click();
    await run(page);
    await expect(masks(page)).toHaveCount(1);
    await btn(page, "Clear").click();
    await expect(page.locator(".generate-btn")).toBeFocused();
    await expect(page.locator(".output-list")).toHaveCount(0);
    await run(page);
    await page.getByRole("slider").press("ArrowRight");
    await expect(page.locator(".output-list")).toHaveCount(0);
    expect(
      await page.evaluate(
        () =>
          !localStorage.length && !sessionStorage.length && !document.cookie,
      ),
    ).toBe(true);
    expect(requests + logs).toBe(0);
  });
}

test("character rules apply to every item, including the longest batch and print view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/generator/character");
  const slider = page.getByRole("slider");
  await page.getByRole("checkbox", { name: "Symbols" }).check();
  await page
    .getByRole("checkbox", { name: "Include every selected group" })
    .check();
  await page.getByRole("switch").check();
  await page.getByLabel(/Characters to exclude/).fill("5@");
  await slider.press("Home");
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await slider.press("ArrowRight");
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await slider.press("End");
  await page.getByLabel("Number of passwords").click();
  await page.locator('[role=option][data-value="20"]').click();
  await run(page);
  await expect(masks(page)).toHaveCount(20);
  await btn(page, "Show all").click();
  expect(
    await revealed(page).evaluateAll(
      (nodes) =>
        nodes.length === 20 &&
        nodes.every((e) => {
          const s = e.textContent ?? "";
          return (
            s.length === 74 &&
            /^[A-Z][^A-Z]+$/.test(s) &&
            /[a-z]/.test(s) &&
            /\d/.test(s) &&
            /[^A-Za-z0-9]/.test(s) &&
            !/[Il1O0o5@]/.test(s)
          );
        }),
    ),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".output")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.locator(".generator-tabs a").last().click();
  await page.goBack();
  await expect(page.locator(".output-list")).toHaveCount(0);
});

test("PIN repeat rules, leading zeroes and incompatible length", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => a.fill(0),
    });
  });
  await page.goto("./#/generator/pin");
  await page.getByLabel("Prevent adjacent repeats").check();
  await page.getByLabel("Prevent all digits being identical").check();
  const slider = page.getByRole("slider");
  await slider.press("Home");
  await slider.press("ArrowRight");
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await slider.press("End");
  await run(page);
  await btn(page, "Show").click();
  expect(
    await revealed(page).evaluate(
      (e) =>
        /^0(10)*1$/.test(e.textContent ?? "") && e.textContent?.length === 64,
    ),
  ).toBe(true);
});

test("custom uses literal Unicode, deduplicates, validates missing groups and honors exclusions", async ({
  page,
}) => {
  await page.goto("./#/generator/custom");
  const field = page.getByLabel("Allowed characters");
  await field.fill("aaaa");
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await field.fill("ááaБ2♞!");
  await page.getByLabel(/Characters to exclude/).fill("a!");
  for (const text of ["Lowercase", "Uppercase", "Digits", "Symbols / other"])
    await page.getByRole("checkbox", { name: text }).check();
  await page.getByRole("slider").press("End");
  await run(page);
  await btn(page, "Show").click();
  expect(
    await revealed(page).evaluate((e) => {
      const s = [...(e.textContent ?? "")];
      return (
        s.length === 128 &&
        s.every((c) => "áБ2♞".includes(c)) &&
        new Set(s).size === 4
      );
    }),
  ).toBe(true);
  await field.fill("[a-z]");
  await expect(page.locator(".output-list")).toHaveCount(0);
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("required group");
  await btn(page, "+ Uppercase").click();
  await btn(page, "+ Digits").click();
  await expect(page.locator(".generate-btn")).toBeEnabled();
});
test("passphrase honors case, nonrepetition, custom boundaries, extras and actual counts", async ({
  page,
}) => {
  await page.goto("./#/generator/passphrase");
  await page.getByLabel("Letter case").click();
  await page.locator('[role=option][data-value="uppercase"]').click();
  await page.getByLabel("Separator", { exact: true }).click();
  await page.locator('[role=option][data-value="custom"]').click();
  await page.getByLabel("Custom separator").fill("::");
  await page.getByLabel("Prevent repeated words").check();
  await page.getByRole("checkbox", { name: "Digit" }).check();
  await page.getByRole("checkbox", { name: "Symbol" }).check();
  await page.getByLabel("Extra digits").click();
  await page.locator('[role=option][data-value="3"]').click();
  await page.getByLabel("Extra symbols").click();
  await page.locator('[role=option][data-value="2"]').click();
  await page.getByLabel("Placement").click();
  await page.locator('[role=option][data-value="between"]').click();
  await page.getByRole("slider").press("End");
  await run(page);
  await btn(page, "Show").click();
  expect(
    await revealed(page).evaluate((e) => {
      const v = e.textContent ?? "";
      const words = v.split("::");
      return (
        words.length === 20 &&
        words
          .slice(0, -1)
          .every((w) => /^[A-Z]{3,9}\d{3}[^A-Z0-9]{2}$/.test(w)) &&
        /^[A-Z]+$/.test(words[19] ?? "") &&
        new Set(words.map((w) => w.match(/^[A-Z]+/)?.[0])).size === 20 &&
        e.nextElementSibling?.textContent ===
          `20 words · ${v.length} characters`
      );
    }),
  ).toBe(true);
});
test("copy works while masked, reports denied writes, and export requires confirmation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let calls = 0;
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => a.fill(0),
    });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          calls++;
          if (
            (calls === 1 && text !== "0".repeat(6)) ||
            (calls === 2 &&
              text !== ["0".repeat(6), "0".repeat(6)].join("\n")) ||
            calls >= 3
          )
            throw new Error("Denied");
        },
      },
    });
  });
  await page.goto("./#/generator/pin");
  await page.getByLabel("Number of PINs").click();
  await page.locator('[role=option][data-value="2"]').click();
  await run(page);
  await btn(page, "Copy result 2").click();
  await expect(page.getByRole("status")).toHaveText("Copied to clipboard.");
  await btn(page, "Copy all").click();
  await expect(btn(page, "Copied")).toBeVisible();
  await btn(page, "Copy result 1").click();
  await expect(page.getByRole("status")).toContainText("Clipboard unavailable");
  await expect(revealed(page)).toHaveCount(0);
  let downloads = 0;
  page.on("download", () => downloads++);
  await btn(page, "Save .txt").click();
  await btn(page, "Cancel").click();
  expect(downloads).toBe(0);
  await btn(page, "Save .txt").click();
  const incoming = page.waitForEvent("download");
  await btn(page, "Save unencrypted file").click();
  const download = await incoming;
  try {
    expect(download.suggestedFilename()).toBe("AegisKey-results.txt");
    const file = await download.path();
    expect(
      !!file &&
        readFileSync(file, "utf8") ===
          ["0".repeat(6), "0".repeat(6)].join("\n"),
    ).toBe(true);
  } finally {
    await download.delete();
  }
});

test("unavailable or failing Web Crypto produces no output or insecure fallback", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(crypto, "getRandomValues", {
      value: location.hash.endsWith("/pin")
        ? undefined
        : () => {
            throw new Error("Unavailable");
          },
    }),
  );
  await page.goto("./#/generator/pin");
  await expect(page.locator(".generate-btn")).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("Secure randomness");
  await page.goto("./#/generator/character");
  await page.reload();
  await run(page);
  await expect(page.getByRole("status")).toContainText("Generation failed");
  await expect(page.locator(".output-list")).toHaveCount(0);
});

test("online vocabulary is opt-in, refreshes on result eight and falls back on a bad batch", async ({
  page,
}) => {
  const words = readFileSync("src/core/wordlist/fallback.txt", "utf8")
    .trim()
    .split("\n")
    .slice(0, 2700);
  let requests = 0;
  await page.route(
    "https://random-word-api.herokuapp.com/**",
    async (route) => {
      const req = route.request();
      expect(
        req.url() ===
          "https://random-word-api.herokuapp.com/word?number=100000" &&
          req.method() === "GET" &&
          !req.postData() &&
          !req.headers().referer,
      ).toBe(true);
      requests++;
      await route.fulfill({
        contentType: "application/json",
        body: requests === 1 ? JSON.stringify(words) : "[]",
        headers: { "access-control-allow-origin": "*" },
      });
    },
  );
  await page.goto("./#/generator/passphrase");
  await page.getByLabel("Wordlist").click();
  await page.locator('[role=option][data-value="online"]').click();
  await page.getByLabel("Number of passphrases").click();
  await page.locator('[role=option][data-value="8"]').click();
  expect(requests).toBe(0);
  await run(page);
  await expect(masks(page)).toHaveCount(8);
  await expect(page.locator(".source-note").first()).toContainText(
    "Refreshed list",
  );
  await expect(page.locator(".source-note").last()).toContainText(
    "Used the offline list",
  );
  expect(requests).toBe(2);
});

test("canceling an online refresh abandons the batch and leaves local generation available", async ({
  page,
}) => {
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "https://random-word-api.herokuapp.com/**",
    async (route) => {
      await hold;
      await route.abort().catch(() => {});
    },
  );
  await page.goto("./#/generator/passphrase");
  await page.getByLabel("Wordlist").click();
  await page.locator('[role=option][data-value="online"]').click();
  const request = page.waitForRequest((r) =>
    r.url().startsWith("https://random-word-api.herokuapp.com/"),
  );
  await run(page);
  await request;
  await btn(page, "Cancel generation").click();
  release();
  await expect(page.getByRole("status")).toContainText("canceled");
  await page.getByLabel("Wordlist").click();
  await page.locator('[role=option][data-value="local"]').click();
  await run(page);
  await expect(masks(page)).toHaveCount(1);
});

for (const theme of ["dark", "light"] as const)
  test(`masked results are accessible in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.setViewportSize({
      width: theme === "dark" ? 320 : 1250,
      height: 850,
    });
    await page.goto("./#/generator/custom");
    await run(page);
    await expect(masks(page)).toHaveCount(1);
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(report.violations.map((v) => v.id)).toEqual([]);
  });

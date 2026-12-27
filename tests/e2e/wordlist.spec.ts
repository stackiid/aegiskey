import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
const api = "https://random-word-api.herokuapp.com/word?number=100000";
const service = "/src/core/wordlist/service.ts";

test("background validation, Web Crypto and refresh work together for a 100,000-entry response", async ({
  page,
}) => {
  const words = readFileSync("src/core/wordlist/fallback.txt", "utf8")
    .trim()
    .split("\n")
    .slice(0, 2800);
  const body = JSON.stringify(
    Array.from({ length: 100000 }, (_, i) => words[i % words.length]),
  );
  let requests = 0;
  let workers = 0;
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.name));
  page.on("worker", () => workers++);
  await page.route(
    "https://random-word-api.herokuapp.com/**",
    async (route) => {
      const req = route.request();
      expect(req.url()).toBe(api);
      expect(req.method()).toBe("GET");
      expect(req.postData()).toBeNull();
      expect(req.headers()["referer"]).toBeUndefined();
      requests++;
      await route.fulfill({
        body,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
      });
    },
  );
  await page.goto("http://127.0.0.1:4188/");
  const verified = await page.evaluate(async (path) => {
    const { passphrases }: typeof import("../../src/core/wordlist/service") =
      await import(path);
    const jobs = Array.from({ length: 8 }, () =>
      passphrases.generate(4, {
        digit: true,
        symbol: true,
        placement: "between",
      }),
    );
    const loading = passphrases.status.state;
    const results = await Promise.all(jobs);
    return (
      loading === "loading" &&
      results.every(
        (result) =>
          result.source === "remote" &&
          result.poolSize === 2800 &&
          result.value.length === result.characterCount &&
          result.wordCount === 4 &&
          (result.value.match(/[A-Z][a-z]+/g) ?? []).length === 4 &&
          (result.value.match(/[0-9]/g) ?? []).length === 3,
      ) &&
      passphrases.status.remaining === 6 &&
      localStorage.length === 0 &&
      sessionStorage.length === 0
    );
  }, service);
  expect(verified).toBe(true);
  expect(requests).toBe(2);
  expect(workers).toBe(2);
  expect(errors).toEqual([]);
});

for (const failure of ["malformed", "unavailable", "undersized"] as const) {
  test(
    "keeps working locally when the upstream is " + failure,
    async ({ page }) => {
      let requests = 0;
      await page.route(api, async (route) => {
        requests++;
        if (failure === "unavailable")
          return route.abort("internetdisconnected");
        await route.fulfill({
          contentType: "application/json",
          body: failure === "undersized" ? '["abc","abc"]' : '["abc"',
          headers: { "access-control-allow-origin": "*" },
        });
      });
      await page.goto("http://127.0.0.1:4188/");
      const verified = await page.evaluate(async (path) => {
        const {
          passphrases,
        }: typeof import("../../src/core/wordlist/service") = await import(
          path
        );
        const one = await passphrases.generate(1);
        const two = await passphrases.generate(20, {
          mode: "uppercase",
          separator: " ",
        });
        return (
          one.source === "local" &&
          one.poolSize === 7772 &&
          two.source === "local" &&
          two.value.split(" ").length === 20 &&
          two.value === two.value.toUpperCase() &&
          passphrases.status.state === "fallback"
        );
      }, service);
      expect(verified).toBe(true);
      expect(requests).toBe(1);
    },
  );
}

test("the production generator handles 0, 1 and 20 words offline without retaining settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("./#/generator/passphrase");
  await page.locator(".pattern").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const traffic: string[] = [];
  page.on("request", (request) => traffic.push(request.resourceType()));
  const slider = page.getByRole("slider", { name: "Word count" });
  const separator = page.getByRole("combobox", { name: "Separator" });
  const placement = page.getByRole("combobox", { name: "Placement" });
  await page.getByRole("checkbox", { name: "Digit" }).check();
  await page.getByRole("checkbox", { name: "Symbol" }).check();
  await placement.click();
  await page.locator('[role=option][data-value="between"]').click();
  await separator.click();
  await page.locator('[role=option][data-value=" "]').click();
  await slider.press("Home");
  await expect(page.getByRole("status")).toHaveText(
    "Choose at least one word.",
  );
  await expect(page.locator(".pattern")).toHaveCount(0);
  await expect(page.locator(".phrase-stats")).toHaveCount(0);
  await slider.press("ArrowRight");
  await expect(separator).toBeDisabled();
  await expect(placement).toBeDisabled();
  await expect(placement).toHaveAttribute("data-value", "end");
  await expect(page.getByText("5–11 characters")).toBeVisible();
  await slider.press("End");
  await expect(placement).toHaveAttribute("data-value", "between");
  await expect(page.getByText("117–237 characters")).toBeVisible();
  await expect(page.getByText("+17 words")).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Format example, 20/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Generate passphrase" }).click();
  await expect(page.locator(".output-mask")).toHaveCount(1);
  await expect(page.locator(".result-content small")).toContainText("20 words");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
  expect(traffic).toEqual([]);
  await expect(page).toHaveURL(/#\/generator\/passphrase$/);
  await page.reload();
  await expect(slider).toHaveValue("5");
  await expect(
    page.getByRole("combobox", { name: "Wordlist" }),
  ).toHaveAttribute("data-value", "local");
  await expect(page.getByText("64.6", { exact: true })).toBeVisible();
});

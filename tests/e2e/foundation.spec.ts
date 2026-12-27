import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { contactUrl } from "../../src/features/contact";
import { pages } from "../../src/app/router";
test("all known hash routes and unknown route survive reload under a project prefix", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  const failures: number[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) failures.push(res.status());
  });
  for (const path of [...Object.keys(pages), "/unknown"]) {
    await page.goto(`./#${path}`);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const title = pages[path as keyof typeof pages] ?? "Page not found";
    await expect(page).toHaveTitle(title + " | AegisKey");
  }
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
test("mobile navigation, keyboard focus, history and masked storage failures", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("./");
  await page.locator("button.skip").waitFor({ state: "attached" });
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.getByRole("button", { name: "Remember theme" }).click();
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByText("Generators")
    .click();
  await expect(page.locator("main")).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Remember theme" }),
  ).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveTitle(pages["/"] + " | AegisKey");
});
test("calculator, native range, FAQ and modal work by keyboard", async ({
  page,
}) => {
  await page.goto("./");
  const range = page.getByRole("slider", { name: "Password length" });
  await range.focus();
  await range.press("End");
  await expect(page.getByText("190.5", { exact: true })).toBeVisible();
  const info = page.getByRole("button", { name: "How the explorer works" });
  await info.focus();
  await info.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(info).toBeFocused();
  const faq = page.getByText("Can I use the same password on two sites?");
  await faq.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("Use a distinct password", { exact: false }),
  ).toBeVisible();
});
test("only preferences persist and changing settings make no requests", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./#/generator/pin");
  await page.evaluate(() => document.fonts.ready);
  const traffic: string[] = [];
  page.on("request", (r) => traffic.push(r.resourceType()));
  const range = page.getByRole("slider");
  await range.focus();
  await range.press("Home");
  await expect(page.getByRole("status")).toHaveText(
    "Choose a length greater than zero.",
  );
  await range.press("End");
  await expect(page.getByText("212.6")).toBeVisible();
  await page.getByRole("button", { name: "Remember theme" }).click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual([
    "aegiskey:notice-ack:v1",
    "aegiskey:theme:v1",
  ]);
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  expect(traffic).toEqual([]);
  await expect(page).toHaveURL(/#\/generator\/pin$/);
  await page.reload();
  await expect(range).toHaveValue("6");
  await expect(
    page.getByRole("button", { name: "Remember theme" }),
  ).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
  test(`layout fits ${width}px with reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of [...Object.keys(pages), "/unknown"]) {
      await page.goto(`./#${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
}
for (const theme of ["light", "dark"] as const) {
  test(`WCAG A/AA automated checks in ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    for (const path of Object.keys(pages).concat("/missing")) {
      await page.goto(`./#${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
        path,
      ).toEqual([]);
    }
  });
}
test("production allows only configured service endpoints and blocks native submissions", async ({
  page,
}) => {
  await page.goto("./");
  const policy = page.locator('meta[http-equiv="Content-Security-Policy"]');
  await page.goto("./#/contact");
  const action = contactUrl(
    await page.locator(".support-form").getAttribute("action"),
  );
  const directive = (await policy.getAttribute("content"))
    ?.split("; ")
    .find((s) => s.startsWith("connect-src "));
  const metrics = await page.locator('meta[name="metrics-origin"]').count();
  const allowed =
    [action, metrics ? "https://plausible.io/api/event" : null]
      .filter(Boolean)
      .join(" ") || "'none'";
  expect(directive).toBe("connect-src " + allowed);
  await expect(policy).toHaveAttribute("content", /form-action 'none'/);
});

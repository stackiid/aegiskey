import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pages } from "../../src/app/router";
const example = "https://formspree.io/f/example51";
// Exercise both configurations without editing the checkout or sending a message.
async function setup(page: Page, configured: boolean) {
  await page.route("**/src/pages/Contact.tsx*", async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(
      /https:\/\/formspree\.io\/f\/[A-Za-z0-9_-]+/g,
      configured ? example : "https://formspree.io/f/YOUR_FORM_ID",
    );
    await route.fulfill({ response: res, body });
  });
  await page.goto("http://127.0.0.1:4188/#/contact");
}
async function fill(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Demo Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: "Generator support" }).click();
  await page.getByLabel("Subject").fill("Formatting question");
  await page.locator("#support-message").fill("How do I change the separator?");
  await page.getByRole("checkbox", { name: /email reply/ }).check();
}
test("the fixed header, same-route footer links and back to top work without losing the current settings", async ({
  page,
}) => {
  await page.goto("./#/generator/pin");
  await page.getByRole("slider").press("End");
  const top = page.getByRole("button", { name: "Back to top" });
  await top.scrollIntoViewIfNeeded();
  await expect(page.locator("header")).toHaveCSS("position", "fixed");
  expect((await page.locator("header").boundingBox())?.y).toBe(0);
  const paths = await page
    .locator('footer a[href^="/project/"]')
    .evaluateAll((nodes) =>
      nodes.map(
        (el) =>
          new URL((el as HTMLAnchorElement).href).pathname
            .replace(/^\/project/, "")
            .replace(/\/$/, "") || "/",
      ),
    );
  expect(new Set(paths)).toEqual(new Set(Object.keys(pages)));
  await page.locator("footer").getByText("Numeric PINs").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByRole("slider")).toHaveValue("64");
  await top.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator("header .brand")).toBeFocused();
});
test("custom selections use arrows, Escape, type-ahead, Tab and pointer dismissal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("./#/generator/passphrase");
  await page.getByRole("button", { name: "Remember theme" }).click();
  await expect(page.locator("select")).toHaveCount(0);
  const quantity = page.getByRole("combobox", {
    name: "Number of passphrases",
  });
  await quantity.press("Enter");
  await quantity.press("End");
  const box = page.getByRole("listbox");
  await expect(
    box.getByRole("option", { name: "20", exact: true }),
  ).toBeInViewport();
  await quantity.press("Escape");
  await expect(quantity).toHaveText("1");
  await quantity.press("1");
  await quantity.press("8");
  await quantity.press("Enter");
  await expect(quantity).toHaveText("18");
  await page.locator(".generate-btn").click();
  await expect(page.locator(".output-mask")).toHaveCount(18);
  const result = page.locator(".output-list");
  await result.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  expect(await result.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const lock = page.locator(".output-mask svg").first();
  expect(
    await lock.evaluate((el) => {
      const [x, y, width, height] = el
        .getAttribute("viewBox")!
        .split(" ")
        .map(Number);
      const b = (el as SVGSVGElement).getBBox();
      return (
        b.x > x! &&
        b.y > y! &&
        b.x + b.width < width! &&
        b.y + b.height < height!
      );
    }),
  ).toBe(true);
  const separator = page.getByRole("combobox", { name: "Separator" });
  await separator.click();
  const bounds = await box.boundingBox();
  expect(bounds?.y).toBeGreaterThanOrEqual(71);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(640);
  await page.locator(".header-tools .theme-icon").click();
  await expect(box).toHaveCount(0);
  await separator.click();
  await separator.press("ArrowDown");
  await separator.press("Tab");
  await expect(separator).toHaveAttribute("data-value", "_");
  await expect(result).toHaveCount(0);
  await page.getByLabel("Digit", { exact: true }).check();
  await page.getByLabel("Extra digits").click();
  const check = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    check.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
test("unconfigured contact validates fields, supports editing and clears the draft on exit", async ({
  page,
}) => {
  let sent = 0;
  await page.route("https://formspree.io/**", (route) => {
    sent++;
    return route.abort();
  });
  await setup(page, false);
  const review = page.getByRole("button", { name: "Review draft" });
  await review.click();
  await expect(page.locator(".field-error")).toHaveCount(5);
  await expect(page.locator("#support-name")).toBeFocused();
  await fill(page);
  await review.click();
  await expect(
    page.getByRole("heading", { name: "Review your draft" }),
  ).toBeFocused();
  await expect(page.locator(".contact-summary pre")).toContainText(
    "Generator support",
  );
  await page.getByRole("button", { name: "Edit draft" }).click();
  await expect(page.locator("#support-name")).toHaveValue("Demo Visitor");
  await page.locator("header .brand").click();
  await expect(page.locator(".hero")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#support-name")).toHaveValue("");
  expect(sent).toBe(0);
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
});
test("one configured submission posts contact fields only and clears them on confirmation", async ({
  page,
}) => {
  let posts = 0;
  await page.route("https://formspree.io/**", async (route) => {
    const req = route.request();
    posts++;
    expect(req.url()).toBe(example);
    expect(req.method()).toBe("POST");
    expect(req.headers().referer).toBeUndefined();
    const fields = await new Response(req.postData(), {
      headers: { "Content-Type": req.headers()["content-type"]! },
    }).formData();
    expect([...fields.keys()]).toEqual([
      "name",
      "email",
      "category",
      "subject",
      "message",
      "consent",
      "_gotcha",
    ]);
    expect(fields.get("consent")).toBe("Yes");
    await route.fulfill({
      json: { ok: true },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await setup(page, true);
  await fill(page);
  expect(posts).toBe(0);
  await page.locator(".support-form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
    (form as HTMLFormElement).requestSubmit();
  });
  await expect(
    page.getByRole("heading", { name: "Message submitted" }),
  ).toBeFocused();
  await expect(page.locator(".flash")).toBeVisible();
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.locator(".flash")).toHaveCount(0);
  await page.getByRole("button", { name: "Write another message" }).click();
  await expect(page.locator("#support-name")).toHaveValue("");
  expect(posts).toBe(1);
});
test("contact handles rate limits, rejected and offline requests while retaining the draft", async ({
  page,
}) => {
  let count = 0;
  await page.route("https://formspree.io/**", async (route) => {
    count++;
    if (count === 3) return route.abort();
    return route.fulfill({
      status: count === 1 ? 429 : 422,
      json: { errors: [{ message: "do not render" }] },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await setup(page, true);
  await fill(page);
  for (const text of [
    "Too many requests",
    "Check your email",
    "Check your connection",
  ]) {
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("alert")).toContainText(text);
    await expect(page.locator("#support-name")).toHaveValue("Demo Visitor");
    await expect(page.locator("body")).not.toContainText("do not render");
  }
  expect(count).toBe(3);
});
test("keyboard guide links move the heading below the header and stay on the same page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#/privacy-policy");
  await page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("button", { name: "Contact", exact: true })
    .press("Enter");
  const h = page.getByRole("heading", { name: "Contact", exact: true });
  await expect(h).toBeFocused();
  await expect(h).toBeInViewport();
  expect((await h.boundingBox())!.y).toBeGreaterThan(76);
  await expect(page).toHaveURL(/#\/privacy-policy$/);
});

test("the spam trap blocks a filled submission before it reaches the provider", async ({
  page,
}) => {
  let posted = 0;
  await page.route("https://formspree.io/**", (route) => {
    posted++;
    return route.abort();
  });
  await setup(page, true);
  await fill(page);
  await page.locator('input[name="_gotcha"]').evaluate((el) => {
    (el as HTMLInputElement).value = "automated";
  });
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/couldn’t accept these details/)).toBeVisible();
  expect(posted).toBe(0);
});

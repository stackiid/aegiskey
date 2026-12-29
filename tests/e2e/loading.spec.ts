import { expect, test, type Page } from "@playwright/test";

async function hold(page: Page, pattern: string) {
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(pattern, async (route) => {
    await gate;
    await route.continue();
  });
  return resume;
}

for (const file of ["css", "js"]) {
  test(
    "startup shield spins until the " + file + " arrives",
    async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.emulateMedia({
        reducedMotion: "no-preference",
        colorScheme: file === "js" ? "dark" : "light",
      });
      const release = await hold(page, "**/assets/index-*." + file);
      await page.goto("./", { waitUntil: "commit" });
      const shield = page.locator("#site-loader .shield svg");
      const dial = page.locator("#site-loader .arc");
      try {
        await expect(shield).toBeVisible();
        await expect(page.locator("#root")).toBeEmpty();
        const box = await shield.boundingBox();
        const ring = await dial.boundingBox();
        if (!box || !ring) throw new Error("Missing loader artwork");
        for (const [pos, dim] of [
          ["x", "width"],
          ["y", "height"],
        ] as const) {
          expect(
            Math.abs(box[pos] + box[dim] / 2 - ring[pos] - ring[dim] / 2),
          ).toBeLessThan(1);
        }
        const first = await dial.evaluate((e) => getComputedStyle(e).transform);
        await expect
          .poll(() => dial.evaluate((e) => getComputedStyle(e).transform))
          .not.toBe(first);
        await expect(page.locator("#site-loader")).toBeVisible();
      } finally {
        release();
      }
      await expect(page.locator(".hero .generate-btn")).toBeVisible();
      await expect(page.locator("#site-loader")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      await expect(page.locator("#site-loader")).toBeHidden();
      await expect(page.locator("#app-css")).toHaveAttribute("media", "all");
    },
  );
  test(
    "failed " + file + " shows an accessible reload action and recovers",
    async ({ page }) => {
      await page.route("**/assets/index-*." + file, (r) => r.abort(), {
        times: 1,
      });
      await page.goto("./");
      await expect(page.locator(".load-error")).toBeVisible();
      await page.getByRole("button", { name: "Reload", exact: true }).click();
      await expect(page.locator("main .hero")).toBeVisible();
      await expect(page.locator("#site-loader")).toBeHidden();
    },
  );
}
test("an interrupted page download releases the shield and reduced motion keeps it still", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const release = await hold(page, "**/assets/Contact-*.js");
  await page.goto("./");
  await page.locator('header .nav a[href$="/contact/"]').click();
  try {
    await expect(page.locator(".scanner .arc")).toBeVisible();
    await expect(page.locator(".scanner .arc")).toHaveCSS(
      "animation-name",
      "none",
    );
    await page.locator("header .brand").click();
    await expect(page.locator(".hero")).toBeVisible();
    await expect(page.locator("#site-loader")).toBeHidden();
  } finally {
    release();
  }
  await page.locator('header .nav a[href$="/contact/"]').click();
  await expect(page.locator(".support-form")).toBeVisible();
  await expect(page.locator("#site-loader")).toBeHidden();
});

test("mobile navigation reverses without remounting or leaving closed links tabbable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 810 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const nav = page.locator("#primary-links");
  const trigger = page.locator(".mobile-menu");
  await expect(nav).toBeHidden();
  await trigger.click();
  await expect(nav).toHaveCSS("opacity", "1");
  const panel = await nav.elementHandle();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(await nav.evaluate((e) => (e as HTMLElement).inert)).toBe(true);
  await expect(nav).toHaveCSS("pointer-events", "none");
  await trigger.click();
  await expect(nav).toHaveCSS("opacity", "1");
  await trigger.press("Tab");
  await expect(nav.locator("a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(nav).toBeHidden();
  await trigger.click();
  await nav.getByText("Generators").click();
  await expect(nav).toBeHidden();
  expect(await panel?.evaluate((n) => n.isConnected)).toBe(true);
  await page.setViewportSize({ width: 1024, height: 780 });
  await expect(nav).toBeVisible();
  expect(await nav.evaluate((e) => (e as HTMLElement).inert)).toBe(false);
});

test("hosted support uses the supplied destination, email and portfolio", async ({
  page,
}) => {
  const target = "https://formspree.io/f/mnpvdnvd";
  const portfolio = "https://stackiid.github.io/portfolio/";
  let posts = 0;
  await page.route("https://formspree.io/**", async (route) => {
    expect(route.request().url()).toBe(target);
    expect(route.request().method()).toBe("POST");
    posts++;
    await route.fulfill({
      json: { ok: true },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.goto("./contact/");
  await expect(page.locator(".support-form")).toHaveAttribute("action", target);
  await expect(page.locator(".contact-email")).toHaveAttribute(
    "href",
    "mailto:iubaidahmad303@gmail.com",
  );
  for (const selector of ["footer", ".support-links"]) {
    const link = page.locator(selector).getByText("About the developer");
    await expect(link).toHaveAttribute("href", portfolio);
    await expect(link).toHaveAttribute("rel", /noreferrer/);
  }
  await expect(
    page.locator(".support-form .form-end a, .support-form .form-end p"),
  ).toHaveCount(0);
  await expect(page.locator(".support-form .form-end button")).toHaveCount(1);
  await expect(page.locator('footer a[href$="/privacy-policy/"]')).toHaveCount(
    1,
  );
  expect(posts).toBe(0);
  await page.locator("#support-name").fill("Test Visitor");
  await page.locator("#support-email").fill("test@example.com");
  await page.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: "Generator support" }).click();
  await page.locator("#support-subject").fill("Formatting question");
  await page.locator("#support-message").fill("How can I choose a separator?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByRole("heading", { name: "Message submitted" }),
  ).toBeVisible();
  expect(posts).toBe(1);
});

import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  canonicalRoot,
  descriptions,
  folder,
  pages,
  socialCard,
  titleFor,
  type Route,
} from "../../src/app/pages";

test("all public directories, assets and rendered site links resolve under /project/", async ({
  page,
  baseURL,
}) => {
  const routes = Object.keys(pages) as Route[];
  const urls = new Set(
    routes.map((path) => new URL(folder(path), baseURL).href),
  );
  const internal = new Set<string>();
  const errors: number[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status());
  });
  for (const path of routes) {
    const target = new URL(folder(path), baseURL);
    const response = await page.goto(target.href);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("body")).not.toHaveText(/\bv\d+(?:\.\d+)+\b/i, {
      useInnerText: true,
    });
    await expect(page.locator(".release-tag")).toHaveCount(0);
    await expect(page).toHaveTitle(titleFor(path));
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      new URL(folder(path), canonicalRoot).href,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      new URL(folder(path), canonicalRoot).href,
    );
    await expect(page.locator("meta[name=description]")).toHaveAttribute(
      "content",
      descriptions[path],
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      new URL(socialCard.file, canonicalRoot).href,
    );
    const links = await page
      .locator("a[href]")
      .evaluateAll((nodes) => nodes.map((e) => (e as HTMLAnchorElement).href));
    for (const url of links) {
      if (new URL(url).origin === target.origin) {
        expect(urls.has(url), url).toBe(true);
        internal.add(url);
      } else if (url.startsWith("mailto:")) {
        expect(url).toBe("mailto:iubaidahmad303@gmail.com");
      } else expect(url.startsWith("https://")).toBe(true);
    }
    expect(
      await page
        .locator("img")
        .evaluateAll((nodes) =>
          nodes.every(
            (img) =>
              img.hasAttribute("alt") &&
              (img as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    ).toBe(true);
  }
  expect(internal).toEqual(urls);
  expect(errors).toEqual([]);
  await page.locator("header .brand").click();
  await page.locator(".hero-settings").click();
  await expect(page).toHaveURL(new URL("generator/character/", baseURL).href);
  expect(
    await page
      .locator("link[rel=manifest]")
      .evaluate((e) => (e as HTMLLinkElement).href),
  ).toBe(new URL("site.webmanifest", baseURL).href);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    canonicalRoot + "generator/character/",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    canonicalRoot + "generator/character/",
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    canonicalRoot + socialCard.file,
  );
  await page.reload();
  await expect(page.locator(".generator-tabs")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".hero")).toBeVisible();
});

test("a deeply nested missing file serves a real 404 and a working home link", async ({
  page,
  baseURL,
}) => {
  const res = await page.goto("./nowhere/unknown/path/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Page not found",
  );
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  const home = page.getByRole("link", { name: "Return to AegisKey" });
  const target = new URL((await home.getAttribute("href"))!, baseURL);
  expect(target.origin).toBe(new URL(baseURL!).origin);
  await home.click();
  await expect(page).toHaveURL(target.href);
  await expect(page.locator(".hero .generate-btn")).toHaveCount(1);
  await expect(page.locator(".hero h1")).toHaveText(
    "Protection You Can Feel. Privacy You Can Trust.",
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    socialCard.alt,
  );
  await expect(page.locator("main .action-link")).toHaveCount(0);
});

for (const colorScheme of ["dark", "light"] as const) {
  test(
    "text selection follows the " + colorScheme + " palette",
    async ({ page }) => {
      await page.emulateMedia({ colorScheme, forcedColors: "none" });
      await page.goto("./");
      const heading = page.locator(".hero h1");
      await heading.selectText();
      expect(
        await page.evaluate(() => window.getSelection()?.toString()),
      ).toContain("Protection You Can Feel.");
      const colors =
        colorScheme === "dark"
          ? ["rgb(171, 226, 172)", "rgb(16, 29, 25)"]
          : ["rgb(39, 91, 66)", "rgb(250, 251, 247)"];
      for (const selector of [
        ".hero h1 span",
        ".hero h1 em",
        ".site-footer a",
      ]) {
        const actual = await page
          .locator(selector)
          .first()
          .evaluate((element) => {
            const style = getComputedStyle(element, "::selection");
            return [style.backgroundColor, style.color];
          });
        expect(actual).toEqual(colors);
      }
    },
  );

  test(
    "consent can be refused, granted and revoked in " + colorScheme,
    async ({ page, context }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
      await page.goto("./");
      await page.getByRole("button", { name: "Essential only" }).click();
      const key = "aegiskey:theme:v1";
      await page.getByRole("button", { name: /Switch to .* theme/ }).click();
      expect(
        await page.evaluate((k) => localStorage.getItem(k), key),
      ).toBeNull();
      const choices = page.getByRole("button", {
        name: "Privacy choices",
        exact: true,
      });
      await choices.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
        true,
      );
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations.map((v) => v.id)).toEqual([]);
      await page.getByLabel("Remember my theme").check();
      await page.keyboard.press("Escape");
      await expect(choices).toBeFocused();
      await choices.click();
      await expect(page.getByLabel("Remember my theme")).not.toBeChecked();
      await page.getByLabel("Remember my theme").check();
      await dialog.getByText("Save choices").click();
      const theme = colorScheme === "dark" ? "light" : "dark";
      expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(
        theme,
      );
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await choices.click();
      await dialog.getByText("Essential only").click();
      expect(
        await page.evaluate((k) => localStorage.getItem(k), key),
      ).toBeNull();
      expect(await context.cookies()).toEqual([]);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        colorScheme,
      );
    },
  );
}
test("theme reveal is gradual and the fallback works without view transitions", async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.goto("./");
  await page.evaluate(() =>
    document.addEventListener("animationstart", (e) => {
      if (e.animationName === "theme-reveal")
        document.body.dataset.reveal = "yes";
    }),
  );
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-reveal", "yes");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.evaluate(() =>
    Object.defineProperty(document, "startViewTransition", {
      value: undefined,
    }),
  );
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveClass(/theme-easing/);
  await expect(page.locator("html")).not.toHaveClass(/theme-easing/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

// Serve the real build with an optional analytics configuration at a reserved test origin.
// Intercept every request. No event or credential is sent to a remote service.
test("HTTPS upgrade and opt-in reporting omit private values and stop on withdrawal", async ({
  page,
  baseURL,
  request,
}) => {
  const origin = "https://example.invalid/project/";
  const calls: unknown[] = [];
  const unexpected: string[] = [];
  const endpoint = "https://plausible.io/api/event";
  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.url() === endpoint) {
      expect(req.method()).toBe("POST");
      expect(req.headers().referer).toBeUndefined();
      expect(req.headers().cookie).toBeUndefined();
      calls.push(req.postDataJSON());
      return route.fulfill({
        status: 202,
        body: "ok",
        headers: { "access-control-allow-origin": "*" },
      });
    }
    if (
      url.hostname !== "example.invalid" ||
      !url.pathname.startsWith("/project/")
    ) {
      unexpected.push(url.hostname);
      return route.abort();
    }
    const local = new URL(url.pathname, baseURL);
    const response = await request.get(local.href);
    if (req.resourceType() !== "document") return route.fulfill({ response });
    const body = (await response.text())
      .replace(/<meta name="metrics-origin"[^>]*>/g, "")
      .replace(
        "</head>",
        '<meta name="metrics-origin" content="' + origin + '"></head>',
      )
      .replace(/connect-src .*?(?=; object-src)/, "connect-src " + endpoint);
    return route.fulfill({ response, body });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const entry = origin + "?test=discard";
  await page.goto(entry.replace("https:", "http:"), { waitUntil: "commit" });
  await expect(page).toHaveURL(entry);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const option = page.getByLabel("Allow Plausible page counts");
  await expect(option).not.toBeChecked();
  expect(calls).toHaveLength(0);
  await option.check();
  await page.getByRole("button", { name: "Save choices" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator(".hero-settings").click();
  await page.locator(".generate-btn").click();
  await expect(page.locator(".output-mask").first()).toBeVisible();
  await expect.poll(() => calls.length).toBe(2);
  const expected = ["", "generator/character/"].map((path) => ({
    name: "pageview",
    domain: "example.invalid",
    url: origin + path,
  }));
  expect(calls).toEqual(expected);
  await page.locator(".privacy-link").click();
  await page.getByText("Essential only", { exact: true }).click();
  await page.locator("header .brand").click();
  await page.reload();
  await expect(page.locator(".hero")).toBeVisible();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
    localStorage.setItem("aegiskey:notice-ack:v1", "plausible-v1");
  });
  await page.reload();
  await page.locator(".privacy-link").click();
  await expect(page.getByText(/privacy signal blocks/)).toBeVisible();
  expect(calls).toEqual(expected);
  expect(unexpected).toEqual([]);
});

test("the full project license is available from the terms page on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("terms/");
  const license = page.locator(".project-license");
  const published = await page.request.get("notices/aegiskey.txt");
  expect(published.ok()).toBe(true);
  await license.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(license.locator("div")).toBeVisible();
  expect((await license.locator("div").textContent())?.trim()).toBe(
    (await published.text()).trim(),
  );
  expect(await license.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

// Cold browser contexts over loopback. Intended for trend checks, not field data.
import { chromium } from "playwright";
import { server } from "../tests/serve-build.mjs";
const chromiumOptions = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : {};
let browser;
try {
  browser = await chromium.launch(chromiumOptions);
  process.stdout.write(
    "Chromium " +
      browser.version() +
      " on loopback, 5 cold contexts per viewport\n",
  );
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const rows = [];
    for (let n = 0; n < 5; n++) {
      const context = await browser.newContext({
        viewport: { width, height },
        isMobile: width < 700,
        hasTouch: width < 700,
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        const stats = { lcp: 0, cls: 0 };
        Object.defineProperty(window, "observedVitals", { value: stats });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) stats.lcp = e.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries())
            if (!e.hadRecentInput) stats.cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto("http://127.0.0.1:4187/project/");
      await page.locator(".hero .generate-btn").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1200);
      rows.push(
        await page.evaluate(() => {
          const nav = performance.getEntriesByType("navigation")[0];
          const resources = performance.getEntriesByType("resource");
          if (resources.some((x) => x.name.includes("strength.worker")))
            throw new Error("Unexpected worker download");
          return {
            loadMs: nav.loadEventEnd,
            fcpMs: performance.getEntriesByName("first-contentful-paint")[0]
              .startTime,
            lcpMs: window.observedVitals.lcp,
            layoutShift: window.observedVitals.cls,
          };
        }),
      );
      await context.close();
    }
    if (rows.some((r) => !r.lcpMs))
      throw new Error("Browser did not report LCP");
    const median = Object.fromEntries(
      Object.keys(rows[0]).map((k) => [
        k,
        +rows
          .map((r) => r[k])
          .sort((a, b) => a - b)[2]
          .toFixed(4),
      ]),
    );
    process.stdout.write(
      JSON.stringify({
        width,
        height,
        median,
        maxShift: Math.max(...rows.map((r) => r.layoutShift)),
      }) + "\n",
    );
  }
} finally {
  await browser?.close();
  server.close();
}

import { test, expect } from "@playwright/test";
test("PIN core runs with native browser Web Crypto in a secure context", async ({
  page,
}) => {
  // Load only the isolated engine during this test. The public planner does not import it.
  await page.goto("http://127.0.0.1:4188/");
  const verified = await page.evaluate(async (modulePath) => {
    const { generatePin }: typeof import("../../src/core/engine/pin") =
      await import(modulePath);
    const { value, entropyBits } = generatePin(64, { noAdjacentRepeat: true });
    return (
      window.isSecureContext &&
      value.length === 64 &&
      /^[0-9]+$/.test(value) &&
      !/(\d)\1/.test(value) &&
      Number.isFinite(entropyBits)
    );
  }, "/src/core/engine/pin.ts");
  expect(verified).toBe(true);
});

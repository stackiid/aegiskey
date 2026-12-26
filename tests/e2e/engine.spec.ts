import { test, expect } from "@playwright/test";
test("PIN core runs with native browser Web Crypto in a secure context", async ({
  page,
}) => {
  // Load only the isolated engine during this test. Exercise the module independently of its UI.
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

test("isolated character engines enforce their options with native Web Crypto", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4188/");
  const verified = await page.evaluate(async (modulePath) => {
    const {
      generateCharacter,
      generateCustom,
    }: typeof import("../../src/core/engine/character") = await import(
      modulePath
    );
    const character = generateCharacter(74, {
      mode: "mixed",
      symbols: true,
      excludeSimilar: true,
      required: ["lowercase", "uppercase", "symbols", "digits"],
    });
    const custom = generateCustom(16, {
      allowed: "AB99[0",
      required: ["uppercase", "digits", "symbols"],
      excluded: "0",
    });
    return (
      isSecureContext &&
      character.value.length === 74 &&
      [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].every((pattern) =>
        pattern.test(character.value),
      ) &&
      !/[Il1O0o]/.test(character.value) &&
      character.minEntropyBits > 0 &&
      custom.value.length === 16 &&
      [...custom.value].every((c) => "AB9[".includes(c)) &&
      custom.value.includes("[") &&
      custom.value.includes("9") &&
      /[AB]/.test(custom.value) &&
      custom.minEntropyBits > 0
    );
  }, "/src/core/engine/character.ts");
  expect(verified).toBe(true);
});

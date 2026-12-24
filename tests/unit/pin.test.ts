import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { generatePin } from "../../src/core/engine/pin";
beforeEach(() => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => vi.unstubAllGlobals());
it.each([0, 65, -1, 1.5, NaN])("rejects out-of-range lengths", (length) =>
  expect(() => generatePin(length)).toThrow(/length/i),
);
it("enforces flag types at runtime", () => {
  expect(() =>
    generatePin(6, { noAdjacentRepeat: JSON.parse('"false"') }),
  ).toThrow(/option/i);
});
it("accepts one and 64 digits", () => {
  for (const n of [1, 64]) {
    const pin = generatePin(n);
    expect(pin.value.length === n && /^\d+$/.test(pin.value)).toBe(true);
    expect(pin.entropyBits).toBeCloseTo(n * Math.log2(10));
  }
});
it("preserves leading zeroes", () => {
  vi.stubGlobal("crypto", { getRandomValues: (a: Uint32Array) => a.fill(0) });
  expect(generatePin(6).value.startsWith("0")).toBe(true);
});
it("prevents adjacent repeats and counts the conditional choices", () => {
  for (let i = 0; i < 30; i++) {
    const p = generatePin(64, { noAdjacentRepeat: true, noAllIdentical: true });
    expect(!/(\d)\1/.test(p.value)).toBe(true);
    expect(p.entropyBits).toBeCloseTo(Math.log2(10) + 63 * Math.log2(9));
  }
});
it("rejects an impossible all-identical restriction", () => {
  expect(() => generatePin(1, { noAllIdentical: true })).toThrow(/two digits/i);
});
it("resamples an all-identical result without biasing a chosen position", () => {
  let n = 0;
  vi.stubGlobal("crypto", {
    getRandomValues: (a: Uint32Array) => a.fill(n++ < 3 ? 0 : 1),
  });
  const result = generatePin(2, { noAllIdentical: true });
  expect(result.value[0] !== result.value[1]).toBe(true);
  expect(n).toBe(4);
  expect(result.entropyBits).toBeCloseTo(Math.log2(90));
});
it("stops on a failing source that only produces identical results", () => {
  vi.stubGlobal("crypto", { getRandomValues: (a: Uint32Array) => a.fill(0) });
  expect(() => generatePin(2, { noAllIdentical: true })).toThrow(/randomness/i);
});

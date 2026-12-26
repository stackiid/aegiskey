import { describe, expect, it, vi } from "vitest";
import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import { levelFor, levels, maxUnits } from "../../src/core/strength/model";
import { analyze } from "../../src/core/strength/analyze";

describe("local strength bands", () => {
  it("places both sides of every boundary in the correct band", () => {
    expect(levelFor(1)).toBe(1);
    [1e3, 1e6, 1e8, 1e10, 1e14].forEach((n, i) => {
      expect(levelFor(n - 1)).toBe(i + 1);
      expect(levelFor(n)).toBe(i + 2);
    });
    expect(Object.values(levels)).toEqual([
      "Very Weak",
      "Weak",
      "Fair",
      "Good",
      "Strong",
      "Very Strong",
    ]);
  });
  it("never decreases as estimated guesses increase", () => {
    let previous = 1;
    for (let i = 0; i <= 3000; i++) {
      const next = levelFor(10 ** (i / 10));
      expect(next).toBeGreaterThanOrEqual(previous);
      previous = next!;
    }
  });
  it("never assigns a level to invalid or overflowing results", () => {
    for (const value of [-1, 0, 0.1, Infinity, -Infinity, NaN])
      expect(levelFor(value)).toBeNull();
  });
});
describe("offline estimates", () => {
  it("handles short, empty and over-limit input without truncating", () => {
    expect(analyze("x")?.level).toBe(1);
    expect(analyze("")).toBeNull();
    expect(analyze("x".repeat(maxUnits))?.characters).toBe(maxUnits);
    expect(analyze("x".repeat(maxUnits + 1))).toBeNull();
    expect(analyze("𐐀".repeat(129))).toBeNull();
  });
  it("preserves whitespace and counts Unicode code points separately from code units", () => {
    const analysis = analyze(" aZب٣♞𐐀\u0301 ");
    expect(analysis?.characters).toBe(9);
    expect(analysis?.categories).toEqual([
      "Lowercase",
      "Uppercase",
      "Other letters",
      "Digits",
      "Spaces",
      "Symbols",
      "Other",
    ]);
    expect(analyze("   ")?.signals).toContain("repeat");
  });
  it("recognizes common entries, keyboard walks and sequences even when matches overlap", () => {
    const row = analyze(["qwer", "tyuiop"].join(""));
    expect(row?.signals).toEqual(
      expect.arrayContaining(["common", "keyboard"]),
    );
    expect(row?.level).toBe(1);
    expect(analyze("lkjhgfd")?.signals).toContain("keyboard");
    expect(analyze("abcdef")?.signals).toContain("sequence");
    expect(analyze("7654321")?.signals).toContain("sequence");
  });
  it("reports repeated characters, repeated blocks, years and dates", () => {
    expect(analyze("𐐀".repeat(6))?.signals).toContain("repeat");
    expect(analyze("mke".repeat(5))?.signals).toContain("block");
    expect(analyze("17/05/2011")?.signals).toContain("date");
    expect(analyze("2018")?.signals).toContain("date");
  });
  it("recognizes words and distinguishes a phrase from a long repeated fragment", () => {
    const phrase = analyze(["study", "violet", "cloud", "plankton"].join(" "));
    expect(phrase?.signals).toContain("word");
    expect(phrase?.level).toBe(6);
    expect(analyze("x".repeat(50))?.level).toBeLessThan(3);
  });
  it("returns only a bounded summary and never echoes a token", () => {
    const probe = ["canary", "42", "keycap"].join("!");
    const result = analyze(probe);
    expect(Object.keys(result!).sort()).toEqual([
      "categories",
      "characters",
      "level",
      "signals",
    ]);
    expect(JSON.stringify(result).includes(probe.split("!")[0]!)).toBe(false);
  });
  it("fails closed when an estimator throws", () => {
    const stub = vi
      .spyOn(ZxcvbnFactory.prototype, "check")
      .mockImplementationOnce(() => {
        throw new Error("synthetic failure");
      });
    try {
      expect(analyze("x")).toBeNull();
    } finally {
      stub.mockRestore();
    }
  });
});

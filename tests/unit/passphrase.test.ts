import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WordPool, generatePassphrase } from "../../src/core/engine/passphrase";
import { planPhrase, measurePhrase } from "../../src/core/engine/phraseRules";
import { localPool } from "../../src/core/wordlist/local";

const pool = new WordPool(["maple", "ash", "elm", "juniper"]);
beforeEach(() => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => vi.unstubAllGlobals());
function deterministic(...values: number[]) {
  const fill = vi.fn((buffer: Uint32Array) => {
    const value = values.shift();
    if (value === undefined) throw new Error("Unexpected draw");
    return buffer.fill(value);
  });
  vi.stubGlobal("crypto", { getRandomValues: fill });
  return fill;
}

it.each([0, -1, 21, 1.5, NaN, Infinity])(
  "rejects %s words before sampling",
  (count) => {
    const fill = deterministic();
    expect(() => generatePassphrase(pool, count)).toThrow(/word count/i);
    expect(fill).not.toHaveBeenCalled();
  },
);
it("rejects malformed and duplicate pools and copies the validated input", () => {
  for (const invalid of [
    [],
    ["one"],
    ["one", "one"],
    ["one", "Two"],
    ["abc", "a-b"],
    ["one", "two\n"],
    ["aaa", "a"],
    ["abc", null],
    ["abc", "åbc"],
    Array(100001).fill("aaa"),
  ]) {
    expect(() => new WordPool(JSON.parse(JSON.stringify(invalid)))).toThrow();
  }
  const words = ["elm", "ash"];
  const immutable = new WordPool(words);
  words.splice(0);
  deterministic(1);
  expect(generatePassphrase(immutable, 1).value === "Ash").toBe(true);
});

it("samples with replacement, including boundary words, and counts characters exactly", () => {
  const draw = deterministic(0, 3, 0);
  const result = generatePassphrase(pool, 3);
  expect(result.value === "Maple-Juniper-Maple").toBe(true);
  expect(result.characterCount).toBe(19);
  expect(result.wordCount).toBe(3);
  expect(result.entropyBits).toBe(6);
  expect(result.poolSize).toBe(4);
  expect(draw).toHaveBeenCalledTimes(3);
});

it.each(["lowercase", "uppercase", "capitalize"] as const)(
  "keeps %s and fixed separators deterministic",
  (mode) => {
    for (const separator of ["-", "_", " ", ".", "|", "?", "\\", "$"]) {
      deterministic(1, 2);
      const result = generatePassphrase(pool, 2, { separator, mode });
      const styled =
        mode === "lowercase"
          ? ["ash", "elm"]
          : mode === "uppercase"
            ? ["ASH", "ELM"]
            : ["Ash", "Elm"];
      expect(result.value === styled.join(separator)).toBe(true);
      expect(result.entropyBits).toBe(4);
    }
  },
);
it("adds one independent digit and symbol at the end of a single word", () => {
  deterministic(2, 0, 11);
  const result = generatePassphrase(pool, 1, { digit: true, symbol: true });
  expect(result.value === "Elm0?").toBe(true);
  expect(result.entropyBits).toBeCloseTo(Math.log2(4 * 10 * 12));
  expect(result.characterCount).toBe(5);
});
it("keeps each random gap addition separate from the fixed separator", () => {
  const draw = deterministic(1, 9, 0, 2, 0, 11, 0);
  const result = generatePassphrase(pool, 3, {
    digit: true,
    symbol: true,
    placement: "between",
    separator: "!",
  });
  expect(result.value === "Ash9!!Elm0?!Maple").toBe(true);
  expect(result.entropyBits).toBeCloseTo(6 + 2 * Math.log2(120));
  expect(result.characterCount).toBe(result.value.length);
  expect(draw).toHaveBeenCalledTimes(7);
});

it("supports twenty words and calculates all size bounds from the effective pool", () => {
  for (const placement of ["end", "between"] as const) {
    for (const digit of [true, false])
      for (const symbol of [false, true]) {
        const settings = { placement, digit, symbol };
        const result = generatePassphrase(localPool, 20, settings);
        const model = measurePhrase(planPhrase(20, settings), 7772);
        const repeats = placement === "end" ? 1 : 19;
        expect((result.value.match(/[a-zA-Z]+/g) ?? []).length).toBe(20);
        expect(result.characterCount).toBeGreaterThanOrEqual(
          60 + model.fixedLength,
        );
        expect(result.characterCount).toBeLessThanOrEqual(
          180 + model.fixedLength,
        );
        expect(result.entropyBits).toBeCloseTo(
          20 * Math.log2(7772) +
            repeats * Math.log2((digit ? 10 : 1) * (symbol ? 12 : 1)),
        );
      }
  }
});

it("rejects contradictory, ambiguous or untyped options even without a network", () => {
  const fill = deterministic();
  for (const setting of [
    null,
    [],
    false,
    { separator: "---------" },
    { separator: "ab" },
    { separator: "a" },
    { separator: "\n" },
    { separator: 4 },
    { separator: "1" },
    { separator: "\u200b" },
    { mode: "title" },
    { placement: "anywhere" },
    { digit: 1 },
    { symbol: "true" },
    { placement: "between", symbol: true },
  ]) {
    expect(() =>
      generatePassphrase(pool, 1, JSON.parse(JSON.stringify(setting))),
    ).toThrow();
  }
  for (const n of [1, 2.2, 100001])
    expect(() => measurePhrase(planPhrase(1), n)).toThrow();
  expect(fill).not.toHaveBeenCalled();
});
it("never returns a partial phrase if the secure source fails", () => {
  deterministic(2);
  expect(() => generatePassphrase(pool, 2)).toThrow(
    "Secure randomness is unavailable.",
  );
});

it("requires a word pool and accepts exactly spaces and printable ASCII punctuation as separators", () => {
  expect(() => generatePassphrase(JSON.parse("{}"), 3)).toThrow(/validated/i);
  for (let code = 0; code < 128; code++) {
    const separator = String.fromCharCode(code);
    const valid = code >= 32 && code <= 126 && !/[a-z0-9]/i.test(separator);
    if (valid) expect(planPhrase(2, { separator }).separator).toBe(separator);
    else expect(() => planPhrase(2, { separator })).toThrow(/punctuation/i);
  }
});

it("draws distinct words without retries, even with a repeated source index", () => {
  const draw = deterministic(2, 1, 0, 0);
  const out = generatePassphrase(pool, 4, { unique: true, separator: "::" });
  expect(new Set(out.value.split("::")).size).toBe(4);
  expect(out.entropyBits).toBeCloseTo(Math.log2(24));
  expect(out.value.length).toBe(out.characterCount);
  expect(draw).toHaveBeenCalledTimes(4);
  expect(() => generatePassphrase(pool, 5, { unique: true })).toThrow(/pool/);
});
it("places one group of additions in one random gap and accounts for it once", () => {
  for (let i = 0; i < 20; i++) {
    const out = generatePassphrase(pool, 4, {
      placement: "random",
      digits: 3,
      symbols: 4,
      unique: true,
    });
    expect(/\d{3}[!$%^&*@~#_?-]{4}-[A-Z]/.test(out.value)).toBe(true);
    expect(out.entropyBits).toBeCloseTo(Math.log2(24 * 1000 * 12 ** 4));
  }
});
it("withholds joined-word entropy and rejects invalid counts before drawing", () => {
  const out = generatePassphrase(pool, 3, { separator: "" });
  expect(out.entropyBits).toBeNull();
  expect(/^[A-Za-z]+$/.test(out.value)).toBe(true);
  const draw = deterministic();
  for (const n of [NaN, 1.5, -1, 5, Infinity]) {
    expect(() => generatePassphrase(pool, 2, { digits: n })).toThrow();
    expect(() => generatePassphrase(pool, 2, { symbols: n })).toThrow();
  }
  expect(draw).not.toHaveBeenCalled();
});

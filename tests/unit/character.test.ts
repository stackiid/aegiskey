import { webcrypto } from "node:crypto";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import {
  generateCharacter,
  generateCustom,
} from "../../src/core/engine/character";
import {
  groups,
  similarCharacters,
  filterAlphabet,
} from "../../src/core/engine/alphabet";

beforeEach(() => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => vi.unstubAllGlobals());

function fakeSource(...samples: number[]) {
  const fill = vi.fn((buffer: Uint32Array) => {
    const value = samples.shift();
    if (value === undefined) throw new Error("Unexpected draw");
    return buffer.fill(value);
  });
  vi.stubGlobal("crypto", { getRandomValues: fill });
  return fill;
}

it.each([0, -1, 1.5, NaN, Infinity, 75])(
  "checks both length bounds before a draw (%s)",
  (length) => {
    const fill = fakeSource();
    expect(() => generateCharacter(length)).toThrow(/length/i);
    expect(() =>
      generateCustom(length === 75 ? 129 : length, { allowed: "aB" }),
    ).toThrow(/length/i);
    expect(fill).not.toHaveBeenCalled();
  },
);

it("uses a random uppercase first letter, then lowercase and digits by default", () => {
  for (const length of [1, 2, 74]) {
    const result = generateCharacter(length);
    expect(
      result.value.length === length && /^[A-Z][a-z0-9]*$/.test(result.value),
    ).toBe(true);
    expect(result.minEntropyBits).toBeCloseTo(
      Math.log2(26) + (length - 1) * Math.log2(36),
    );
  }
});

it.each([
  ["mixed", 52, /^[a-zA-Z]+$/],
  ["uppercase", 26, /^[A-Z]+$/],
  ["lowercase", 26, /^[a-z]+$/],
] as const)(
  "draws independently from the %s alphabet",
  (mode, size, pattern) => {
    const result = generateCharacter(74, { mode, digits: false });
    expect(pattern.test(result.value)).toBe(true);
    expect(result.minEntropyBits).toBeCloseTo(74 * Math.log2(size));
  },
);

it("honors the eligible pool, permits repeats and uses both endpoints", () => {
  const fill = fakeSource(0, 0, 2, 3);
  const result = generateCharacter(4, {
    mode: "mixed",
    symbols: true,
    allowed: "aaBB0022??!",
    excluded: "0!",
  });
  expect(result.value === "aa2?").toBe(true);
  expect(result.minEntropyBits).toBe(8);
  expect(fill).toHaveBeenCalledTimes(4);
});

it("removes exactly the six marked lookalikes and includes the documented symbols", () => {
  const chars = groups.map((g) => g.characters).join("");
  expect(new Set(chars).size).toBe(74);
  const result = generateCharacter(74, {
    mode: "mixed",
    excludeSimilar: true,
    symbols: true,
  });
  expect(
    [...result.value].every(
      (c) => chars.includes(c) && !similarCharacters.includes(c),
    ),
  ).toBe(true);
  expect(result.minEntropyBits).toBeCloseTo(74 * Math.log2(68));
  const marks = generateCharacter(3, {
    mode: "none",
    digits: false,
    symbols: true,
  });
  expect([...marks.value].every((c) => groups[3].characters.includes(c))).toBe(
    true,
  );
  expect(marks.minEntropyBits).toBeCloseTo(3 * Math.log2(12));
});

it("rejects impossible settings, missing groups, duplicates and unsupported options before sampling", () => {
  const fill = fakeSource();
  const invalid = [
    null,
    [],
    "invalid",
    { mode: "none", digits: false },
    { allowed: "ab" },
    { allowed: "AB" },
    { mode: "mixed", allowed: "Ilo1O0", excludeSimilar: true },
    { mode: "uppercase", required: ["lowercase"] },
    { mode: "mixed", digits: false, required: ["digits"] },
    { mode: "mixed", required: ["digits", "digits"] },
    { mode: "mixed", required: ["digits", "uppercase", "lowercase"] },
    { required: ["lowercase", "digits"] },
    { mode: "missing" },
    { mode: "toString" },
    { required: ["unknown"] },
    { required: "uppercase" },
    { excludeSimilar: "false" },
    { digits: 0 },
    { symbols: null },
    { allowed: 42 },
    { excluded: null },
  ];
  for (const options of invalid) {
    expect(() =>
      generateCharacter(2, JSON.parse(JSON.stringify(options))),
    ).toThrow();
  }
  expect(() => generateCharacter(1, { required: ["digits"] })).toThrow();
  expect(fill).not.toHaveBeenCalled();
});

it("always covers every required category after filtering and shuffling", () => {
  const required = groups.map((group) => group.id);
  for (const length of [4, 5, 16, 74]) {
    for (let i = 0; i < 12; i++) {
      const result = generateCharacter(length, {
        mode: "mixed",
        symbols: true,
        required,
        excludeSimilar: true,
        excluded: "9xY?",
      });
      expect(result.value.length).toBe(length);
      expect(
        [...result.value].every(
          (c) => !(similarCharacters + "9xY?").includes(c),
        ),
      ).toBe(true);
      expect(
        groups.every((g) =>
          [...result.value].some((c) => g.characters.includes(c)),
        ),
      ).toBe(true);
      expect(result.minEntropyBits).toBeGreaterThan(0);
      expect(result.minEntropyBits).toBeLessThan(length * Math.log2(64));
    }
  }
});

it("counts the uppercase prefix once and shuffles the remaining slots", () => {
  const fill = fakeSource(0, 0, 0, 0);
  const result = generateCharacter(3, {
    allowed: "ABa1",
    required: ["uppercase", "lowercase", "digits"],
  });
  expect(result.value === "A1a").toBe(true);
  expect(result.minEntropyBits).toBe(2);
  expect(fill).toHaveBeenCalledTimes(4);
  expect(
    generateCharacter.bind(null, 1, { allowed: "Z", required: ["uppercase"] }),
  ).toThrow(/choice/i);
});

it("handles a restricted uppercase-only pool for a one-character default", () => {
  const result = generateCharacter(1, {
    allowed: "AZ",
    required: ["uppercase"],
  });
  expect(result.minEntropyBits).toBe(1);
  expect(/^[AZ]$/.test(result.value)).toBe(true);
});

it("uses literal visible ASCII and removes duplicates before drawing from custom pools", () => {
  const chars = "aAaA]/*-[.^+";
  const allowed = filterAlphabet(chars, false, "^+");
  expect(allowed).toEqual(["a", "A", "]", "/", "*", "-", "[", "."]);
  const result = generateCustom(74, { allowed: chars, excluded: "^+" });
  expect([...result.value].every((c) => allowed.includes(c))).toBe(true);
  expect(result.minEntropyBits).toBe(222);
  const restricted = generateCustom(2, {
    allowed: "o[B1",
    excludeSimilar: true,
    required: ["uppercase", "symbols"],
  });
  expect(/^(B\[|\[B)$/.test(restricted.value)).toBe(true);
  expect(restricted.minEntropyBits).toBeCloseTo(1);
});

it("rejects empty, deterministic, oversized and invalid input without echoing it", () => {
  const fill = fakeSource();
  for (const allowed of [
    "",
    "aaa",
    "a b",
    "ab\n",
    "ab\u0000",
    "a\u200b",
    "a\u200Db",
    "ab".repeat(257),
  ]) {
    expect(() => generateCustom(5, { allowed })).toThrow(
      /alphabet|choice|pool/i,
    );
  }
  expect(() => generateCustom(5, { allowed: "ab", excluded: "ab" })).toThrow();
  expect(() =>
    generateCustom(5, { allowed: "ab", excluded: "bad input" }),
  ).toThrow(/^Invalid character alphabet\.$/);
  expect(() => generateCustom(5, JSON.parse("{}"))).toThrow();
  expect(fill).not.toHaveBeenCalled();
});

it("measures the most probable output, including unequal group sizes and repeated free draws", () => {
  // Two seeds, two free draws, 12 ordered placements. The largest
  // multiplicity is 2*2; the most likely string has probability 1/96.
  const result = generateCustom(4, {
    allowed: "ab1!",
    required: ["lowercase", "digits"],
  });
  expect(result.minEntropyBits).toBeCloseTo(Math.log2(96));
  // With a required lowercase and a free draw, aa occurs half the time.
  const one = generateCustom(2, { allowed: "a1", required: ["lowercase"] });
  expect(one.minEntropyBits).toBeCloseTo(1);
});

it("fails closed on an insecure context or a failure part way through a draw", () => {
  vi.stubGlobal("isSecureContext", false);
  expect(() => generateCharacter(10)).toThrow(/secure context/i);
  vi.stubGlobal("isSecureContext", true);
  fakeSource(0, 1);
  expect(() => generateCustom(3, { allowed: "ab" })).toThrow(
    "Secure randomness is unavailable.",
  );
});

it("matches exhaustive output frequencies for two required groups and a free slot", () => {
  // Enumerate all 18 equally likely paths with an artificial three-character pool.
  const counts = new Map<string, number>();
  let measured = 0;
  for (let free = 0; free < 3; free++) {
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 2; i++) {
        fakeSource(0, 0, free, j, i);
        const result = generateCustom(3, {
          allowed: "a1?",
          required: ["lowercase", "digits"],
        });
        counts.set(result.value, (counts.get(result.value) ?? 0) + 1);
        measured = result.minEntropyBits;
      }
    }
  }
  expect(counts.size).toBe(12);
  expect(measured).toBeCloseTo(-Math.log2(Math.max(...counts.values()) / 18));
});

it("uses normalized Unicode code points for custom sets up to 128 positions", () => {
  const options = {
    allowed: "a\u0301áЖ५♞",
    required: ["lowercase", "uppercase", "digits", "symbols"] as const,
  };
  const out = generateCustom(128, options);
  expect(
    [...out.value].length === 128 &&
      [...out.value].every((c) => "áЖ५♞".includes(c)) &&
      [..."áЖ५♞"].every((c) => out.value.includes(c)),
  ).toBe(true);
  expect(() => generateCustom(5, { allowed: "a\uFE0Fb" })).toThrow(/alphabet/);
  expect(() => generateCustom(5, { ...options, excluded: "a\u0301" })).toThrow(
    /required/,
  );
});

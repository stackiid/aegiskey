import { afterEach, expect, it, vi } from "vitest";
import {
  randomInteger,
  selectOne,
  shuffle,
} from "../../src/core/crypto/random";
afterEach(() => vi.unstubAllGlobals());
function samples(words: number[][]) {
  let i = 0;
  const fill = vi.fn((buffer: Uint32Array) => {
    const next = words[i++];
    if (!next || next.length !== buffer.length)
      throw new Error("Unexpected request");
    buffer.set(next);
    return buffer;
  });
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", { getRandomValues: fill });
  return fill;
}
it.each([0, -1, 2.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
  "rejects an invalid bound before sampling",
  (bound) => {
    const fill = samples([]);
    expect(() => randomInteger(bound)).toThrow();
    expect(fill).not.toHaveBeenCalled();
  },
);
it("rejects the incomplete 32-bit tail before reducing", () => {
  const fill = samples([[0xffffffff], [17]]);
  expect(randomInteger(10)).toBe(7);
  expect(fill).toHaveBeenCalledTimes(2);
});
it("supports the complete 32-bit interval", () => {
  samples([[0xffffffff]]);
  expect(randomInteger(2 ** 32)).toBe(2 ** 32 - 1);
});
it("rejects the incomplete 53-bit tail at the largest safe bound", () => {
  samples([
    [0xffffffff, 0xffffffff],
    [0xffffffff, 0xfffffffe],
  ]);
  expect(randomInteger(Number.MAX_SAFE_INTEGER)).toBe(
    Number.MAX_SAFE_INTEGER - 1,
  );
});
it("handles unit bounds", () => {
  samples([[123]]);
  expect(randomInteger(1)).toBe(0);
});
it.each([false, undefined])("requires a secure context", (state) => {
  const fill = samples([]);
  vi.stubGlobal("isSecureContext", state);
  expect(() => randomInteger(5)).toThrow(/secure context/i);
  expect(fill).not.toHaveBeenCalled();
});
it("fails closed without Web Crypto", () => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", undefined);
  expect(() => randomInteger(5)).toThrow(/Web Crypto/);
});
it("limits draws when every value is rejected", () => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", {
    getRandomValues: (a: Uint32Array) => a.fill(0xffffffff),
  });
  expect(() => randomInteger(10)).toThrow(/randomness/i);
});
it("uses a non-sensitive error for native source failures", () => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", {
    getRandomValues: () => {
      throw new Error("native failure");
    },
  });
  expect(() => randomInteger(2)).toThrow("Secure randomness is unavailable.");
});
it("selects from a nonempty pool and leaves shuffled inputs intact", () => {
  samples([[1], [0], [0]]);
  expect(selectOne(["left", "right"])).toBe("right");
  const values = [0, 1, 2];
  expect(shuffle(values)).toEqual([1, 2, 0]);
  expect(values).toEqual([0, 1, 2]);
  expect(() => selectOne([])).toThrow();
});

it("fails closed when a faulty provider detaches the output buffer", () => {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", {
    getRandomValues: (words: Uint32Array) => {
      structuredClone(words.buffer, { transfer: [words.buffer] });
    },
  });
  expect(() => randomInteger(10)).toThrow("Secure randomness is unavailable.");
});
it("rejects sparse pool input instead of returning an absent value", () => {
  samples([[0]]);
  expect(() => selectOne(new Array<string>(1))).toThrow(/pool element/);
});

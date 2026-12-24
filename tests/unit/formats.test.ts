import { describe, it, expect } from "vitest";
import { searchBits } from "../../src/features/formats";
describe("independent uniform choices", () => {
  it("models the alphabet and length", () => {
    expect(searchBits(6, 10)).toBeCloseTo(Math.log2(1_000_000));
    expect(searchBits(5, 2048)).toBe(55);
  });
  it.each([
    [0, 10],
    [2, 1],
    [-1, 10],
    [1.2, 4],
    [4, NaN],
    [4, 2.5],
  ])("rejects invalid values", (length, pool) =>
    expect(searchBits(length, pool)).toBeNull(),
  );
});

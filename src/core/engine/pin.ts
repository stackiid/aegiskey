import { randomInteger } from "../crypto/random";
export interface PinOptions {
  noAdjacentRepeat?: boolean;
  noAllIdentical?: boolean;
}

export function planPin(length: number, options: PinOptions = {}) {
  if (!Number.isInteger(length) || length < 1 || length > 64)
    throw new RangeError("PIN length must be from 1 to 64.");
  const { noAdjacentRepeat = false, noAllIdentical = false } = options;
  if (
    typeof noAdjacentRepeat !== "boolean" ||
    typeof noAllIdentical !== "boolean"
  )
    throw new TypeError("PIN options must be boolean.");
  if (noAllIdentical && length === 1)
    throw new RangeError("This restriction requires at least two digits.");
  const firstBits = Math.log2(10);
  const unconstrainedBits = length * firstBits;
  let entropyBits = unconstrainedBits;
  if (noAdjacentRepeat) entropyBits = firstBits + (length - 1) * Math.log2(9);
  else if (noAllIdentical)
    entropyBits =
      unconstrainedBits + Math.log1p(-(10 ** (1 - length))) / Math.LN2;
  return { entropyBits, noAdjacentRepeat, noAllIdentical };
}

export function generatePin(length: number, options: PinOptions = {}) {
  const { entropyBits, noAdjacentRepeat, noAllIdentical } = planPin(
    length,
    options,
  );
  for (let attempt = 0; attempt < 128; attempt++) {
    let previous = randomInteger(10);
    let value = String(previous);
    let allIdentical = true;
    for (let index = 1; index < length; index++) {
      let digit = randomInteger(noAdjacentRepeat ? 9 : 10);
      // Map 0..8 onto the nine candidates other than the last digit.
      if (noAdjacentRepeat && digit >= previous) digit++;
      if (digit !== previous) allIdentical = false;
      value += String(digit);
      previous = digit;
    }
    if (noAllIdentical && allIdentical) continue;
    return { value, entropyBits };
  }
  throw new Error("Secure randomness could not produce an eligible PIN.");
}

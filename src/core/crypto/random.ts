const UINT32_RANGE = 2 ** 32;
const UINT53_RANGE = 2 ** 53;
const MAX_DRAWS = 128;

export function secureSource() {
  if (globalThis.isSecureContext !== true)
    throw new Error("A secure context is required.");
  const source = globalThis.crypto;
  if (typeof source?.getRandomValues !== "function")
    throw new Error("Web Crypto is unavailable.");

  return source;
}

/** A uniform integer from 0 up to (but excluding) max, for any positive safe bound. */
export function randomInteger(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0)
    throw new RangeError("A positive safe integer bound is required.");
  const source = secureSource();
  const range = max <= UINT32_RANGE ? UINT32_RANGE : UINT53_RANGE;
  const cutoff = range - (range % max);
  const words = new Uint32Array(range === UINT32_RANGE ? 1 : 2);
  for (let attempt = 0; attempt < MAX_DRAWS; attempt++) {
    try {
      source.getRandomValues(words);
    } catch {
      throw new Error("Secure randomness is unavailable.");
    }
    const first = words[0];
    const second = words[1];
    if (first === undefined || (range === UINT53_RANGE && second === undefined))
      throw new Error("Secure randomness is unavailable.");
    // 21 high bits and 32 low bits form an exactly representable 53-bit integer.
    const sample =
      second === undefined ? first : (first & 0x1fffff) * UINT32_RANGE + second;
    if (sample < cutoff) return sample % max;
  }
  throw new Error("Secure randomness could not produce an eligible value.");
}

function member<T>(values: readonly T[], index: number): T {
  const value = values[index];
  if (value === undefined)
    throw new RangeError("An eligible pool element is required.");
  return value;
}
export function selectOne<T>(values: readonly T[]): T {
  return member(values, randomInteger(values.length));
}
/** Fisher-Yates on a copy. Input pools can be shared safely among generators. */
export function shuffle<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInteger(i + 1);
    const current = member(result, i);
    result[i] = member(result, j);
    result[j] = current;
  }
  return result;
}

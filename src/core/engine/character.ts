import { selectOne, shuffle } from "../crypto/random";
import {
  filterAlphabet,
  groups,
  uppercaseLetters,
  type Group,
} from "./alphabet";

interface Restrictions {
  excluded?: string;
  excludeSimilar?: boolean;
  required?: readonly Group[];
}

export interface CharacterOptions extends Restrictions {
  mode?: "capitalize" | "mixed" | "uppercase" | "lowercase" | "none";
  digits?: boolean;
  symbols?: boolean;
  allowed?: string;
}

export interface CustomOptions extends Restrictions {
  allowed: string;
}

export const customMax = 128;
export function customAlphabet(input: string) {
  if (typeof input !== "string" || input.length > 1024)
    throw new TypeError("Invalid character alphabet.");
  const text = input.normalize("NFC");
  if (
    [...text].length > 512 ||
    /[\p{C}\p{M}\p{Z}\p{Default_Ignorable_Code_Point}]/u.test(text)
  )
    throw new TypeError("Invalid character alphabet.");
  return text;
}

function validateAlphabet(characters: string) {
  if (
    typeof characters !== "string" ||
    characters.length > 256 ||
    /[^!-~]/.test(characters)
  )
    throw new TypeError("Invalid character alphabet.");
}

function validate(length: number, options: Restrictions, custom = false) {
  const max = custom ? customMax : 74;
  if (!Number.isInteger(length) || length < 1 || length > max)
    throw new RangeError(`Character length must be from 1 to ${max}.`);
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw new TypeError("Invalid character options.");
  const { excluded = "", excludeSimilar = false, required = [] } = options;
  if (!custom) validateAlphabet(excluded);
  if (typeof excludeSimilar !== "boolean")
    throw new TypeError("Exclusion must be a boolean.");
  if (
    !Array.isArray(required) ||
    required.length > groups.length ||
    new Set(required).size !== required.length
  )
    throw new RangeError("Expected distinct required groups.");
  for (const id of required) {
    if (!groups.some((group) => group.id === id))
      throw new RangeError("Unknown character group.");
  }
  return {
    excluded: custom ? customAlphabet(excluded) : excluded,
    excludeSimilar,
    required,
  };
}

/** Group membership is disjoint, including punctuation outside the standard set. */
export function category(c: string): Group {
  if (/\p{Ll}/u.test(c)) return "lowercase";
  if (/\p{Lu}/u.test(c)) return "uppercase";
  if (/\p{Nd}/u.test(c)) return "digits";
  return "symbols";
}

// Each required draw is tagged before the shuffle. For a particular output,
// the number of possible tag placements is the product of its required-group
// counts. This product is largest when those counts are as equal as possible.
// See docs/04-generation.md for the probability calculation and assumptions.
function minEntropy(length: number, size: number, required: string[][]) {
  const k = required.length;
  if (length === 0) return 0;
  if (k === 0) return length * Math.log2(size);
  let bits = (length - k) * Math.log2(size);
  for (const [i, group] of required.entries()) {
    const count = Math.floor(length / k) + (i < length % k ? 1 : 0);
    bits += Math.log2(((length - i) * group.length) / count);
  }
  return bits;
}

function plan(
  length: number,
  pool: string[],
  required: readonly Group[],
  prefix?: string[],
) {
  if (prefix && !prefix.length)
    throw new RangeError("No eligible uppercase first letter.");
  const slots = length - (prefix ? 1 : 0);
  if (slots > 0 && !pool.length) throw new RangeError("Empty character pool.");
  const pending = required.filter((id) => !(prefix && id === "uppercase"));
  if (pending.length > slots)
    throw new RangeError("Length cannot fit the required groups.");
  const requiredPools = pending.map((id) =>
    pool.filter((c) => category(c) === id),
  );
  if (requiredPools.some((group) => !group.length))
    throw new RangeError("A required group has no eligible characters.");
  const minEntropyBits =
    Math.log2(prefix?.length ?? 1) +
    minEntropy(slots, pool.length, requiredPools);
  if (minEntropyBits <= 0)
    throw new RangeError("At least two possible output choices are required.");

  return { pool, prefix, requiredPools, slots, minEntropyBits };
}

function draw({
  pool,
  prefix,
  requiredPools,
  slots,
  minEntropyBits,
}: ReturnType<typeof plan>) {
  const first = prefix ? selectOne(prefix) : "";
  const chars = requiredPools.map((group) => selectOne(group));
  while (chars.length < slots) chars.push(selectOne(pool));
  const tail = requiredPools.length ? shuffle(chars) : chars;
  return { value: first + tail.join(""), minEntropyBits };
}

/** Capitalize draws an uppercase initial and allows only lowercase letters
 * in the rest of the string, alongside any enabled digits or symbols. */
export function planCharacter(length: number, options: CharacterOptions = {}) {
  const { excluded, excludeSimilar, required } = validate(length, options);
  const {
    mode = "capitalize",
    digits = true,
    symbols = false,
    allowed,
  } = options;
  if (
    typeof digits !== "boolean" ||
    typeof symbols !== "boolean" ||
    !["capitalize", "mixed", "uppercase", "lowercase", "none"].includes(mode)
  )
    throw new TypeError("Invalid character options.");
  if (allowed !== undefined) validateAlphabet(allowed);
  const enabled = {
    lowercase:
      mode === "mixed" || mode === "lowercase" || mode === "capitalize",
    uppercase: mode === "mixed" || mode === "uppercase",
    digits,
    symbols,
  };
  const characters = groups
    .filter((g) => enabled[g.id])
    .map((g) => g.characters)
    .join("");
  const eligible = (s: string) =>
    filterAlphabet(s, excludeSimilar, excluded, allowed);
  const prefix = mode === "capitalize" ? eligible(uppercaseLetters) : undefined;
  return plan(length, eligible(characters), required, prefix);
}

export function planCustom(length: number, options: CustomOptions) {
  const { excluded, excludeSimilar, required } = validate(
    length,
    options,
    true,
  );
  const allowed = customAlphabet(options.allowed);
  return plan(
    length,
    filterAlphabet(allowed, excludeSimilar, excluded),
    required,
  );
}

export function generateCharacter(
  length: number,
  options: CharacterOptions = {},
) {
  return draw(planCharacter(length, options));
}
export function generateCustom(length: number, options: CustomOptions) {
  return draw(planCustom(length, options));
}

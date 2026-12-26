import { standardSymbols } from "./alphabet";

export const caseModes = ["capitalize", "lowercase", "uppercase"] as const;
export const maxWords = 20;
export const maxPoolSize = 100_000;
export interface PhraseOptions {
  mode?: (typeof caseModes)[number];
  separator?: string;
  digit?: boolean;
  symbol?: boolean;
  digits?: number;
  symbols?: number;
  unique?: boolean;
  placement?: "end" | "between" | "random";
}
export type PhrasePlan = Readonly<
  Required<PhraseOptions> & { wordCount: number }
>;

export function validSeparator(value: string) {
  return (
    typeof value === "string" &&
    value.length <= 8 &&
    !/[^ -~]|[a-z0-9]/i.test(value)
  );
}

// Resolve the old single-addition flags and the new counts before any sampling.
export function planPhrase(
  wordCount: number,
  options: PhraseOptions = {},
): PhrasePlan {
  if (!Number.isInteger(wordCount) || wordCount < 1 || wordCount > maxWords)
    throw new RangeError("Word count must be from 1 to 20.");
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw new TypeError("Invalid passphrase options.");
  const {
    mode = "capitalize",
    separator = "-",
    digit = false,
    symbol = false,
    digits = Number(digit),
    symbols = Number(symbol),
    unique = false,
    placement = "end",
  } = options;
  if (
    !caseModes.includes(mode) ||
    typeof digit !== "boolean" ||
    typeof symbol !== "boolean" ||
    typeof unique !== "boolean" ||
    ![digits, symbols].every((n) => Number.isInteger(n) && n >= 0 && n <= 4) ||
    !["end", "between", "random"].includes(placement)
  )
    throw new TypeError("Invalid passphrase options.");
  if (!validSeparator(separator))
    throw new RangeError("Use up to eight spaces or ASCII punctuation marks.");
  if (placement !== "end" && (digits || symbols) && wordCount < 2)
    throw new RangeError("Between-word additions require at least two words.");
  return Object.freeze({
    wordCount,
    mode,
    separator,
    digit: digits > 0,
    symbol: symbols > 0,
    digits,
    symbols,
    unique,
    placement,
  });
}

export function measurePhrase(plan: PhrasePlan, poolSize: number) {
  if (
    !Number.isInteger(poolSize) ||
    poolSize < 2 ||
    poolSize > maxPoolSize ||
    (plan.unique && poolSize < plan.wordCount)
  )
    throw new RangeError("Invalid word pool size.");
  const { wordCount, placement, digits, symbols, separator } = plan;
  const slots = placement === "between" ? wordCount - 1 : 1;
  let wordBits = 0;
  for (let i = 0; i < wordCount; i++)
    wordBits += Math.log2(poolSize - (plan.unique ? i : 0));
  const extraBits =
    slots *
    (digits * Math.log2(10) + symbols * Math.log2(standardSymbols.length));
  const fixedLength =
    (wordCount - 1) * separator.length + slots * (digits + symbols);
  // Unknown boundaries can give multiple word tuples the same visible output.
  // With fixed non-letter delimiters we conservatively ignore random gap choice.
  const entropyBits = wordCount > 1 && !separator ? null : wordBits + extraBits;
  return { wordBits, extraBits, entropyBits, fixedLength };
}

export function styleWord(word: string, mode: PhrasePlan["mode"]) {
  if (mode === "uppercase") return word.toUpperCase();
  if (mode === "capitalize")
    return word.charAt(0).toUpperCase() + word.slice(1);
  return word;
}
export function addsAfter(plan: PhrasePlan, index: number, gap = 0) {
  if (plan.placement === "random") return index === gap;
  return plan.placement === "end"
    ? index === plan.wordCount - 1
    : index < plan.wordCount - 1;
}

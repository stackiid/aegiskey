import { standardSymbols } from "./alphabet";

export const caseModes = ["capitalize", "lowercase", "uppercase"] as const;
export const maxWords = 20;
export const maxPoolSize = 100_000;
export interface PhraseOptions {
  mode?: (typeof caseModes)[number];
  separator?: string;
  digit?: boolean;
  symbol?: boolean;
  placement?: "end" | "between";
}
export type PhrasePlan = Readonly<
  Required<PhraseOptions> & { wordCount: number }
>;

// Keep the plan immutable while a vocabulary request is in flight.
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
    placement = "end",
  } = options;
  if (
    !caseModes.includes(mode) ||
    typeof digit !== "boolean" ||
    typeof symbol !== "boolean" ||
    (placement !== "end" && placement !== "between")
  )
    throw new TypeError("Invalid passphrase options.");
  // Every word contains letters only. A fixed, non-alphanumeric boundary
  // preserves a unique decoding even if an extra symbol equals the separator.
  if (
    typeof separator !== "string" ||
    separator.length !== 1 ||
    !/^[ -~]$/.test(separator) ||
    /[A-Za-z0-9]/.test(separator)
  )
    throw new RangeError("Use one space or ASCII punctuation mark.");
  if (placement === "between" && (digit || symbol) && wordCount < 2)
    throw new RangeError("Between-word additions require at least two words.");
  return Object.freeze({
    wordCount,
    mode,
    separator,
    digit,
    symbol,
    placement,
  });
}

export function measurePhrase(plan: PhrasePlan, poolSize: number) {
  if (!Number.isInteger(poolSize) || poolSize < 2 || poolSize > maxPoolSize)
    throw new RangeError("Invalid word pool size.");
  const { wordCount, digit, symbol, placement } = plan;
  const slots = placement === "between" ? wordCount - 1 : 1;
  const wordBits = wordCount * Math.log2(poolSize);
  const extraBits =
    slots * Math.log2((digit ? 10 : 1) * (symbol ? standardSymbols.length : 1));
  const fixedLength = wordCount - 1 + slots * (Number(digit) + Number(symbol));
  return {
    wordBits,
    extraBits,
    entropyBits: wordBits + extraBits,
    fixedLength,
  };
}

export function styleWord(word: string, mode: PhrasePlan["mode"]) {
  if (mode === "uppercase") return word.toUpperCase();
  if (mode === "capitalize")
    return word.charAt(0).toUpperCase() + word.slice(1);
  return word;
}

export function addsAfter(plan: PhrasePlan, index: number) {
  return plan.placement === "end"
    ? index === plan.wordCount - 1
    : index < plan.wordCount - 1;
}

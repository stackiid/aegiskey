import { randomInteger, selectOne } from "../crypto/random";
import { standardSymbols } from "./alphabet";
import {
  addsAfter,
  maxPoolSize,
  measurePhrase,
  planPhrase,
  styleWord,
  type PhraseOptions,
} from "./phraseRules";

export class WordPool {
  readonly #words: readonly string[];
  constructor(entries: readonly string[]) {
    if (
      !Array.isArray(entries) ||
      entries.length < 2 ||
      entries.length > maxPoolSize
    )
      throw new RangeError("Invalid word pool size.");
    const words = [...entries];
    if (
      words.some(
        (word) => typeof word !== "string" || !/^[a-z]{3,9}$/.test(word),
      ) ||
      new Set(words).size !== words.length
    )
      throw new RangeError("Expected unique lowercase words.");
    this.#words = Object.freeze(words);
    Object.freeze(this);
  }
  get size() {
    return this.#words.length;
  }
  pick() {
    return selectOne(this.#words);
  }
  // Sparse partial Fisher-Yates. No retries, and no mutation of shared data.
  distinct(count: number) {
    if (!Number.isInteger(count) || count < 1 || count > this.size)
      throw new RangeError("Invalid word count.");
    const swapped = new Map<number, number>();
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      const j = i + randomInteger(this.size - i);
      words.push(this.#words[swapped.get(j) ?? j]!);
      swapped.set(j, swapped.get(i) ?? i);
    }
    return words;
  }
}

export function generatePassphrase(
  pool: WordPool,
  wordCount: number,
  options: PhraseOptions = {},
) {
  const plan = planPhrase(wordCount, options);
  if (!(pool instanceof WordPool))
    throw new TypeError("A validated word pool is required.");
  const { entropyBits } = measurePhrase(plan, pool.size);
  const selected = plan.unique ? pool.distinct(wordCount) : null;
  const gap =
    plan.placement === "random" && (plan.digits || plan.symbols)
      ? randomInteger(wordCount - 1)
      : 0;
  const parts: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    parts.push(styleWord(selected?.[i] ?? pool.pick(), plan.mode));
    const last = i === wordCount - 1;
    if (addsAfter(plan, i, gap)) {
      for (let d = 0; d < plan.digits; d++)
        parts.push(String(randomInteger(10)));
      for (let s = 0; s < plan.symbols; s++)
        parts.push(
          standardSymbols.charAt(randomInteger(standardSymbols.length)),
        );
    }
    if (!last) parts.push(plan.separator);
  }
  const value = parts.join("");
  return {
    value,
    wordCount,
    characterCount: value.length,
    poolSize: pool.size,
    entropyBits,
  };
}

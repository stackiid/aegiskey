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
  const parts: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    parts.push(styleWord(pool.pick(), plan.mode));
    const last = i === wordCount - 1;
    if (addsAfter(plan, i)) {
      if (plan.digit) parts.push(String(randomInteger(10)));
      if (plan.symbol)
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

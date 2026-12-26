import { ZxcvbnFactory, type MatchExtended } from "@zxcvbn-ts/core";
import { adjacencyGraphs, dictionary } from "@zxcvbn-ts/language-common";
import * as english from "@zxcvbn-ts/language-en";
import {
  levelFor,
  maxUnits,
  type Assessment,
  type Category,
  type Signal,
} from "./model";

const estimator = new ZxcvbnFactory({
  maxLength: maxUnits,
  graphs: adjacencyGraphs,
  dictionary: { ...dictionary, ...english.dictionary },
  translations: english.translations,
});

const classes: [Category, RegExp][] = [
  ["Lowercase", /\p{Ll}/u],
  ["Uppercase", /\p{Lu}/u],
  ["Other letters", /[\p{Lo}\p{Lm}\p{Lt}]/u],
  ["Digits", /\p{Nd}/u],
  ["Spaces", /\s/u],
  ["Symbols", /[\p{P}\p{S}]/u],
  ["Other", /[^\p{L}\p{Nd}\s\p{P}\p{S}]/u],
];

// The winning match can hide overlapping patterns, e.g. a known keyboard row
// may be ranked as a common password. These extra hints never change the score.
function patterns(input: string, matches: MatchExtended[]): Signal[] {
  const found = new Set<Signal>();
  for (const match of matches) {
    switch (match.pattern) {
      case "dictionary":
        found.add(
          match.dictionaryName === "passwords-common" ? "common" : "word",
        );
        break;
      case "spatial":
        found.add("keyboard");
        break;
      case "sequence":
      case "wordSequence":
        found.add("sequence");
        break;
      case "date":
        found.add("date");
        break;
      case "regex":
        if (match.regexName === "recentYear") found.add("date");
        break;
      case "repeat":
        found.add([...match.baseToken].length === 1 ? "repeat" : "block");
    }
  }
  if (/(.)\1{2,}/su.test(input)) found.add("repeat");
  const lower = input.toLowerCase();
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const runs = ["abcdefghijklmnopqrstuvwxyz", "01234567890"];
  for (let i = 0; i + 4 <= lower.length; i++) {
    const part = lower.slice(i, i + 4);
    const reverse = [...part].reverse().join("");
    const contains = (row: string) =>
      row.includes(part) || row.includes(reverse);
    if (rows.some(contains)) found.add("keyboard");
    if (runs.some(contains)) found.add("sequence");
  }
  return [...found];
}

// Return only aggregate counts and closed vocabularies. Raw matches, feedback,
// tokens, times and estimator exceptions must never leave this boundary.
export function analyze(input: string): Assessment | null {
  if (typeof input !== "string" || !input.length || input.length > maxUnits)
    return null;
  try {
    const { guesses, sequence } = estimator.check(input);
    const level = levelFor(guesses);
    if (!level) return null;
    return {
      level,
      characters: [...input].length,
      categories: classes
        .filter(([, re]) => re.test(input))
        .map(([name]) => name),
      signals: patterns(input, sequence),
    };
  } catch {
    return null;
  }
}

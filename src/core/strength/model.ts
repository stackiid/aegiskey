// This bound matches the estimator's UTF-16 limit. Never grade just a prefix.
export const maxUnits = 256;
export const levels = {
  1: "Very Weak",
  2: "Weak",
  3: "Fair",
  4: "Good",
  5: "Strong",
  6: "Very Strong",
} as const;
export type Level = keyof typeof levels;

// These are AegisKey's display bands for estimated guesses, not entropy.
export function levelFor(guesses: number): Level | null {
  if (!Number.isFinite(guesses) || guesses < 1) return null;
  if (guesses < 1e3) return 1;
  if (guesses < 1e6) return 2;
  if (guesses < 1e8) return 3;
  if (guesses < 1e10) return 4;
  if (guesses < 1e14) return 5;
  return 6;
}

export type Category =
  | "Lowercase"
  | "Uppercase"
  | "Other letters"
  | "Digits"
  | "Spaces"
  | "Symbols"
  | "Other";
export type Signal =
  "common" | "word" | "keyboard" | "sequence" | "date" | "repeat" | "block";

export interface Assessment {
  level: Level;
  characters: number;
  categories: Category[];
  signals: Signal[];
}

export type CheckRequest = { id: number; input: string };
export type CheckResponse = { id: number; result: Assessment | null };

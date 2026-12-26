import { customMax } from "../core/engine/character";
import { edition } from "../core/wordlist/edition";
import { maxWords } from "../core/engine/phraseRules";
export const formats = [
  {
    id: "character",
    name: "Character password",
    title: "Everyday accounts",
    description:
      "Mix letters, numbers and symbols for accounts you keep in a password manager.",
    details:
      "Choose which groups are eligible. To guarantee one character from each group, select Include every selected group. Capitalize reserves the first position for an uppercase letter. Turn it off to mix uppercase and lowercase throughout.",
    length: 16,
    max: 74,
    pool: 62,
    unit: "characters",
  },
  {
    id: "passphrase",
    name: "Passphrase",
    title: "When you need to remember",
    description:
      "Combine randomly selected words into a longer password that's easier to type.",
    details:
      "Each word is selected locally. You can prevent repeated words, change the separator and add random digits or symbols. A fixed separator and capitalization add no randomness.",
    length: 5,
    max: maxWords,
    pool: edition.count,
    unit: "words",
  },
  {
    id: "pin",
    name: "Numeric PIN",
    title: "Number-only fields",
    description:
      "Use digits for a device or service that requires a numeric code.",
    details:
      "Each position can contain any digit, including zero at the start. A numeric PIN has fewer possible combinations than a password of the same length using letters and digits.",
    length: 6,
    max: 64,
    pool: 10,
    unit: "digits",
  },
  {
    id: "custom",
    name: "Custom password",
    title: "Site-specific rules",
    description:
      "Generate from your own list of characters and apply site-specific rules.",
    details:
      "Your lists are read as literal characters. Duplicate characters are removed after Unicode normalization. Exclusions take priority. The Other category includes symbols and letters without upper or lower case. Check which characters your service accepts.",
    length: 20,
    max: customMax,
    pool: 62,
    unit: "characters",
  },
] as const;
export type Format = (typeof formats)[number];
export function searchBits(length: number, pool: number) {
  if (
    !Number.isSafeInteger(length) ||
    length < 1 ||
    !Number.isSafeInteger(pool) ||
    pool < 2
  )
    return null;
  return length * Math.log2(pool);
}

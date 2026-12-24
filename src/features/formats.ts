export const formats = [
  {
    id: "character",
    name: "Character password",
    title: "Everyday accounts",
    description:
      "Mix letters, numbers and symbols for accounts you keep in a password manager.",
    details:
      "Each position draws independently from the same alphabet. Adding a character multiplies the possible combinations by the size of that alphabet.",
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
      "Select words independently with replacement. A fixed separator makes words easier to read and adds no random choices. Use the size of the actual eligible list when estimating a generated phrase.",
    length: 5,
    max: 20,
    pool: 2048,
    unit: "words",
  },
  {
    id: "pin",
    name: "Numeric PIN",
    title: "Number-only fields",
    description:
      "Use digits for a device or service that requires a numeric code.",
    details:
      "Each position can contain any digit, including zero at the start. A PIN fits number-only fields. Its small alphabet makes length and the service's attempt limits especially important.",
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
      "Model an allowed alphabet when a service limits the characters it accepts.",
    details:
      "Enter the number of distinct eligible characters after all exclusions. This model assumes independent draws and permits repeats. Required groups or fixed positions need a different calculation.",
    length: 20,
    max: 74,
    pool: 32,
    unit: "characters",
  },
] as const;
export type Format = (typeof formats)[number];
export const groups = [
  { label: "Lowercase", size: 26 },
  { label: "Uppercase", size: 26 },
  { label: "Digits", size: 10 },
  { label: "Symbols", size: 12 },
] as const;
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

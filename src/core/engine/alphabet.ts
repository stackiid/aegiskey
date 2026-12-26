// Public alphabet definitions are shared with the settings panel. No generation here.
export const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const standardSymbols = "!$%^&*@~#-_?";
export const groups = [
  {
    id: "lowercase",
    label: "Lowercase",
    characters: "abcdefghijklmnopqrstuvwxyz",
  },
  {
    id: "uppercase",
    label: "Uppercase",
    characters: uppercaseLetters,
  },
  { id: "digits", label: "Digits", characters: "0123456789" },
  { id: "symbols", label: "Symbols", characters: standardSymbols },
] as const;
export type Group = (typeof groups)[number]["id"];
export const similarCharacters = "Il1O0o";

export function filterAlphabet(
  characters: string,
  excludeSimilar: boolean,
  excluded = "",
  allowed?: string,
) {
  const blocked = new Set(excluded + (excludeSimilar ? similarCharacters : ""));
  const permitted = allowed === undefined ? null : new Set(allowed);
  return [...new Set(characters)].filter(
    (c) => !blocked.has(c) && (!permitted || permitted.has(c)),
  );
}

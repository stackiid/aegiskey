import text from "./fallback.txt?raw";
import { WordPool } from "../engine/passphrase";
import { edition } from "./edition";

export const localWords = Object.freeze(text.trimEnd().split(/\r?\n/));
if (localWords.length !== edition.count)
  throw new Error("Local vocabulary is incomplete.");
export const localPool = new WordPool(localWords);

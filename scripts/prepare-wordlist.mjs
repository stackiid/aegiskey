// Rebuild the pinned local vocabulary from the original EFF download.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const path = process.argv[2];
if (!path) throw new Error("Supply the path to eff_large_wordlist.txt.");
const bytes = await readFile(path);
const hash = createHash("sha256").update(bytes).digest("hex");
if (hash !== "addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e")
  throw new Error(
    "Unexpected source digest. Review the new edition before importing.",
  );
const words = bytes
  .toString("utf8")
  .split(/\r?\n/)
  .flatMap((line) => {
    const match = /^[1-6]{5}\t([a-z]{3,9})$/.exec(line);
    return match ? [match[1]] : [];
  });
if (words.length !== 7772 || new Set(words).size !== words.length)
  throw new Error("Unexpected wordlist contents.");
await writeFile(
  new URL("../src/core/wordlist/fallback.txt", import.meta.url),
  words.join("\n") + "\n",
);

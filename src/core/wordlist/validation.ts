import { maxPoolSize } from "../engine/phraseRules";
import { WordPool } from "../engine/passphrase";
import { localWords } from "./local";

export const minimumEligible = 2048;
export const maxBytes = 2 * 1024 * 1024;

// Parse off the UI thread. Only membership flags in the approved local order
// cross the worker boundary, never strings selected by the provider.
export function parseBatch(bytes: ArrayBuffer) {
  if (!bytes.byteLength || bytes.byteLength > maxBytes)
    throw new RangeError("Invalid response size.");
  const content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const data: unknown = JSON.parse(content);
  if (!Array.isArray(data) || !data.length || data.length > maxPoolSize)
    throw new RangeError("Invalid batch size.");
  const approved = new Map(localWords.map((word, index) => [word, index]));
  const mask = new Uint8Array(localWords.length);
  for (const item of data) {
    if (typeof item !== "string") throw new TypeError("Invalid word batch.");
    if (!/^[A-Za-z]{3,9}$/.test(item)) continue;
    const index = approved.get(item.toLowerCase());
    if (index !== undefined) mask[index] = 1;
  }
  return mask;
}
export function poolFromMask(mask: unknown) {
  if (
    !(mask instanceof Uint8Array) ||
    mask.length !== localWords.length ||
    mask.some((bit) => bit > 1)
  )
    throw new TypeError("Invalid vocabulary selection.");
  const words = localWords.filter((_, i) => mask[i] === 1);
  if (words.length < minimumEligible)
    throw new RangeError("Too few eligible words.");
  return new WordPool(words);
}

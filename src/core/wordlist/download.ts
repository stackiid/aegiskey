import { maxBytes } from "./validation";
export { maxBytes };
export const wordEndpoint =
  "https://random-word-api.herokuapp.com/word?number=100000";

export async function download(signal: AbortSignal) {
  const response = await fetch(wordEndpoint, {
    method: "GET",
    mode: "cors",
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    redirect: "error",
    signal,
  });
  const declared = response.headers.get("content-length");
  const contentType = response.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  if (
    response.status !== 200 ||
    contentType !== "application/json" ||
    !response.body ||
    (declared !== null &&
      (!/^\d+$/.test(declared) || Number(declared) > maxBytes))
  ) {
    void response.body?.cancel().catch(() => {});
    throw new Error("Unusable vocabulary response.");
  }

  // Count decompressed bytes even for chunked or misleading responses.
  const reader = response.body.getReader();
  const buffer = new Uint8Array(maxBytes);
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value || length + value.byteLength > maxBytes)
        throw new RangeError("Vocabulary response too large.");
      buffer.set(value, length);
      length += value.byteLength;
    }
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  return buffer.buffer.slice(0, length);
}

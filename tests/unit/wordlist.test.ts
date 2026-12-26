// @vitest-environment node
import { it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { edition } from "../../src/core/wordlist/edition";
import { localWords, localPool } from "../../src/core/wordlist/local";
import {
  parseBatch,
  poolFromMask,
  minimumEligible,
} from "../../src/core/wordlist/validation";
import {
  download,
  loadRemote,
  maxBytes,
  wordEndpoint,
} from "../../src/core/wordlist/client";

afterEach(() => vi.unstubAllGlobals());
const encode = (value: unknown) =>
  new TextEncoder().encode(JSON.stringify(value)).buffer;
const words = localWords.slice(0, minimumEligible);
const signal = new AbortController().signal;
it("pins the local source, effective count and bounds used by the planner", () => {
  const bytes = readFileSync("src/core/wordlist/fallback.txt");
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(edition.sha256);
  expect(localPool.size).toBe(edition.count);
  const lengths = localWords.map((w) => w.length);
  expect([Math.min(...lengths), Math.max(...lengths)]).toEqual([
    edition.minLength,
    edition.maxLength,
  ]);
});
it("rejects invalid JSON, invalid UTF-8, non-arrays, empty, mixed-type and oversized responses", () => {
  for (const bytes of [
    new Uint8Array([0xff]).buffer,
    new TextEncoder().encode("[").buffer,
    encode({}),
    encode([]),
    encode([...words, {}]),
    encode([...words, 1]),
    encode(Array(100001).fill("abc")),
    new ArrayBuffer(maxBytes + 1),
  ]) {
    expect(() => parseBatch(bytes)).toThrow();
  }
});
it("ignores unapproved words and punctuation, folds ASCII case, deduplicates and discards response order", () => {
  const extra = localWords[minimumEligible]!;
  const batch = [
    ...words,
    ...words.map((word) => word.toUpperCase()),
    "",
    " x",
    "<b>abc",
    "hi-there",
    "zzzzzzzz",
    "a b",
    "ábç",
    extra + " ",
    extra + "\n",
  ];
  const mask = parseBatch(encode(batch));
  expect(mask).toEqual(parseBatch(encode(batch.reverse())));
  expect(poolFromMask(mask).size).toBe(minimumEligible);
  expect(
    poolFromMask(parseBatch(encode([...batch, extra.toUpperCase()]))).size,
  ).toBe(minimumEligible + 1);
});
it("accepts a 100,000-entry batch, counting only distinct allowed words", () => {
  const entries = Array.from(
    { length: 100000 },
    (_, i) => localWords[i % localWords.length],
  );
  expect(poolFromMask(parseBatch(encode(entries))).size).toBe(7772);
});
it("rejects insufficient unique words and malformed worker results", () => {
  const mask = parseBatch(encode([...words.slice(1), ...words.slice(1)]));
  for (const value of [
    mask,
    [],
    undefined,
    new Uint8Array(2),
    new Uint8Array(7772).fill(2),
  ])
    expect(() => poolFromMask(value)).toThrow();
});

it("requests only the fixed URL without settings, referrer, credentials, redirect or cache", async () => {
  const bytes = encode(words);
  const fetcher = vi.fn(
    async () =>
      new Response(bytes, {
        headers: { "Content-Type": "application/json; charset=UTF-8" },
      }),
  );
  vi.stubGlobal("fetch", fetcher);
  expect(new Uint8Array(await download(signal))).toEqual(new Uint8Array(bytes));
  expect(wordEndpoint).toBe(
    "https://random-word-api.herokuapp.com/word?number=100000",
  );
  expect(fetcher).toHaveBeenCalledExactlyOnceWith(wordEndpoint, {
    signal,
    method: "GET",
    mode: "cors",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    credentials: "omit",
  });
});
it("fails closed for wrong status, MIME, missing body, declared and streamed size violations", async () => {
  const mime = { "Content-Type": "application/json" };
  for (const response of [
    new Response("[]", { status: 500, headers: mime }),
    new Response("[]", { status: 206, headers: mime }),
    new Response("[]"),
    new Response(null, { headers: mime }),
    new Response("[]", {
      headers: { ...mime, "Content-Length": String(maxBytes + 1) },
    }),
    new Response("[]", { headers: { ...mime, "Content-Length": "invalid" } }),
    new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(maxBytes));
          controller.enqueue(new Uint8Array(1));
          controller.close();
        },
      }),
      { headers: { ...mime, "Content-Length": "2" } },
    ),
  ]) {
    vi.stubGlobal("fetch", async () => response);
    await expect(download(signal)).rejects.toThrow();
  }
});

it("skips the request if the browser has no worker support", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  vi.stubGlobal("Worker", undefined);
  await expect(loadRemote(signal)).rejects.toThrow(/background/i);
  expect(fetcher).not.toHaveBeenCalled();
});

it.each(["abort", "error", "message", "success"])(
  "releases the worker after %s",
  async (outcome) => {
    const stop = vi.fn();
    const controller = new AbortController();
    vi.stubGlobal(
      "fetch",
      async () =>
        new Response(encode(words), {
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal(
      "Worker",
      class {
        terminate = stop;
        onmessage?: (event: { data: Uint8Array }) => void;
        onerror?: (event: { preventDefault: () => void }) => void;
        onmessageerror?: () => void;
        postMessage(command: string) {
          expect(command).toBe("refresh");
          if (outcome === "abort") controller.abort();
          if (outcome === "error") this.onerror?.({ preventDefault: vi.fn() });
          if (outcome === "message") this.onmessageerror?.();
          if (outcome === "success")
            this.onmessage?.({ data: parseBatch(encode(words)) });
        }
      },
    );
    const result = loadRemote(controller.signal);
    if (outcome === "success")
      expect((await result).size).toBe(minimumEligible);
    else await expect(result).rejects.toThrow("Vocabulary processing stopped.");
    expect(stop).toHaveBeenCalledTimes(1);
  },
);

// @vitest-environment node
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { WordlistService } from "../../src/core/wordlist/service";
import { loadRemote } from "../../src/core/wordlist/client";
import { WordPool } from "../../src/core/engine/passphrase";
import { localWords } from "../../src/core/wordlist/local";
vi.mock("../../src/core/wordlist/client", () => ({ loadRemote: vi.fn() }));
function pendingPool() {
  let resolve!: (pool: WordPool) => void;
  const promise = new Promise<WordPool>((complete) => {
    resolve = complete;
  });
  return { promise, resolve };
}
const fetchPool = vi.mocked(loadRemote);
const pool = new WordPool(localWords.slice(0, 3000));
beforeEach(() => {
  vi.stubGlobal("isSecureContext", true);
  fetchPool.mockReset().mockResolvedValue(pool);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("does no work until requested, discards the seventh pool and refreshes before the eighth result", async () => {
  const service = new WordlistService();
  expect(fetchPool).not.toHaveBeenCalled();
  for (let i = 1; i <= 7; i++) {
    const result = await service.generate(4);
    expect(result.source).toBe("remote");
    expect(result.poolSize).toBe(3000);
    expect(result.entropyBits).toBeCloseTo(4 * Math.log2(3000));
    expect(service.status.remaining).toBe(7 - i);
  }
  expect(service.status.state).toBe("due");
  expect(fetchPool).toHaveBeenCalledTimes(1);
  fetchPool.mockResolvedValueOnce(new WordPool(localWords.slice(0, 3050)));
  expect((await service.generate(3)).poolSize).toBe(3050);
  expect(fetchPool).toHaveBeenCalledTimes(2);
  expect(service.status.remaining).toBe(6);
});
it("shares one request across simultaneous calls and never spends the same use twice", async () => {
  const service = new WordlistService();
  const calls = Array.from({ length: 16 }, () => service.generate(2));
  expect(service.status.state).toBe("loading");
  expect(fetchPool).toHaveBeenCalledTimes(1);
  const done = await Promise.all(calls);
  expect(done.every((r) => r.source === "remote")).toBe(true);
  expect(fetchPool).toHaveBeenCalledTimes(3);
  expect(service.status.remaining).toBe(5);
});
it("supports a shorter batch policy and validates configuration", async () => {
  for (const uses of [0, 1.25, 8, NaN])
    expect(() => new WordlistService({ uses })).toThrow();
  for (const timeoutMs of [0, -1, Infinity, 60001])
    expect(() => new WordlistService({ timeoutMs })).toThrow();
  const service = new WordlistService({ uses: 2 });
  await Promise.all([
    service.generate(1),
    service.generate(1),
    service.generate(1),
  ]);
  expect(fetchPool).toHaveBeenCalledTimes(2);
  expect(service.status.remaining).toBe(1);
});
it("validates before fetching and spends no use on rejected input or randomness failure", async () => {
  const service = new WordlistService();
  await expect(service.generate(0)).rejects.toThrow();
  await expect(
    service.generate(1, { symbol: true, placement: "between" }),
  ).rejects.toThrow();
  vi.stubGlobal("isSecureContext", false);
  await expect(service.generate(2)).rejects.toThrow();
  expect(fetchPool).not.toHaveBeenCalled();
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("crypto", {
    getRandomValues: () => {
      throw new Error("provider detail");
    },
  });
  await expect(service.generate(2)).rejects.toThrow(
    "Secure randomness is unavailable.",
  );
  expect(service.status.remaining).toBe(7);
  vi.unstubAllGlobals();
  vi.stubGlobal("isSecureContext", true);
  await service.generate(2);
  expect(service.status.remaining).toBe(6);
  expect(fetchPool).toHaveBeenCalledTimes(1);
});
it("can cancel one waiter, snapshots settings and keeps the shared request alive", async () => {
  const service = new WordlistService();
  const deferred = pendingPool();
  fetchPool.mockReturnValueOnce(deferred.promise);
  const control = new AbortController();
  const canceled = service.generate(2, {}, control.signal);
  const options = { separator: "." };
  const survivor = service.generate(3, options);
  options.separator = "!";
  control.abort("private reason");
  await expect(canceled).rejects.toMatchObject({
    name: "AbortError",
    message: "Passphrase request canceled.",
  });
  expect(fetchPool.mock.calls[0]?.[0].aborted).toBe(false);
  deferred.resolve(pool);
  expect((await survivor).value.split(".").length).toBe(3);
  expect(service.status.remaining).toBe(6);
});
it("drops a canceled request with no waiters and ignores its late completion", async () => {
  const service = new WordlistService();
  const controller = new AbortController();
  const late = pendingPool();
  fetchPool.mockReturnValueOnce(late.promise);
  const request = service.generate(2, {}, controller.signal);
  controller.abort();
  await expect(request).rejects.toMatchObject({ name: "AbortError" });
  await expect(
    service.generate(2, {}, controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(fetchPool.mock.calls[0]?.[0].aborted).toBe(true);
  expect(service.status.state).toBe("due");
  await service.generate(2);
  late.resolve(new WordPool(localWords.slice(0, 2048)));
  expect((await service.generate(2)).poolSize).toBe(3000);
  expect(fetchPool).toHaveBeenCalledTimes(2);
  expect(service.status.remaining).toBe(5);
});
it("times out a hung source even if the transport ignores the abort signal", async () => {
  vi.useFakeTimers();
  const service = new WordlistService({ timeoutMs: 250 });
  fetchPool.mockReturnValueOnce(new Promise(() => {}));
  const request = service.generate(2);
  await vi.advanceTimersByTimeAsync(250);
  expect((await request).source).toBe("local");
  expect(fetchPool.mock.calls[0]?.[0].aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
it("falls back after seven successes, backs off on repeated failures, and recovers only on demand", async () => {
  vi.useFakeTimers();
  const service = new WordlistService();
  await Promise.all(Array.from({ length: 7 }, () => service.generate(2)));
  for (const ms of [30000, 60000, 120000, 240000, 300000, 300000]) {
    fetchPool.mockRejectedValueOnce(new Error("private upstream details"));
    const count = fetchPool.mock.calls.length;
    const results = await Promise.all(
      Array.from({ length: 9 }, () => service.generate(3)),
    );
    expect(
      results.every((r) => r.source === "local" && r.poolSize === 7772),
    ).toBe(true);
    expect(service.status.state).toBe("fallback");
    await vi.advanceTimersByTimeAsync(ms - 1);
    expect((await service.generate(1)).source).toBe("local");
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchPool.mock.calls.length).toBe(count + 1);
  }
  expect((await service.generate(1)).source).toBe("remote");
  expect(service.status.state).toBe("ready");
  expect(service.status.remaining).toBe(6);
});

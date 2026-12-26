import { secureSource } from "../crypto/random";
import { generatePassphrase, type WordPool } from "../engine/passphrase";
import { planPhrase, type PhraseOptions } from "../engine/phraseRules";
import { localPool } from "./local";
import { loadRemote } from "./client";

interface Refresh {
  controller: AbortController;
  ready: Promise<void>;
  waiters: number;
}
interface Policy {
  uses?: number;
  timeoutMs?: number;
}

function canceled() {
  return new DOMException("Passphrase request canceled.", "AbortError");
}

export class WordlistService {
  readonly #uses: number;
  readonly #timeoutMs: number;
  #refresh: Refresh | undefined;
  #batch: { pool: WordPool; remaining: number } | undefined;
  #retryAt = 0;
  #delay = 30_000;

  constructor({ uses = 7, timeoutMs = 10_000 }: Policy = {}) {
    if (!Number.isInteger(uses) || uses < 1 || uses > 7)
      throw new RangeError("Invalid batch limit.");
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60_000)
      throw new RangeError("Invalid timeout.");
    this.#uses = uses;
    this.#timeoutMs = timeoutMs;
  }

  get status() {
    const retryAfterMs = Math.max(0, this.#retryAt - Date.now());
    const state = this.#batch
      ? "ready"
      : this.#refresh
        ? "loading"
        : retryAfterMs
          ? "fallback"
          : "due";
    return { state, remaining: this.#batch?.remaining ?? 0, retryAfterMs };
  }

  async #load(job: Refresh) {
    const { controller } = job;
    const timer = setTimeout(() => controller.abort(), this.#timeoutMs);
    try {
      const canceledLoad = new Promise<undefined>((resolve) => {
        controller.signal.addEventListener("abort", () => resolve(undefined), {
          once: true,
        });
      });
      const pool = await Promise.race([
        loadRemote(controller.signal),
        canceledLoad,
      ]);
      if (!pool || controller.signal.aborted)
        throw new Error("No usable vocabulary.");
      if (this.#refresh === job) {
        this.#batch = { pool, remaining: this.#uses };
        this.#retryAt = 0;
        this.#delay = 30_000;
      }
    } catch {
      // A caller canceling the last wait drops the job without penalizing
      // the next caller. Network failures and timeouts enter backoff.
      if (this.#refresh === job) {
        this.#retryAt = Date.now() + this.#delay;
        this.#delay = Math.min(300_000, this.#delay * 2);
      }
    } finally {
      clearTimeout(timer);
      if (this.#refresh === job) this.#refresh = undefined;
    }
  }

  #wait(signal?: AbortSignal) {
    if (!this.#refresh) {
      const job: Refresh = {
        controller: new AbortController(),
        ready: Promise.resolve(),
        waiters: 0,
      };
      this.#refresh = job;
      job.ready = this.#load(job);
    }
    const job = this.#refresh;
    job.waiters++;
    return new Promise<void>((resolve, reject) => {
      const leave = () => {
        if (--job.waiters === 0 && this.#refresh === job) {
          this.#refresh = undefined;
          job.controller.abort();
        }
        reject(canceled());
      };
      signal?.addEventListener("abort", leave, { once: true });
      void job.ready.then(() => {
        signal?.removeEventListener("abort", leave);
        resolve();
      });
    });
  }

  async generate(
    wordCount: number,
    options: PhraseOptions = {},
    signal?: AbortSignal,
  ) {
    const plan = planPhrase(wordCount, options);
    if (signal?.aborted) throw canceled();
    secureSource();
    // Every waiter rechecks availability after waking. The draw, debit and
    // retirement of a batch run synchronously, with no intervening await.
    while (!this.#batch && Date.now() >= this.#retryAt) {
      await this.#wait(signal);
      if (signal?.aborted) throw canceled();
    }
    const batch = this.#batch;
    const result = generatePassphrase(
      batch?.pool ?? localPool,
      wordCount,
      plan,
    );
    if (batch && --batch.remaining === 0) this.#batch = undefined;
    return {
      ...result,
      source: batch ? ("remote" as const) : ("local" as const),
    };
  }
}

// No fetch or timer is started by importing this module.
export const passphrases = new WordlistService();

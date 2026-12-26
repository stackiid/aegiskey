import {
  maxUnits,
  type Assessment,
  type CheckRequest,
  type CheckResponse,
} from "../core/strength/model";

export type Reading =
  "empty" | "checking" | "long" | "unavailable" | Assessment;

// This controller belongs to a single mounted checker. Keep only request ids,
// timers and the worker here. Read the field only when the worker is ready.
export function createChecker(
  field: () => HTMLInputElement | null,
  display: (reading: Reading) => void,
) {
  let revision = 0;
  let worker: Worker | undefined;
  let startup: Promise<void> | undefined;
  let debounce: number | undefined;
  let deadline: number | undefined;

  function invalidate() {
    revision++;
    window.clearTimeout(debounce);
    window.clearTimeout(deadline);
    deadline = undefined;
  }

  function stop() {
    invalidate();
    startup = undefined;
    worker?.terminate();
    worker = undefined;
  }

  function fail() {
    stop();
    display("unavailable");
  }

  function start() {
    if (startup) return startup;
    const pending = import("../core/strength/strength.worker.ts?worker&inline")
      .then(({ default: Estimator }) => {
        if (startup !== pending) return;
        const active = new Estimator();
        worker = active;
        active.onerror = (event) => {
          event.preventDefault();
          if (active === worker) fail();
        };
        active.onmessageerror = () => {
          if (active === worker) fail();
        };
        active.onmessage = ({ data }: MessageEvent<CheckResponse>) => {
          if (active !== worker || data.id !== revision) return;
          window.clearTimeout(deadline);
          deadline = undefined;
          if (!data.result) fail();
          else display(data.result);
        };
      })
      .catch(() => {
        if (startup === pending) fail();
      });
    startup = pending;
    return pending;
  }

  async function check(id: number) {
    if (id !== revision) return;
    deadline = window.setTimeout(fail, 8000);
    await start();
    if (id !== revision || !worker) return;
    const input = field()?.value;
    if (!input || input.length > maxUnits) {
      change();
      return;
    }
    try {
      worker.postMessage({ id, input } satisfies CheckRequest);
    } catch {
      fail();
    }
  }

  function change(composing = false) {
    // Do not queue multiple entries behind an unfinished analysis.
    if (deadline !== undefined) stop();
    else invalidate();
    const length = field()?.value.length ?? 0;
    if (!length || length > maxUnits) {
      stop();
      display(length ? "long" : "empty");
      return;
    }
    display("checking");
    if (!composing) {
      const id = revision;
      debounce = window.setTimeout(() => void check(id), 200);
    }
  }

  // Fetch the same static module on opening the page, independently of input.
  void start();
  return { change, stop };
}

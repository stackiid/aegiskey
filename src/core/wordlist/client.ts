import { poolFromMask } from "./validation";
export { download, maxBytes, wordEndpoint } from "./download";
export async function loadRemote(signal: AbortSignal) {
  if (typeof Worker === "undefined")
    throw new Error("Background processing unavailable.");
  signal.throwIfAborted();
  const worker = new Worker(new URL("./validate.worker.ts", import.meta.url), {
    type: "module",
  });
  let abort: () => void = () => {};
  try {
    const mask = await new Promise<unknown>((resolve, reject) => {
      abort = () => reject(new Error("Vocabulary processing stopped."));
      signal.addEventListener("abort", abort, { once: true });
      worker.onmessage = (event: MessageEvent<unknown>) => resolve(event.data);
      worker.onmessageerror = abort;
      worker.onerror = (event) => {
        event.preventDefault();
        abort();
      };
      worker.postMessage("refresh");
    });
    return poolFromMask(mask);
  } finally {
    signal.removeEventListener("abort", abort);
    worker.terminate();
  }
}

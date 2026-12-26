import { download } from "./download";
import { parseBatch } from "./validation";

// Receives a constant instruction only. Terminating the worker cancels the job.
self.onmessage = async (event: MessageEvent<unknown>) => {
  if (event.data !== "refresh") return;
  try {
    const bytes = await download(new AbortController().signal);
    self.postMessage(parseBatch(bytes));
  } catch {
    self.postMessage(null);
  }
};

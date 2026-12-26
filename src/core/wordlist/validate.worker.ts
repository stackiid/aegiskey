import { parseBatch } from "./validation";

self.onmessage = (event: MessageEvent<ArrayBuffer>) => {
  try {
    self.postMessage(parseBatch(event.data));
  } catch {
    // Never forward parser diagnostics, which may contain provider input.
    self.postMessage(null);
  }
};

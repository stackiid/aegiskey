import { analyze } from "./analyze";
import type { CheckRequest, CheckResponse } from "./model";

self.onmessage = ({ data }: MessageEvent<CheckRequest>) => {
  const response: CheckResponse = { id: data.id, result: analyze(data.input) };
  self.postMessage(response);
};

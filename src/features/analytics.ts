import { folder, known } from "../app/pages";
import { base } from "../app/links";
const site = document.querySelector<HTMLMetaElement>(
  'meta[name="metrics-origin"]',
)?.content;
export const analyticsAvailable =
  !!site && site === base?.href && location.protocol === "https:";
export function optedOut() {
  return (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl === true
  );
}
// Send only an allowlisted public page name. Never read query, fragment, DOM, or user state.
export function reportVisit(path: string, allowed: boolean) {
  if (!allowed || !analyticsAvailable || !base || optedOut() || !known(path))
    return;
  const job = new AbortController();
  const body = JSON.stringify({
    name: "pageview",
    domain: base.hostname,
    url: new URL(folder(path), base).href,
  });
  void fetch("https://plausible.io/api/event", {
    method: "POST",
    body,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    redirect: "error",
    signal: job.signal,
    headers: { "Content-Type": "text/plain" },
  }).catch(() => {
    /* Optional and best effort. */
  });
  return () => job.abort();
}

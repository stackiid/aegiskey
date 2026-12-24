import { useSyncExternalStore } from "react";
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
export function usePath() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1) || "/",
  );
}
export const pages = {
  "/": "Overview",
  "/formats": "Format guide",
  "/generator/character": "Character password",
  "/generator/passphrase": "Passphrase",
  "/generator/pin": "Numeric PIN",
  "/generator/custom": "Custom password",
  "/strength-checker": "Strength checker",
  "/about": "About",
  "/security": "Security",
  "/privacy-policy": "Privacy policy",
  "/terms": "Terms",
  "/contact": "Contact",
} as const;
export function titleFor(path: string) {
  return Object.hasOwn(pages, path)
    ? pages[path as keyof typeof pages]
    : "Page not found";
}

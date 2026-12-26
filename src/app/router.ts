import { useLayoutEffect, useState } from "react";

const currentPath = () => window.location.hash.slice(1) || "/";

export function useRoute() {
  const [route, setRoute] = useState(() => ({ path: currentPath(), visit: 0 }));
  useLayoutEffect(() => {
    function navigate() {
      // On a fast round trip both deferred hashchange events can see the
      // original fragment. Capture each visit at popstate, and use its number
      // as the private view's key even if React batches both changes.
      const path = currentPath();
      setRoute((previous) =>
        previous.path === path ? previous : { path, visit: previous.visit + 1 },
      );
    }
    window.addEventListener("popstate", navigate);
    window.addEventListener("hashchange", navigate);
    return () => {
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  return route;
}
export const pages = {
  "/": "Overview",
  "/formats": "Generators",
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

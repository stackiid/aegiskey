import { useLayoutEffect, useState } from "react";
import { base, routeAt } from "./links";
import { known } from "./pages";
export { pages, titleFor } from "./pages";
const currentPath = () => routeAt(new URL(location.href));
export function useRoute() {
  const [route, setRoute] = useState(() => ({ path: currentPath(), visit: 0 }));
  useLayoutEffect(() => {
    function navigate() {
      const path = currentPath();
      setRoute((previous) =>
        previous.path === path ? previous : { path, visit: previous.visit + 1 },
      );
    }
    function follow(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.search) return;
      if (
        base
          ? !url.pathname.startsWith(base.pathname)
          : !link.getAttribute("href")?.startsWith("#/")
      )
        return;
      const path = routeAt(url);
      if (!known(path)) return;
      if (path === currentPath()) {
        event.preventDefault();
        document.getElementById("main")?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      } else if (base) {
        event.preventDefault();
        history.pushState(null, "", url);
        navigate();
      }
    }
    document.addEventListener("click", follow);
    window.addEventListener("popstate", navigate);
    window.addEventListener("hashchange", navigate);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  return route;
}

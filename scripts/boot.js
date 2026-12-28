// Runs before styles and app code. Keep loopback and portable HTML usable.
(() => {
  const root = document.documentElement;
  if (
    !document.currentScript?.hasAttribute("data-dev") &&
    location.protocol === "http:" &&
    !/^(localhost|127(?:\.\d+){3}|\[::1\])$/.test(location.hostname)
  ) {
    const secure = new URL(location.href);
    secure.protocol = "https:";
    root.hidden = true;
    location.replace(secure.href);
    return;
  }
  let theme;
  try {
    const allowed = localStorage.getItem("aegiskey:notice-ack:v1");
    if (allowed === "theme" || allowed === "theme-plausible-v1")
      theme = localStorage.getItem("aegiskey:theme:v1");
  } catch {
    /* Blocked storage follows the system setting. */
  }
  if (theme !== "light" && theme !== "dark")
    theme = matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  root.style.backgroundColor = theme === "dark" ? "#101d19" : "#fafbf7";

  if (root.hasAttribute("data-static-error")) return;
  root.dataset.loading = "start";
  // Keep the loader independent from both the module and the site stylesheet.
  // Retry is offered for a slow request without forcing a deadline on it.
  const slow = setTimeout(() => {
    if (root.dataset.loading === "start") root.dataset.slow = "";
  }, 12000);
  function failed(event) {
    if (
      event.target?.id === "app-entry" ||
      event.target?.id === "app-css" ||
      event instanceof ErrorEvent
    ) {
      root.dataset.loading = "error";
      clearTimeout(slow);
    }
  }
  function activated(event) {
    if (event.target?.id === "app-css") event.target.media = "all";
  }
  document.addEventListener("load", activated, true);
  window.addEventListener("error", failed, true);
  document.addEventListener("click", (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest("#site-loader .retry-load")
    )
      location.reload();
  });
  document.addEventListener(
    "aegis-ready",
    () => {
      clearTimeout(slow);
      document.removeEventListener("load", activated, true);
      window.removeEventListener("error", failed, true);
    },
    { once: true },
  );
})();

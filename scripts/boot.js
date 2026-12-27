// Runs before styles and app code. Keep loopback and portable HTML usable.
(() => {
  const root = document.documentElement;
  if (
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
})();

export type Theme = "light" | "dark";
export type Choice = { remember: boolean; analytics: boolean };
const themeKey = "aegiskey:theme:v1";
const noticeKey = "aegiskey:notice-ack:v1";
function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* A blocked preference can still apply to this tab. */
  }
}
export function savedChoice(): Choice | null {
  switch (read(noticeKey)) {
    case "essential":
      return { remember: false, analytics: false };
    case "theme":
      return { remember: true, analytics: false };
    case "plausible-v1":
      return { remember: false, analytics: true };
    case "theme-plausible-v1":
      return { remember: true, analytics: true };
    default:
      return null;
  }
}
export function savedTheme(): Theme | null {
  if (!savedChoice()?.remember) return null;
  const value = read(themeKey);
  return value === "light" || value === "dark" ? value : null;
}
export function saveTheme(value: Theme) {
  if (savedChoice()?.remember) write(themeKey, value);
}
export function acknowledge(choice: Choice, theme: Theme) {
  write(
    noticeKey,
    choice.analytics
      ? choice.remember
        ? "theme-plausible-v1"
        : "plausible-v1"
      : choice.remember
        ? "theme"
        : "essential",
  );
  write(themeKey, choice.remember ? theme : null);
}
export function onChoiceChange(update: (value: Choice | null) => void) {
  const listener = (e: StorageEvent) => {
    if (e.key === noticeKey || !e.key) update(savedChoice());
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

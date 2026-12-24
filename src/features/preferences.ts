export type Theme = "light" | "dark";
const themeKey = "aegiskey:theme:v1";
const noticeKey = "aegiskey:notice-ack:v1";
function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* The active tab retains the choice. */
  }
}
export function savedTheme(): Theme | null {
  const value = read(themeKey);
  return value === "light" || value === "dark" ? value : null;
}
export function saveTheme(value: Theme) {
  write(themeKey, value);
}
export function acknowledged() {
  return read(noticeKey) === "yes";
}
export function acknowledge() {
  write(noticeKey, "yes");
}

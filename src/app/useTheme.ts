import { useEffect, useLayoutEffect, useState } from "react";
import { savedTheme, saveTheme, type Theme } from "../features/preferences";
const query = "(prefers-color-scheme: dark)";
function systemTheme(): Theme {
  return window.matchMedia(query).matches ? "dark" : "light";
}
export function initialTheme() {
  return savedTheme() ?? systemTheme();
}
export function useTheme() {
  const [choice, setChoice] = useState(savedTheme);
  const [system, setSystem] = useState(systemTheme);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setSystem(systemTheme());
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  const theme = choice ?? system;
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return {
    theme,
    toggle: () => {
      const next = theme === "light" ? "dark" : "light";
      saveTheme(next);
      setChoice(next);
    },
  };
}

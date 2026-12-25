import { useEffect, useLayoutEffect, useState } from "react";
import { savedTheme, saveTheme } from "../features/preferences";
const query = "(prefers-color-scheme: dark)";
export function useTheme() {
  const [choice, setChoice] = useState(savedTheme);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia(query).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  const theme = choice ?? (systemDark ? "dark" : "light");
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

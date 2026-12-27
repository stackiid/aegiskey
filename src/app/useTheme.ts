import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { savedTheme, saveTheme, type Theme } from "../features/preferences";
const query = "(prefers-color-scheme: dark)";
export function initialTheme(): Theme {
  return savedTheme() ?? (window.matchMedia(query).matches ? "dark" : "light");
}
export function useTheme() {
  const [theme, setTheme] = useState(initialTheme);
  const manual = useRef(savedTheme() !== null);
  const intent = useRef(theme);
  const current = useRef<ViewTransition | null>(null);
  const sequence = useRef(0);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    root.style.backgroundColor = theme === "dark" ? "#101d19" : "#fafbf7";
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (meta) meta.content = theme === "dark" ? "#101d19" : "#fafbf7";
  }, [theme]);
  const change = useCallback((next: Theme) => {
    if (intent.current === next) return;
    intent.current = next;
    const id = ++sequence.current;
    current.current?.skipTransition();
    const apply = () => {
      if (sequence.current === id) flushSync(() => setTheme(next));
    };
    if (
      document.hidden ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia("(forced-colors: active)").matches
    ) {
      setTheme(next);
      return;
    }
    // Reveal complete theme surfaces, keeping foreground and background paired.
    if (typeof document.startViewTransition === "function") {
      const motion = document.startViewTransition(apply);
      current.current = motion;
      void motion.ready.catch(() => {
        /* An interaction can skip this transition. */
      });
      void motion.finished.then(() => {
        if (current.current === motion) current.current = null;
      });
      return;
    }
    // Browsers without view transitions interpolate surfaces only on a deliberate change.
    const root = document.documentElement;
    root.classList.add("theme-easing");
    apply();
    window.setTimeout(() => {
      if (sequence.current === id) root.classList.remove("theme-easing");
    }, 520);
  }, []);
  useEffect(() => {
    const media = matchMedia(query);
    const follow = () => {
      if (!manual.current) change(media.matches ? "dark" : "light");
    };
    const interrupted = () => current.current?.skipTransition();
    const events = [
      "pagehide",
      "popstate",
      "hashchange",
      "pointerdown",
      "keydown",
      "wheel",
      "visibilitychange",
    ];
    events.forEach((name) => window.addEventListener(name, interrupted, true));
    media.addEventListener("change", follow);
    return () => {
      events.forEach((name) =>
        window.removeEventListener(name, interrupted, true),
      );
      media.removeEventListener("change", follow);
      interrupted();
    };
  }, [change]);
  return {
    theme,
    toggle: () => {
      const next = intent.current === "light" ? "dark" : "light";
      manual.current = true;
      saveTheme(next);
      change(next);
    },
  };
}

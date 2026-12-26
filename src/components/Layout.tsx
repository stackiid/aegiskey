import { useRef, useState } from "react";
import {
  faBars,
  faXmark,
  faSun,
  faMoon,
  faArrowRight,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
import type { Theme } from "../features/preferences";
import { acknowledge, acknowledged } from "../features/preferences";
const nav = [
  ["/", "Overview"],
  ["/formats", "Format guide"],
  ["/strength-checker", "Strength checker"],
  ["/security", "Security"],
];
export function Brand() {
  return (
    <a className="brand" href="#/" aria-label="AegisKey home">
      <img src="./favicon.svg" width="36" height="36" alt="" />
      <span>
        Aegis<span>Key</span>
      </span>
    </a>
  );
}
export function Header({
  path,
  theme,
  toggle,
}: {
  path: string;
  theme: Theme;
  toggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  return (
    <header
      className="header"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          close();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="shell header-row">
        <Brand />
        <nav
          aria-label="Primary"
          id="primary-links"
          className={open ? "nav open" : "nav"}
        >
          {nav.map(([url, label]) => (
            <a
              key={url}
              href={`#${url}`}
              aria-current={path === url ? "page" : undefined}
              onClick={close}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            <Icon
              className="theme-icon"
              icon={theme === "light" ? faMoon : faSun}
            />
          </button>
          <button
            ref={menuButton}
            className="icon-btn mobile-menu"
            aria-expanded={open}
            aria-controls="primary-links"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            <Icon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="shell footer-inner">
        <div>
          <Brand />
          <p>Secure passwords. Private by design.</p>
        </div>
        <nav aria-label="Footer">
          {[
            ["/about", "About"],
            ["/security", "Security"],
            ["/privacy-policy", "Privacy"],
            ["/terms", "Terms"],
            ["/contact", "Contact"],
          ].map(([url, label]) => (
            <a key={url} href={`#${url}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
export function PrivacyNotice() {
  const [seen, setSeen] = useState(acknowledged);
  if (seen) return null;
  return (
    <aside className="notice-wrap" aria-label="First-visit privacy notice">
      <div className="shell notice">
        <Icon icon={faShieldHalved} />
        <div>
          <strong>Your privacy here</strong>
          <p>
            The planner and checker run in your browser. Only your theme and
            this acknowledgement can be saved. No analytics run.{" "}
            <a href="#/privacy-policy">Privacy details</a>
          </p>
        </div>
        <button
          className="quiet-btn"
          onClick={() => {
            acknowledge();
            setSeen(true);
          }}
        >
          Got it
        </button>
      </div>
    </aside>
  );
}
export function ActionLink({ to, children }: { to: string; children: string }) {
  return (
    <a href={`#${to}`} className="action-link">
      {children}
      <Icon icon={faArrowRight} />
    </a>
  );
}

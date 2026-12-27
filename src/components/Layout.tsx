import { useEffect, useRef, useState } from "react";
import {
  faBars,
  faXmark,
  faSun,
  faMoon,
  faArrowRight,
  faShieldHalved,
  faArrowUp,
  faHeadset,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
import type { Theme } from "../features/preferences";
import { acknowledge, acknowledged } from "../features/preferences";
const year = new Date().getFullYear();
const nav = [
  ["/", "Overview"],
  ["/formats", "Generators"],
  ["/strength-checker", "Strength checker"],
  ["/security", "Security"],
  ["/contact", "Contact"],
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
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function away(event: Event) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    }
    const desktop = window.matchMedia("(min-width: 850px)");
    function resize() {
      setOpen(false);
    }
    desktop.addEventListener("change", resize);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      desktop.removeEventListener("change", resize);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);
  return (
    <header
      className="header"
      ref={header}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest(".brand")) close();
      }}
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
          onKeyDown={(event) => {
            if (
              open &&
              event.key === "Tab" &&
              event.target instanceof Element &&
              ((event.shiftKey &&
                event.target === event.currentTarget.firstElementChild) ||
                (!event.shiftKey &&
                  event.target === event.currentTarget.lastElementChild))
            ) {
              close();
              menuButton.current?.focus();
              event.preventDefault();
            }
          }}
        >
          {nav.map(([url, label]) => (
            <a
              key={url}
              href={`#${url}`}
              aria-current={
                path === url
                  ? "page"
                  : url === "/formats" && path.startsWith("/generator/")
                    ? "location"
                    : undefined
              }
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
            onKeyDown={(event) => {
              if (open && event.key === "Tab" && !event.shiftKey) {
                event.preventDefault();
                header.current
                  ?.querySelector<HTMLAnchorElement>(".nav a")
                  ?.focus();
              }
            }}
          >
            <Icon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}
const footerSections = [
  [
    "Generators",
    [
      ["/generator/character", "Character passwords"],
      ["/generator/passphrase", "Passphrases"],
      ["/generator/pin", "Numeric PINs"],
      ["/generator/custom", "Custom passwords"],
    ],
  ],
  [
    "Resources",
    [
      ["/formats", "Compare generators"],
      ["/strength-checker", "Check password strength"],
      ["/security", "Security guide"],
      ["/about", "About AegisKey"],
    ],
  ],
  [
    "Help & legal",
    [
      ["/contact", "Contact support"],
      ["/privacy-policy", "Privacy policy"],
      ["/terms", "Terms of use"],
    ],
  ],
] as const;
export function Footer() {
  const toTop = () => {
    document
      .querySelector<HTMLAnchorElement>("header .brand")
      ?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>
              Generate passwords and check their strength right in your browser.
            </p>
            <a className="support-link" href="#/contact">
              <Icon icon={faHeadset} />
              Get help
              <Icon icon={faArrowRight} />
            </a>
          </div>
          {footerSections.map(([title, items]) => (
            <nav key={title} aria-label={title + " links"}>
              <h2>{title}</h2>
              {items.map(([href, label]) => (
                <a key={href} href={"#" + href}>
                  {label}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer-rail">
          <span>
            © {year} AegisKey <span className="release-tag">v5.1</span>
          </span>
          <span className="footer-local">
            <Icon icon={faLock} /> Local generation <i /> No tracking
          </span>
          <button type="button" onClick={toTop}>
            Back to top <Icon icon={faArrowUp} />
          </button>
        </div>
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
            The generators and checker run in your browser. This browser can
            remember your theme and this notice. No analytics run.{" "}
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

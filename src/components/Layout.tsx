import { developerPortfolio } from "../app/contactDetails";
import { hrefFor, brandIcon } from "../app/links";
import { useEffect, useRef, useState } from "react";
import {
  faArrowUpRightFromSquare,
  faSun,
  faMoon,
  faArrowRight,
  faArrowUp,
  faHeadset,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
import type { Theme } from "../features/preferences";

const year = new Date().getFullYear();
const nav = [
  ["/", "Overview"],
  ["/formats", "Generators"],
  ["/strength-checker", "Strength checker"],
  ["/security", "Security"],
  ["/contact", "Contact"],
] as const;
export function Brand() {
  return (
    <a className="brand" href={hrefFor("/")} aria-label="AegisKey home">
      <img src={brandIcon} width="36" height="36" alt="" />
      <span>
        Aegis<span>Key</span>
      </span>
    </a>
  );
}
export function Header({
  path,
  visit,
  theme,
  toggle,
}: {
  path: string;
  visit: number;
  theme: Theme;
  toggle: () => void;
}) {
  const [menuVisit, setMenuVisit] = useState<number | null>(null);
  const open = menuVisit === visit;
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(width < 850px)").matches,
  );
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setMenuVisit(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(width < 850px)");
    const resize = () => {
      setMobile(media.matches);
      setMenuVisit(null);
    };
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    if (!open) return;
    function away(event: Event) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setMenuVisit(null);
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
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
          inert={mobile && !open}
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
              href={hrefFor(url)}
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
            onClick={() => setMenuVisit(open ? null : visit)}
            onKeyDown={(event) => {
              if (open && event.key === "Tab" && !event.shiftKey) {
                event.preventDefault();
                header.current
                  ?.querySelector<HTMLAnchorElement>(".nav a")
                  ?.focus();
              }
            }}
          >
            <span className="menu-glyph" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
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
      ["/terms", "Terms and conditions"],
    ],
  ],
] as const;
export function Footer({ manage }: { manage: () => void }) {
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
            <a className="support-link" href={hrefFor("/contact")}>
              <Icon icon={faHeadset} />
              Get help
              <Icon icon={faArrowRight} />
            </a>
          </div>
          {footerSections.map(([title, items]) => (
            <nav key={title} aria-label={title + " links"}>
              <h2>{title}</h2>
              {items.map(([href, label]) => (
                <a key={href} href={hrefFor(href)}>
                  {label}
                </a>
              ))}
              {title === "Resources" && (
                <a
                  href={developerPortfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Developer portfolio <Icon icon={faArrowUpRightFromSquare} />
                </a>
              )}
              {title === "Help & legal" && (
                <button type="button" className="privacy-link" onClick={manage}>
                  Privacy choices
                </button>
              )}
            </nav>
          ))}
        </div>
        <div className="footer-rail">
          <span>© {year} AegisKey</span>
          <span className="footer-local">
            <Icon icon={faLock} /> Local generation <i /> No tracking cookies
          </span>
          <button type="button" onClick={toTop}>
            Back to top <Icon icon={faArrowUp} />
          </button>
        </div>
      </div>
    </footer>
  );
}
export function ActionLink({ to, children }: { to: string; children: string }) {
  return (
    <a href={hrefFor(to)} className="action-link">
      {children}
      <Icon icon={faArrowRight} />
    </a>
  );
}

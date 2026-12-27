import { NotificationProvider } from "../components/Notifications";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useTheme } from "./useTheme";
import { describe } from "./links";
import { useRoute } from "./router";
import { PrivacyNotice } from "../components/PrivacyNotice";
import { Header, Footer } from "../components/Layout";
import { formats } from "../features/formats";
import { Home } from "../pages/Home";
import { Formats } from "../pages/Formats";
import { GeneratorPage } from "../pages/GeneratorPage";
import { About } from "../pages/About";
import { Security } from "../pages/Security";
import { Privacy } from "../pages/Privacy";
import { Terms } from "../pages/Terms";

import { NotFound } from "../pages/NotFound";
const Strength = lazy(() =>
  import("../pages/Strength").then(
    (m) => ({ default: m.Strength }),
    () => ({
      default: function CheckerUnavailable() {
        return (
          <section className="shell page">
            <h1>Checker unavailable</h1>
            <p className="page-intro">
              Reconnect and reload to open the strength checker.
            </p>
            <button className="quiet-btn" onClick={() => location.reload()}>
              Reload
            </button>
          </section>
        );
      },
    }),
  ),
);
const Contact = lazy(() =>
  import("../pages/Contact").then(
    (m) => ({ default: m.Contact }),
    () => ({
      default: function OfflineSupport() {
        return (
          <section className="shell page">
            <h1>Support unavailable</h1>
            <p className="page-intro">
              Reconnect and reload to open the support form. You can still use
              the generators.
            </p>
            <button className="quiet-btn" onClick={() => location.reload()}>
              Reload
            </button>
          </section>
        );
      },
    }),
  ),
);
const staticPages = new Map<string, ReactElement>(
  Object.entries({
    "/": <Home />,
    "/formats": <Formats />,
    "/about": <About />,
    "/security": <Security />,
    "/privacy-policy": <Privacy />,
    "/terms": <Terms />,
    "/contact": (
      <Suspense
        fallback={
          <p className="shell page" role="status">
            Loading support…
          </p>
        }
      >
        <Contact />
      </Suspense>
    ),
    "/strength-checker": (
      <Suspense
        fallback={
          <p className="shell page" role="status">
            Loading checker…
          </p>
        }
      >
        <Strength />
      </Suspense>
    ),
  }),
);
export function App() {
  const [manage, setManage] = useState(false);
  const { path, visit } = useRoute();
  const { theme, toggle } = useTheme();
  const main = useRef<HTMLElement>(null);
  const last = useRef(visit);
  useEffect(() => {
    describe(path);
    if (last.current !== visit) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      last.current = visit;
    }
  }, [path, visit]);
  const format = formats.find((f) => `/generator/${f.id}` === path);
  const page = staticPages.get(path) ?? <NotFound />;
  return (
    <>
      <button className="skip" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <Header key={visit} path={path} theme={theme} toggle={toggle} />
      <PrivacyNotice
        theme={theme}
        path={path}
        manage={manage}
        done={() => setManage(false)}
      />
      <main id="main" ref={main} tabIndex={-1}>
        <NotificationProvider key={visit}>
          {format ? <GeneratorPage format={format} /> : page}
        </NotificationProvider>
      </main>
      <Footer manage={() => setManage(true)} />
    </>
  );
}

import { NotificationProvider } from "../components/Notifications";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
    "/contact": <Contact />,
    "/strength-checker": <Strength />,
  }),
);

// The initial loader is already visible before JS arrives. Later route downloads
// use the same shield only if a chunk is actually outstanding.
function hideLoader() {
  const state = document.documentElement.dataset;
  const overlay = document.getElementById("site-loader");
  const focused = overlay?.contains(document.activeElement);
  // The fading layer must immediately leave the tab order and accessibility tree.
  if (overlay) {
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
  }
  delete state.slow;
  delete state.loading;
  if (focused) document.getElementById("main")?.focus({ preventScroll: true });
}
function PendingPage() {
  useLayoutEffect(() => {
    const state = document.documentElement.dataset;
    if (state.loading === "start") return;
    const show = window.setTimeout(() => {
      const overlay = document.getElementById("site-loader");
      if (overlay) {
        overlay.inert = false;
        overlay.removeAttribute("aria-hidden");
      }
      state.loading = "route";
    }, 160);
    const retry = window.setTimeout(() => {
      state.slow = "";
    }, 12000);
    return () => {
      clearTimeout(show);
      clearTimeout(retry);
      if (state.loading === "route") hideLoader();
    };
  }, []);
  return null;
}
function Ready() {
  useLayoutEffect(() => {
    const state = document.documentElement.dataset;
    if (state.loading === "start") {
      document.dispatchEvent(new Event("aegis-ready"));
      hideLoader();
    }
  }, []);
  return null;
}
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
      <Header visit={visit} path={path} theme={theme} toggle={toggle} />
      <PrivacyNotice
        theme={theme}
        path={path}
        manage={manage}
        done={() => setManage(false)}
      />
      <main id="main" ref={main} tabIndex={-1}>
        <NotificationProvider key={visit}>
          <Suspense fallback={<PendingPage />}>
            {format ? <GeneratorPage format={format} /> : page}
            <Ready />
          </Suspense>
        </NotificationProvider>
      </main>
      <Footer manage={() => setManage(true)} />
    </>
  );
}

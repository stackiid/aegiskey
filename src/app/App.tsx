import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { useTheme } from "./useTheme";
import { usePath, titleFor } from "./router";
import { Header, Footer, PrivacyNotice } from "../components/Layout";
import { formats } from "../features/formats";
import { Home } from "../pages/Home";
import { Formats } from "../pages/Formats";
import { FormatPlanner } from "../pages/FormatPlanner";
import { About } from "../pages/About";
import { Security } from "../pages/Security";
import { Privacy } from "../pages/Privacy";
import { Terms } from "../pages/Terms";
import { Contact } from "../pages/Contact";
import { NotFound } from "../pages/NotFound";
import { Strength } from "../pages/Strength";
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
export function App() {
  const path = usePath();
  const { theme, toggle } = useTheme();
  const main = useRef<HTMLElement>(null);
  const last = useRef(path);
  useEffect(() => {
    document.title = `${titleFor(path)} | AegisKey`;
    if (last.current !== path) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      last.current = path;
    }
  }, [path]);
  const format = formats.find((f) => `/generator/${f.id}` === path);
  const page = staticPages.get(path) ?? <NotFound />;
  return (
    <>
      <button className="skip" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <Header key={path} path={path} theme={theme} toggle={toggle} />
      <PrivacyNotice />
      <main id="main" ref={main} tabIndex={-1}>
        {format ? <FormatPlanner key={format.id} format={format} /> : page}
      </main>
      <Footer />
    </>
  );
}

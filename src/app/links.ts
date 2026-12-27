import { known, folder, descriptions, titleFor } from "./pages";
const mount =
  typeof document === "undefined"
    ? null
    : document.querySelector<HTMLMetaElement>('meta[name="app-root"]')?.content;
export const base = mount ? new URL(mount, location.href) : null;
// Preserve icon, manifest and stylesheet locations across History API navigations.
if (base) {
  for (const asset of document.querySelectorAll<HTMLLinkElement>(
    'head link[rel]:not([rel="canonical"])',
  )) {
    if (asset.getAttribute("href")?.startsWith("."))
      asset.setAttribute("href", asset.href);
  }
}
export function hrefFor(path: string) {
  return base && known(path) ? base.pathname + folder(path) : "#" + path;
}
export function routeAt(url: URL) {
  if (url.hash.startsWith("#/")) return url.hash.slice(1);
  if (!base) return "/";
  if (!url.pathname.startsWith(base.pathname)) return "/404";
  const rest = url.pathname
    .slice(base.pathname.length)
    .replace(/index\.html$/, "")
    .replace(/\/$/, "");
  return "/" + rest;
}
export const brandIcon = base
  ? new URL("favicon.svg", base).href
  : "./favicon.svg";
export function describe(path: string) {
  const description = known(path)
    ? descriptions[path]
    : "This page could not be found. Return to the AegisKey password toolkit.";
  const title = titleFor(path);
  document.title = title;
  function set(key: string, value: string) {
    const meta = document.querySelector<HTMLMetaElement>(
      `meta[name="${key}"],meta[property="${key}"]`,
    );
    if (meta) meta.content = value;
  }
  for (const key of ["description", "og:description", "twitter:description"])
    set(key, description);
  for (const key of ["og:title", "twitter:title"]) set(key, title);
  set("robots", known(path) ? "index,follow" : "noindex,follow");
  if (base) {
    const canonical = new URL(known(path) ? folder(path) : "", base).href;
    const link = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (link) link.href = canonical;
    set("og:url", canonical);
    set("og:image", new URL("social-preview.jpg", base).href);
    set("twitter:image", new URL("social-preview.jpg", base).href);
  }
}

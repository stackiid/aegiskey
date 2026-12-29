// Emit a real, crawlable directory for each public view, including project subpaths.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import {
  pages,
  descriptions,
  titleFor,
  folder,
  canonicalRoot,
  socialCard,
} from "../src/app/pages.ts";
// Include the repository license in both distribution formats.
await writeFile("dist/notices/aegiskey.txt", await readFile("LICENSE"));
// Mirrors may have a different mount point. Search and share links always
// identify the same public address, independent of the deployment.
const deployment = new URL(process.env.SITE_URL?.trim() || canonicalRoot);
if (
  deployment.protocol !== "https:" ||
  deployment.username ||
  deployment.password ||
  deployment.search ||
  deployment.hash ||
  !/^\/[\w./-]*$/.test(deployment.pathname)
)
  throw new Error(
    "SITE_URL must be a public HTTPS site root without credentials, query or fragment.",
  );
if (!deployment.pathname.endsWith("/")) deployment.pathname += "/";
const analytics = process.env.AEGIS_ANALYTICS === "plausible";
const source = await readFile("dist/index.html", "utf8");
const boot = await readFile("scripts/boot.js", "utf8");
const hash = createHash("sha256").update(boot).digest("base64");
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const publicRoutes = Object.keys(pages);
const imageText = escape(socialCard.alt);
const image = new URL(socialCard.file, canonicalRoot).href;
const prelude = `<script id="boot">${boot}</script>`;
for (const path of publicRoutes) {
  const sub = folder(path);
  const prefix = sub ? "../".repeat(sub.split("/").length - 1) : "./";
  const title = escape(titleFor(path));
  const description = escape(descriptions[path]);
  const pageUrl = new URL(sub, canonicalRoot).href;
  const tags = `<!-- site-tags -->
 <meta name="app-root" content="${prefix}">
 <meta name="robots" content="index,follow">
 ${analytics ? `<meta name="metrics-origin" content="${deployment.href}">` : ""}
 <link rel="canonical" href="${pageUrl}">
 <link rel="icon" type="image/png" sizes="16x16" href="${prefix}icons/icon-16.png">
 <link rel="icon" type="image/png" sizes="32x32" href="${prefix}icons/icon-32.png">
 <link rel="apple-touch-icon" sizes="180x180" href="${prefix}icons/icon-180.png">
 <link rel="manifest" href="${prefix}site.webmanifest">
 <meta property="og:site_name" content="AegisKey">
 <meta property="og:locale" content="en_US">
 <meta property="og:url" content="${pageUrl}">
 <meta property="og:image" content="${image}">
 <meta property="og:image:type" content="image/jpeg">
 <meta property="og:image:width" content="${socialCard.width}">
 <meta property="og:image:height" content="${socialCard.height}">
 <meta property="og:image:alt" content="${imageText}">
 <meta name="twitter:card" content="summary_large_image">
 <meta name="twitter:title" content="${title}">
 <meta name="twitter:description" content="${description}">
 <meta name="twitter:image" content="${image}">
 <meta name="twitter:image:alt" content="${imageText}">
 <!-- end-site-tags -->`;
  // Fetch the app sheet at high priority without blocking the inline loader.
  const html = source
    .replace(
      '<link rel="stylesheet"',
      '<link rel="stylesheet" id="app-css" media="print" fetchpriority="high"',
    )
    .replace('<script type="module"', '<script type="module" id="app-entry"')
    .replaceAll('href="./', 'href="' + prefix)
    .replaceAll('src="./', 'src="' + prefix)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"[^>]*>/,
      `<meta name="description" content="${description}">`,
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/,
      `<meta property="og:title" content="${title}">`,
    )
    .replace(
      /<meta\s+property="og:description"[^>]*>/,
      `<meta property="og:description" content="${description}">`,
    )
    .replace(/<meta charset="UTF-8"\s*\/?>/i, "")
    .replace(
      /<meta http-equiv="Content-Security-Policy"[^>]*>/,
      (policy) =>
        '<meta charset="UTF-8">\n' +
        policy.replace(
          /script-src (?:&#39;|')self(?:&#39;|')/,
          `script-src 'self' 'sha256-${hash}'`,
        ) +
        "\n" +
        prelude,
    )
    .replace('<link rel="icon"', tags + '\n<link rel="icon"')
    .replace(
      /<noscript[\s\S]*?<\/noscript\s*>/,
      `<noscript><h1>${escape(pages[path])}</h1><p>${description}</p><p>Enable JavaScript to use AegisKey.</p><nav>${publicRoutes.map((r) => `<a href="${prefix + folder(r)}">${escape(pages[r])}</a>`).join(" · ")}</nav></noscript>`,
    );
  if (
    !html.includes('id="boot"') ||
    !html.includes('name="app-root"') ||
    !html.includes("sha256-" + hash)
  )
    throw new Error("Site template changed");
  await mkdir("dist/" + sub, { recursive: true });
  await writeFile("dist/" + sub + "index.html", html);
}
// Requests for arbitrary server paths do not have a known relative depth.
const base = deployment.pathname;
const selection = await readFile("src/styles/selection.css", "utf8");
const page404 = `<!doctype html><html lang="en" data-static-error><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">${prelude}
<title>Page not found | AegisKey</title><meta name="robots" content="noindex,follow"><meta name="referrer" content="no-referrer">
<link rel="icon" type="image/svg+xml" href="${base}favicon.svg">
<style>${selection}body{margin:0;font:1.05rem/1.6 system-ui,sans-serif;color:#173829;display:grid;min-height:100dvh;place-items:center;text-align:center}main{padding:28px;max-width:30rem}strong{display:block;letter-spacing:.16em;font-size:.78rem;margin:1rem 0}h1{font-size:clamp(2rem,6vw,3.4rem);letter-spacing:-.065em;line-height:1.15;margin:.4em 0}a{display:inline-block;margin-top:1rem;border-radius:.65rem;background:#20583d;color:#fff;padding:.8rem 1.6rem;font-weight:650;text-decoration:none}a:focus-visible{outline:3px solid currentColor;outline-offset:5px}[data-theme=dark] body{color:#edf6eb}[data-theme=dark] a{color:#103426;background:#bceca6}</style></head>
<body><main><img width="74" height="74" alt="AegisKey" src="${base}favicon.svg"><strong>AEGISKEY / 404</strong><h1>Page not found</h1><p>This address may have changed. Return to the toolkit to generate a password or check a sample.</p><a href="${base}">Return to AegisKey</a></main></body></html>`;
await writeFile("dist/404.html", page404);
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${canonicalRoot}sitemap.xml\n`,
);
const entries = publicRoutes
  .map((r) => `  <url><loc>${canonicalRoot + folder(r)}</loc></url>`)
  .join("\n");
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
);

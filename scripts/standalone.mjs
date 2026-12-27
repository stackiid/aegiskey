// Export the verified client bundle for viewing without a local server.
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { build } from "vite";
import { createHash } from "node:crypto";
const dist = new URL("../dist/", import.meta.url);
const output = new URL("../release/", import.meta.url);
const read = (name) => readFile(new URL(name, dist), "utf8");
const embed = async (name, mime) => {
  const bytes = await readFile(new URL(name, dist));
  return "data:" + mime + ";base64," + bytes.toString("base64");
};
let html = (await read("index.html"))
  .replace(/<!-- site-tags -->[\s\S]*?<!-- end-site-tags -->/, "")
  .replace(
    /<noscript\s*>[\s\S]*?<\/noscript\s*>/,
    "<noscript>Enable JavaScript to open the offline toolkit.</noscript>",
  );
const boot = html.match(/<script id="boot">([\s\S]*?)<\/script>/)?.[1];
if (!boot) throw new Error("Missing startup script");
const bootHash = createHash("sha256").update(boot).digest("base64");
const scriptTag = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const styleTag = html.match(
  /<link\b[^>]*rel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/,
);
if (!scriptTag || !styleTag)
  throw new Error("Expected the static build's script and stylesheet.");
const icon = await embed("favicon.svg", "image/svg+xml");
// The site loads the dedicated estimator only on its route. Bundle that
// import into the hashed script for file:// use, without a second request.
const single = await build({
  mode: "standalone",
  build: {
    write: false,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const chunks = single.output.filter((item) => item.type === "chunk");
if (chunks.length !== 1 || !chunks[0].isEntry)
  throw new Error("Expected one self-contained preview entry.");
const script = chunks[0].code
  .replaceAll("./favicon.svg", icon)
  .replace(/<\/script/gi, "<\\/script");
const scriptHash = createHash("sha256").update(script).digest("base64");
const styles = single.output.filter(
  (item) => item.type === "asset" && item.fileName.endsWith(".css"),
);
if (styles.length !== 1 || styles[0].type !== "asset")
  throw new Error("Expected one standalone stylesheet.");
let css = String(styles[0].source);
const fontURLs = [...css.matchAll(/url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/g)];
for (const match of fontURLs) {
  const path = new URL(match[1], new URL(styleTag[1], dist));
  const bytes = await readFile(path);
  css = css.replace(
    match[0],
    `url("data:font/woff2;base64,${bytes.toString("base64")}")`,
  );
}
const policy = `default-src 'none'; script-src 'sha256-${scriptHash}' 'sha256-${bootHash}'; worker-src blob:; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'`;
html = html
  .replace(
    /<meta http-equiv="Content-Security-Policy"[^>]*>/,
    () => `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
  )
  .replace('href="./favicon.svg"', () => `href="${icon}"`)
  .replace(scriptTag[0], () => `<script type="module">${script}</script>`)
  .replace(styleTag[0], () => `<style>${css}</style>`);
const licenses = {};
for (const name of await readdir(new URL("notices/", dist)))
  licenses[name] = await read("notices/" + name);
const attribution = JSON.stringify(licenses).replaceAll("<", "\\u003c");
html = html.replace(
  "</body>",
  () =>
    `<script type="application/json" id="third-party-notices">${attribution}</script></body>`,
);
await mkdir(output, { recursive: true });
await writeFile(new URL("AegisKey-Preview.html", output), html);

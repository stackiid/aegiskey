// Verify unrendered metadata and referenced files as a crawler would see them.
import assert from "node:assert/strict";
import {
  readFileSync as read,
  readdirSync as entries,
  existsSync as exists,
} from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { resolve, sep } from "node:path";
import {
  pages,
  folder,
  titleFor,
  descriptions,
  canonicalRoot,
  socialCard,
} from "../src/app/pages.ts";
const text = (name) => read("dist/" + name, "utf8");
const html = text("index.html");
const license = read("LICENSE", "utf8");
assert.equal(JSON.parse(read("package.json", "utf8")).license, "MIT");
assert(license.startsWith("MIT License"));
assert.equal(text("notices/aegiskey.txt"), license);
const site = "https://aegiskeygen.vercel.app/";
assert.equal(canonicalRoot, site);
assert(html.includes(`rel="canonical" href="${site}"`));
const routes = Object.keys(pages);
const urls = routes.map((path) => site + folder(path));
const encode = (value) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
const titles = new Set(),
  desc = new Set();
const verifyBoot = (source) => {
  const code = source.match(/<script id="boot">([\s\S]+?)<\/script>/)?.[1];
  assert(code);
  const hash = createHash("sha256").update(code).digest("base64");
  assert(source.includes("sha256-" + hash));
};
for (const path of routes) {
  const sub = folder(path);
  const file = text(sub + "index.html");
  verifyBoot(file);
  const prefix = file.match(/name="app-root" content="(.*?)"/)?.[1];
  assert(prefix);
  const title = encode(titleFor(path)),
    summary = encode(descriptions[path]);
  titles.add(title);
  desc.add(summary);
  const url = site + sub;
  const image = site + socialCard.file;
  for (const tag of [
    "<title>" + title + "</title>",
    'name="description" content="' + summary + '"',
    'rel="canonical" href="' + url + '"',
    'property="og:title" content="' + title + '"',
    'property="og:description" content="' + summary + '"',
    'property="og:url" content="' + url + '"',
    'property="og:image" content="' + image + '"',
    `property="og:image:width" content="${socialCard.width}"`,
    `property="og:image:height" content="${socialCard.height}"`,
    `property="og:image:alt" content="${encode(socialCard.alt)}"`,
    `name="twitter:image:alt" content="${encode(socialCard.alt)}"`,
    `name="twitter:title" content="${title}"`,
    `name="twitter:description" content="${summary}"`,
    'name="twitter:card" content="summary_large_image"',
    'name="twitter:image" content="' + image + '"',
    'property="og:type" content="website"',
    'name="robots" content="index,follow"',
    "<noscript><h1>",
    'rel="manifest"',
    "form-action &#39;none&#39;",
  ])
    assert(file.includes(tag), path + " missing " + tag);
  for (const [, link] of file.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (link === url) continue;
    const target = resolve(
      "dist",
      sub,
      link,
      link.endsWith("/") ? "index.html" : "",
    );
    assert(
      target.startsWith(resolve("dist") + sep) && exists(target),
      sub + link,
    );
  }
}
assert.equal(titles.size, routes.length);
assert.equal(desc.size, routes.length);
const error = text("404.html");
verifyBoot(error);
assert(
  error.includes("noindex,follow") && error.includes("Return to AegisKey"),
);
assert(text("robots.txt").startsWith("User-agent: *"));
assert(text("robots.txt").includes("Sitemap: " + site + "sitemap.xml"));
assert.deepEqual(
  [...text("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
  urls,
);
const home = error.match(/<a href="([^"]+)">Return to AegisKey/)?.[1];
assert(home && /^\/[\w./-]*$/.test(home) && home.endsWith("/"));
assert(error.includes(`src="${home}favicon.svg"`));
if (process.env.SITE_URL)
  assert.equal(
    home,
    new URL(process.env.SITE_URL).pathname.replace(/\/?$/, "/"),
  );
for (const size of [16, 32, 180, 192, 512]) {
  const icon = read("dist/icons/icon-" + size + ".png");
  assert.equal(icon.toString("ascii", 1, 4), "PNG");
  assert.equal(icon.readUInt32BE(16), size);
  assert.equal(icon.readUInt32BE(20), size);
}
assert(text("favicon.svg").includes("viewBox"));
const photo = read("dist/" + socialCard.file);
const marker = photo.indexOf(Buffer.from([255, 192]));
const frame = marker < 0 ? photo.indexOf(Buffer.from([255, 194])) : marker;
assert(frame > 0);
assert.equal(photo.readUInt16BE(frame + 5), socialCard.height);
assert.equal(photo.readUInt16BE(frame + 7), socialCard.width);
assert(socialCard.width >= 1920 && socialCard.height >= 1080);
assert(photo.length < 512 * 1024);
const assets = entries("dist/assets");
const size = (ext) =>
  assets
    .filter(
      (n) => n.endsWith(ext) && (ext === ".woff2" || n.startsWith("index-")),
    )
    .reduce((total, n) => {
      const bytes = read("dist/assets/" + n);
      return total + (ext === ".woff2" ? bytes.length : gzipSync(bytes).length);
    }, 0);
for (const [ext, limit] of [
  [".js", 120],
  [".css", 12],
  [".woff2", 35],
]) {
  const bytes = size(ext);
  process.stdout.write(
    ext + " " + bytes + " bytes" + (ext === ".woff2" ? "" : " gzip") + "\n",
  );
  assert(
    bytes > 0 && bytes <= limit * 1024,
    "Exceeded " + ext + " initial budget",
  );
}
process.stdout.write(
  `${routes.length} pages, links, metadata, 404, images, robots, startup hashes and sitemap passed.\n`,
);

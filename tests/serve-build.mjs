import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
const dir = fileURLToPath(new URL("../dist/", import.meta.url));
// Exercise subdirectory navigation and the real, host-relative 404 return link.
const missing = await readFile(resolve(dir, "404.html"), "utf8");
const mount = missing.match(/<a href="([^"]+)">Return to AegisKey/)?.[1];
if (!mount?.startsWith("/")) throw new Error("Missing 404 home path.");
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".xml": "application/xml",
};
export const server = createServer(async (req, res) => {
  const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
  const prefix = pathname.startsWith("/project/") ? "/project/" : mount;
  if (!pathname.startsWith(prefix)) {
    res.writeHead(404).end();
    return;
  }
  const file = resolve(
    dir,
    pathname.slice(prefix.length) +
      (pathname.endsWith("/") ? "index.html" : ""),
  );
  if (!file.startsWith(resolve(dir) + sep)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const bytes = await readFile(file);
    res
      .writeHead(200, {
        "Content-Type": types[extname(file)] ?? "application/octet-stream",
      })
      .end(bytes);
  } catch {
    res
      .writeHead(404, { "Content-Type": "text/html; charset=utf-8" })
      .end(missing);
  }
}).listen(4187, "127.0.0.1");

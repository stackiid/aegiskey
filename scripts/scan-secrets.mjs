// Local, pattern-based release check. Never print the matched data.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const signatures = [
  /-----BEGIN (?:RSA |OPENSSH |DSA |EC |ENCRYPTED )?PRIVATE KEY-----/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\bAIza[A-Za-z0-9_-]{35}\b/,
  /\b(?:gh[pousr]_[a-zA-Z0-9]{32,}|github_pat_[a-zA-Z0-9_]{38,})\b/,
  /\b(?:sk_(?:live|test)_|sk-(?:proj-)?|xox[baprs]-)[A-Za-z0-9_-]{20,}\b/,
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  /\b(?:api[-_]?key|private[-_]?key|client[-_]?secret|access[-_]?token|secret[-_]?key|auth[-_]?token)["']?\s*[:=]\s*["'][A-Za-z0-9+/_=.-]{12,}["']/i,
  /\bhttps?:\/\/[^/:\s"'<>]{1,64}:[^/\s"'<>]{4,128}@/i,
];
let checked = 0,
  history = 0;
const hits = [];
function inspect(bytes, label) {
  if (bytes.includes(0)) return;
  const text = bytes.toString("utf8");
  if (signatures.some((re) => re.test(text))) hits.push(label);
}
const skip = new Set([
  ".git",
  "node_modules",
  "coverage",
  "playwright-report",
  "test-results",
]);
function visit(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const name = join(dir, item.name);
    if (item.isDirectory() && !skip.has(item.name)) visit(name);
    if (!item.isFile()) continue;
    if (/^\.env(?:\.|$)/.test(item.name) && item.name !== ".env.example")
      continue;
    inspect(readFileSync(name), name);
    checked++;
  }
}
visit(".");
if (existsSync(".git")) {
  const git = (...args) =>
    execFileSync("git", args, { maxBuffer: 64 * 1024 * 1024 });
  const objects = git("rev-list", "--objects", "--all")
    .toString()
    .trim()
    .split("\n")
    .filter(Boolean);
  for (const item of objects) {
    const id = item.split(" ")[0];
    if (git("cat-file", "-t", id).toString().trim() !== "blob") continue;
    inspect(git("cat-file", "blob", id), "historical blob " + id);
    history++;
  }
  for (const file of git("ls-files", "-z").toString().split("\0")) {
    if (/(^|\/)\.env(?!\.example$)(\.|$)/.test(file))
      hits.push("tracked environment file");
  }
}
if (hits.length)
  throw new Error("Review possible secrets in " + hits.join(", "));
process.stdout.write(
  "No signature matches in " +
    checked +
    " current files and " +
    history +
    " historical blobs. Binary contents and ignored environment files excluded.\n",
);

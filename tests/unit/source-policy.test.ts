import { expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : [join(dir, e.name)],
  );
}
it("keeps persistence in one narrow module and excludes secret sinks", () => {
  for (const filename of sourceFiles("src").filter((f) => /\.tsx?$/.test(f))) {
    const code = readFileSync(filename, "utf8");
    expect(code, filename).not.toMatch(
      /sessionStorage|indexedDB|document\.cookie|dangerouslySetInnerHTML|Math\.random\(|navigator\.sendBeacon|console\.(log|debug|info|warn|error)\(/,
    );
    if (!filename.endsWith("preferences.ts"))
      expect(code, filename).not.toContain("localStorage");
  }
});
it("uses local production assets and keeps the entry free of third-party scripts", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).not.toMatch(/(?:src|href)="https?:/i);
});
it("isolates the estimator from application services and network sinks", () => {
  for (const filename of sourceFiles("src/core/strength")) {
    const code = readFileSync(filename, "utf8");
    expect(code, filename).not.toMatch(
      /fetch\b|XMLHttpRequest|WebSocket|navigator|document|location|\.\.\//,
    );
  }
});

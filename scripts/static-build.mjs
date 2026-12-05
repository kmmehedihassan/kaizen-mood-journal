// scripts/static-build.mjs — builds Kaizen as a plain static site for free hosting
// on GitHub Pages (or any static host). Output: ./out
//
// There is no server on a static host, so the API routes are set aside during the
// build; the app then runs its chat/reflection logic in the browser and talks to a
// free, keyless AI directly. Journal data already lives in the browser.
//
// Env: NEXT_PUBLIC_BASE_PATH (e.g. "/kaizen-mood-journal" for a project page),
//      NEXT_PUBLIC_SITE_URL  (e.g. "https://<user>.github.io/kaizen-mood-journal").
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const api = path.join(root, "src/app/api");
const stash = path.join(root, ".static-build-stash");
const stashedApi = path.join(stash, "api");

if (existsSync(stashedApi)) {
  console.error(`A previous static build left ${stashedApi} behind. Move it back to src/app/api first.`);
  process.exit(1);
}

let code = 1;
mkdirSync(stash, { recursive: true });
renameSync(api, stashedApi);
try {
  const env = { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_STATIC_EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" };
  code = spawnSync("npx", ["next", "build"], { stdio: "inherit", env, shell: process.platform === "win32" }).status ?? 1;
} finally {
  renameSync(stashedApi, api);
  rmSync(stash, { recursive: true, force: true });
}

if (code === 0) {
  // GitHub Pages: don't run Jekyll (it hides folders starting with "_", like _next).
  writeFileSync(path.join(root, "out/.nojekyll"), "");
  console.log("\n✓ Static site ready in ./out");
}
process.exit(code);

// scripts/vercel-build.mjs
// Build used by Vercel (and any other host): works with or without a database.
//  - No DATABASE_URL  -> just builds; the app runs on its built-in quote library.
//  - DATABASE_URL set -> syncs the Prisma schema first (never drops data), then builds.
// A database that is unreachable at build time only logs a warning, so a free
// database that is paused/asleep can never break a deploy.
import { spawnSync } from "node:child_process";

const run = (cmd, args, env = process.env) =>
  spawnSync(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" }).status === 0;

if (!run("npx", ["prisma", "generate"])) process.exit(1);

if (process.env.DATABASE_URL) {
  // schema.prisma references DIRECT_URL; default it to DATABASE_URL when not set.
  const env = { ...process.env, DIRECT_URL: process.env.DIRECT_URL || process.env.DATABASE_URL };
  console.log("› DATABASE_URL found: syncing database schema…");
  if (!run("npx", ["prisma", "db", "push", "--skip-generate"], env)) {
    console.warn("⚠ Could not sync the database schema. Continuing; the app falls back to built-in data.");
  }
} else {
  console.log("› No DATABASE_URL: building without a database (built-in quotes, browser-only chat history).");
}

if (!run("npx", ["next", "build"])) process.exit(1);

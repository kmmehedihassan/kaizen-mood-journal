// src/lib/site.ts
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "https://kaizen-quote-website7.vercel.app"
).replace(/\/$/, "");

/** Path prefix when served from a sub-folder (GitHub Pages: "/kaizen-mood-journal"). */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

export const REPO_URL = "https://github.com/kmmehedihassan/kaizen-mood-journal";

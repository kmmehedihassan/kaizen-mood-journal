// next.config.mjs
/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // Only what the app actually uses: nothing (speech synthesis needs no permission).
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

// STATIC_EXPORT=1 builds a plain static site (for free GitHub Pages hosting): no
// server, so headers/redirects/API routes are left out and the app runs in the browser.
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const staticConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  // The API routes are set aside during a static build, so the tests that import them
  // can't typecheck here. CI runs typecheck + lint on the full project separately.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Legacy category URLs now live under /quotes/[category]
    return ["motivational", "romantic", "funny"].map((c) => ({
      source: `/${c}`,
      destination: `/quotes/${c}`,
      permanent: true,
    }));
  },
};

export default isStatic ? staticConfig : nextConfig;

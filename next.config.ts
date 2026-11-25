import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // SiswaMart is a browser-only prototype: every page reads demo data from localStorage,
  // so there is nothing for Cache Components / Partial Prerendering to prerender.
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

// Rubrix is a static frontend mockup until the build phase (11 Dec 2026):
// no server, no API routes, no backend. `output: "export"` keeps it that way.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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

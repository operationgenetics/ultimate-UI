import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a fully static site (out/) for IPFS/ENS hosting.
// The Node server build (default) keeps the API routes, standalone output,
// cache components and security headers.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: staticExport ? "export" : "standalone",
  // The full type check runs as its own gate (`tsc --noEmit`, also `pnpm lint`).
  // Static export always skips Next's duplicate check; SKIP_TYPE_CHECK=1 allows
  // the server build to do the same on memory-constrained machines/CI sandboxes.
  typescript: { ignoreBuildErrors: staticExport || process.env.SKIP_TYPE_CHECK === "1" },
  ...(staticExport
    ? {
        // Emit /route/index.html so directory-index gateways resolve routes.
        trailingSlash: true,
      }
    : {
        // Static export has no request-time server (see Next static-exports guide).
        cacheComponents: true,
        partialPrefetching: true,
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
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

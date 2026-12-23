import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a fully static site (out/) for IPFS/ENS hosting.
// The Node server build (default) keeps the API routes, standalone output,
// cache components and security headers.
const staticExport = process.env.STATIC_EXPORT === "1";
// Optional URL prefix for a deployment served under a real path prefix.
// NOT compatible with the IPFS relativization flow (scripts/relativize-static.mjs
// refuses the combination): the injected <base> already points at the site
// root, so a base path would be applied twice. Leave unset for root hosting.
const basePath = process.env.NEXT_BASE_PATH?.trim() || undefined;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(basePath ? { basePath } : {}),
  output: staticExport ? "export" : "standalone",
  // The full type check runs as its own gate (`tsc --noEmit`, also `pnpm lint`).
  // Static export always skips Next's duplicate check; SKIP_TYPE_CHECK=1 allows
  // the server build to do the same on memory-constrained machines/CI sandboxes.
  typescript: { ignoreBuildErrors: staticExport || process.env.SKIP_TYPE_CHECK === "1" },
  ...(staticExport
    ? {
        // Emit /route/index.html so directory-index gateways resolve routes
        // (without it, extensionless gateway paths like /token hit a redirect
        // to a directory with no index.html -> dead end / redirect loop in
        // mobile wallet webviews).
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
                {
                  key: "Content-Security-Policy",
                  // fonts.googleapis.com/gstatic are for the wallet modal's
                  // injected Inter stylesheet (RainbowKit/AppKit); everything
                  // else stays self-hosted.
                  value:
                    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: wss:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
                },
                { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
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

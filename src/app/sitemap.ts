import type { MetadataRoute } from "next";
import { DAOS } from "@/lib/contracts";

// Server-mode only: the static export parks this file (metadata routes require
// an explicitly static segment config there, which cacheComponents forbids).

const ROUTES = ["/", "/token", "/send", "/daos", "/lp", "/loans", "/pos", "/pqc", "/activity", "/console"];

/** Static sitemap for the canonical deployment. Without NEXT_PUBLIC_SITE_URL
 *  there is no absolute origin to emit, so the sitemap is empty rather than
 *  wrong (relative sitemap URLs are invalid). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!base) return [];
  const origin = base.replace(/\/+$/, "");
  const paths = [
    ...ROUTES,
    ...DAOS.map((d) => `/daos/${d.key}`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}` }));
}

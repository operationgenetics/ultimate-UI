import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AppNav } from "@/components/app-nav";
import { LP_IMAGE_IPFS_URL } from "@/lib/contracts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "OBS token, DAO governance, lending market, point-of-sale and post-quantum WOTS+ verification on Arbitrum One.";

// The static export (IPFS/ENS) has no Node server to send security headers, so
// the CSP ships as a <meta> tag instead: a conservative subset of the server
// policy in next.config.ts, without directives meta tags ignore
// (frame-ancestors, form-action). `base-uri 'self'` still allows the relative
// <base href> that scripts/relativize-static.mjs injects for path gateways.
const STATIC_EXPORT_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: wss:; frame-src 'self' https:; object-src 'none'; base-uri 'self'";

const isStaticExport = process.env.STATIC_EXPORT === "1";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || undefined;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: "OBSCURA — OBS / DAO / Lending / PoS",
    template: "%s · OBSCURA",
  },
  description: DESCRIPTION,
  applicationName: "OBSCURA",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "OBSCURA",
    title: "OBSCURA — OBS / DAO / Lending / PoS",
    description: DESCRIPTION,
    images: [{ url: LP_IMAGE_IPFS_URL, alt: "OBSCURA — OBS and DAC LP artwork" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "OBSCURA — OBS / DAO / Lending / PoS",
    description: DESCRIPTION,
    images: [LP_IMAGE_IPFS_URL],
  },
};

export const viewport: Viewport = {
  themeColor: "#010805",
  colorScheme: "dark",
  // Fill the display on notched phones; content pads with env(safe-area-inset-*).
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {isStaticExport ? (
        <head>
          <meta httpEquiv="Content-Security-Policy" content={STATIC_EXPORT_CSP} />
        </head>
      ) : null}
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-emerald-950 focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
          >
            Skip to content
          </a>
          <AppNav />
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8"
            style={{
              paddingLeft: "max(1rem, env(safe-area-inset-left))",
              paddingRight: "max(1rem, env(safe-area-inset-right))",
            }}
          >
            {children}
          </main>
          <footer
            className="border-t border-ink-800 py-6 text-center text-xs text-ink-400"
            style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
          >
            OBSCURA · Arbitrum One (42161) · contracts recovered from on-chain bytecode ·
            built for deployment
          </footer>
        </Providers>
      </body>
    </html>
  );
}

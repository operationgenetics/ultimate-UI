import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AppNav } from "@/components/app-nav";
import { LP_IMAGE_URL } from "@/lib/contracts";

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

export const metadata: Metadata = {
  title: {
    default: "OBSCURA — OBS / DAO / Lending / PoS",
    template: "%s · OBSCURA",
  },
  description: DESCRIPTION,
  applicationName: "OBSCURA",
  openGraph: {
    type: "website",
    siteName: "OBSCURA",
    title: "OBSCURA — OBS / DAO / Lending / PoS",
    description: DESCRIPTION,
    images: [{ url: LP_IMAGE_URL, alt: "OBSCURA — OBS and DAC LP artwork" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "OBSCURA — OBS / DAO / Lending / PoS",
    description: DESCRIPTION,
    images: [LP_IMAGE_URL],
  },
  other: {
    "fc:mini": LP_IMAGE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: "#010805",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <Providers>
          <AppNav />
          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-ink-800 py-6 text-center text-xs text-ink-400">
            OBSCURA · Arbitrum One (42161) · contracts recovered from on-chain bytecode ·
            built for deployment
          </footer>
        </Providers>
      </body>
    </html>
  );
}

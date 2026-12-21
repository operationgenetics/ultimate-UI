import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "Ultimate UI — OBS / DAO / Lending / PoS",
    template: "%s · Ultimate UI",
  },
  description:
    "Full interface for the OBS (Obscura) token, seven DAOs, the lending market, the point-of-sale terminal and post-quantum WOTS+ verification on Arbitrum One.",
  other: {
    "fc:mini": LP_IMAGE_URL,
  },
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
            Ultimate UI · Arbitrum One (42161) · contracts recovered from on-chain bytecode ·
            built for deployment
          </footer>
        </Providers>
      </body>
    </html>
  );
}

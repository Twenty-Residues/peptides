import Link from "next/link";
import type { AppProps } from "next/app";
import { Inter, Lora } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { LogoMark, Wordmark } from "@/components/Logo";
import { Footer } from "@/components/Footer";
import "../app/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

// These static references use the Pages Router to keep first-load JS under
// the research table budget. Navigation remains functional without hydration.
export default function ReferenceApp({ Component, pageProps }: AppProps) {
  return (
    <div className={`${inter.variable} ${lora.variable} font-sans`}>
      {!pageProps.searchIndex && <header className="border-b border-line bg-surface">
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link prefetch={false} href="/" className="flex items-center gap-2"><LogoMark /><Wordmark className="text-xl" /></Link>
          <Link prefetch={false} href="/peptides" className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-plum">Browse catalog</Link>
        </div>
      </header>}
      <Component {...pageProps} />
      <Footer />
      <Analytics />
    </div>
  );
}

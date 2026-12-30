import type { AppProps } from "next/app";
import { Inter, Lora } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { HeaderBar } from "@/components/HeaderBar";
import { Footer } from "@/components/Footer";
import "../app/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

// These static references use the Pages Router to keep first-load JS under
// the research table budget. Navigation remains functional without hydration.
export default function ReferenceApp({ Component, pageProps }: AppProps) {
  return (
    <div className={`${inter.variable} ${lora.variable} font-sans`}>
      {!pageProps.searchIndex && <HeaderBar />}
      <Component {...pageProps} />
      <Footer />
      <Analytics />
    </div>
  );
}

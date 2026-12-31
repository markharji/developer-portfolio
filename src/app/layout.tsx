import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { CursorSpotlight } from "@/components/CursorSpotlight";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { SiteHeader } from "@/components/SiteHeader";
import { profile } from "@/data/portfolio";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${profile.name}, ${profile.title}`,
  description: profile.summary,
  openGraph: {
    title: `${profile.name}, ${profile.title}`,
    description: profile.summary,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b2529",
};

// Runs before first paint so a saved light theme never flashes dark.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{`[data-motion]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <div id="site">
          <a
            href="#main"
            className="fixed left-4 top-3 z-50 -translate-y-24 rounded-md bg-marigold px-4 py-2 font-semibold text-deep focus:translate-y-0"
          >
            Skip to content
          </a>
          <div aria-hidden="true" className="sea-light" />
          <div aria-hidden="true" className="sea-mist" />
          <ScrollProgress />
          <CursorSpotlight />
          <SiteHeader />
          {children}
        </div>
      </body>
    </html>
  );
}

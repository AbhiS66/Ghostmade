import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import "./studio/artboard.css";
import "./studio/work.css";
import "./studio/sections.css";
import "./playground/playground.css";
import "./playground/scenes.css";
import "./playground/handoff.css";
import "./playground/lens.css";
import "./studio/modal.css";
import "./studio/concepts.css";
import "./studio/press.css";
import "./studio/ram.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Ghostmade",
  icons: {
    icon: { url: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
    apple: { url: "/icon-180.png", sizes: "180x180" },
  },
  robots: process.env.VERCEL_ENV === "preview"
    ? { index: false, follow: false }
    : { googleBot: { "max-image-preview": "large" } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/dm-sans-ext.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: 'try{if(localStorage.getItem("ghostmade-theme")==="night")document.documentElement.dataset.theme="night"}catch{}' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

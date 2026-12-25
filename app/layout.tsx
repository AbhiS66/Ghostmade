import type { Metadata } from "next";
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

const title="Ghostmade – Websites for ₹999";
const description="A custom 1–4 page website for ₹999. See your preview first and pay only if you like it. Explore small dashboards and custom software from Ghostmade.";
const shareImage="https://ghostmade-studio.well-coot-3307.chatgpt.site/images/share.jpg";

export const metadata: Metadata = {
  title, description, icons: { icon: "/favicon.svg" },
  openGraph: {
    title, description, type:"website", siteName:"Ghostmade", locale:"en_IN",
    images:[{url:shareImage,width:1200,height:630,alt:"Ghostmade. Websites for ₹999. See it first and pay only if you love it."}],
  },
  twitter:{card:"summary_large_image",title,description,images:[shareImage]},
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

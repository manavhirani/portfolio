import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Anton, Geist_Mono, Patrick_Hand, Schibsted_Grotesk, VT323 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
// The fonts below appear only after the desktop opens, so do not preload them.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });
const hand = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-hand", preload: false });
const pixel = VT323({ subsets: ["latin"], weight: "400", variable: "--font-pixel", preload: false });
const heavy = Anton({ subsets: ["latin"], weight: "400", variable: "--font-heavy", preload: false });

const description =
  "Software Architect at Sandisk. Multi-agent systems, applied NLP/ML, and a website that was minimal.";

export const metadata: Metadata = {
  metadataBase: new URL("https://manavhirani.vercel.app"),
  title: { default: "Manav Hirani", template: "%s · Manav Hirani" },
  description,
  openGraph: { title: "Manav Hirani", description, type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={[sans, mono, hand, pixel, heavy].map((f) => f.variable).join(" ")}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

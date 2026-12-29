import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Anton, Bodoni_Moda, Geist_Mono, Schibsted_Grotesk, VT323 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-display" });
// The fonts below appear only in the desktop windows, so do not preload them.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });
const pixel = VT323({ subsets: ["latin"], weight: "400", variable: "--font-pixel", preload: false });
const heavy = Anton({ subsets: ["latin"], weight: "400", variable: "--font-heavy", preload: false });

const description =
  "Computer scientist, currently at Sandisk. I love to build things, and I love intelligent systems.";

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
    <html lang="en" className={[sans, mono, pixel, heavy, display].map((f) => f.variable).join(" ")}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

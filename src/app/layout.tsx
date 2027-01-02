import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Anton, Bodoni_Moda, Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Notes } from "@/components/notes";
import { profile } from "@/lib/profile";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-display" });
// The fonts below appear only in the desktop windows, so do not preload them.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });
const heavy = Anton({ subsets: ["latin"], weight: "400", variable: "--font-heavy", preload: false });

const description = profile.line;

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
    <html lang="en" className={[sans, mono, heavy, display].map((f) => f.variable).join(" ")}>
      <body>
        {children}
        <Notes />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

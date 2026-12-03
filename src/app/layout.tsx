import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";
import { site } from "@/content/site";
import { MenuBar } from "@/components/MenuBar/MenuBar";
import { Footer } from "@/components/Footer/Footer";
import { CloudWipeProvider } from "@/components/motion/CloudWipe";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Sky } from "@/components/Sky/Sky";
import "@/styles/tokens.css";
import "./globals.css";

// Fraunces with its SOFT and opsz axes: globals.css sets SOFT to 100 for the dreamy look.
const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["SOFT", "opsz"],
  style: ["normal", "italic"],
  display: "swap",
});
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.domain}`,
    template: `%s · ${site.domain}`,
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.domain,
    title: `${site.name} · ${site.domain}`,
    description: site.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${site.name} · ${site.domain}`, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#b9c6f2",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning data-daypart="day" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Sky timeZone={site.timezone} />
        <SmoothScroll />
        <CloudWipeProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <MenuBar />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </CloudWipeProvider>
      </body>
    </html>
  );
}

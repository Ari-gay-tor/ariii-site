import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono, Silkscreen } from "next/font/google";
import { site } from "@/content/site";
import { MenuBar } from "@/components/MenuBar/MenuBar";
import { Marquee } from "@/components/Marquee/Marquee";
import { Footer } from "@/components/Footer/Footer";
import { PixelWipeProvider } from "@/components/motion/PixelWipe";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "@/styles/tokens.css";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["SOFT", "opsz"],
  style: ["normal", "italic"],
  display: "swap",
});
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const pixel = Silkscreen({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" });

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
  themeColor: "#fbf8f1",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${pixel.variable}`}>
      <body>
        <SmoothScroll />
        <PixelWipeProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <MenuBar />
          <Marquee items={site.marquee} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </PixelWipeProvider>
      </body>
    </html>
  );
}

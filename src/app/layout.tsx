import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { SITE_URL } from "./site";
import "./globals.css";

// The email field uses Instrument Sans (the Figma source loads it from Figma's font CDN).
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const title = "ReDryv | Arriving swiftly"; // browser tab and Google result
const shareTitle = "Find a buyer at the speed of a God."; // link previews
const shareDescription = "Join the real-estate intelligence revolution.";
const description =
  "ReDryv is real-estate intelligence for brokers, agents and investors, arriving swiftly. Join the waitlist or request access, and find a buyer at the speed of a God.";

// Icons and share images come from the file conventions in this folder:
// favicon.ico, icon.svg, apple-icon.png, opengraph-image.png, twitter-image.png.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "ReDryv",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    siteName: "ReDryv",
    title: shareTitle,
    description: shareDescription,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

// Tells search engines who runs the site (schema.org).
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "ReDryv",
      legalName: "ReDryv LLC",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/apple-icon.png`,
      email: "info@redryv.ai",
      address: { "@type": "PostalAddress", addressLocality: "Houston", addressRegion: "TX", addressCountry: "US" },
    },
    {
      "@type": "WebSite",
      name: "ReDryv",
      url: `${SITE_URL}/`,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={instrumentSans.variable}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}

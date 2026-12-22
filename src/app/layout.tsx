import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

// The email field uses Instrument Sans (the Figma source loads it from Figma's font CDN).
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-instrument-sans",
  display: "swap",
});

// Absolute base for the share-image URLs. On Vercel the production URL is used automatically;
// elsewhere set NEXT_PUBLIC_SITE_URL (e.g. https://redryv.com).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

const title = "Arriving swiftly"; // browser tab
const shareTitle = "Find a buyer at the speed of a God."; // link previews
const description = "Join the real-estate intelligence revolution.";

// Icons and share images come from the file conventions in this folder:
// favicon.ico, icon.svg, apple-icon.png, opengraph-image.png, twitter-image.png.
export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title,
  description,
  applicationName: "Redryv",
  openGraph: {
    type: "website",
    siteName: "Redryv",
    title: shareTitle,
    description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={instrumentSans.variable}>
      <body>{children}</body>
    </html>
  );
}

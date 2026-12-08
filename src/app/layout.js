import localFont from "next/font/local";
import { Tiro_Devanagari_Hindi } from "next/font/google";
import "./globals.css";

const haced = localFont({
  src: [
    {
      path: "./fonts/Haced.otf", // apna existing font path same rakhna
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-haced",
  display: "swap",
});

const tiro = Tiro_Devanagari_Hindi({
  weight: ["400"],
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.theindiannewspaper.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "THE INDIAN NEWSPAPER — Independent Hindi & English News",
    template: "%s | THE INDIAN NEWSPAPER",
  },
  description:
    "Fact-checked Hindi and English journalism from New Delhi covering national affairs, politics, technology, health, entertainment, and global news.",
  keywords: [
    "The Indian Newspaper",
    "Hindi News",
    "India News",
    "New Delhi News",
    "Breaking News India",
    "Fact Checked News",
  ],
  authors: [{ name: "Sandeep Singh", url: `${SITE_URL}/about` }],
  creator: "The Indian Newspaper",
  publisher: "The Indian Newspaper",
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large", // Google Discover ke liye mandatory
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    url: SITE_URL,
    siteName: "THE INDIAN NEWSPAPER",
    title: "THE INDIAN NEWSPAPER — Independent Hindi & English News",
    description:
      "Verified daily coverage across national affairs, politics, technology, health, entertainment, and global developments.",
  },
  twitter: {
    card: "summary_large_image",
    title: "THE INDIAN NEWSPAPER",
    description:
      "Independent, fact-checked digital journalism from New Delhi.",
  },
};

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "NewsMediaOrganization",
  name: "The Indian Newspaper",
  url: SITE_URL,
  publishingPrinciples: `${SITE_URL}/editorial-policy`,
  founder: {
    "@type": "Person",
    name: "Sandeep Singh",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "New Delhi",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="hi"
      data-theme="dark"
      className={`${haced.variable} ${tiro.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_SCHEMA),
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
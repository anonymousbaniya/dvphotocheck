import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#fcfbf9",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DVPhotoCheck (DV Photo Check) | Free DV Lottery Photo Checker & 600x600 Tool",
    template: "%s | DVPhotoCheck",
  },
  description:
    "Use DVPhotoCheck (dvphotocheck.tech) to verify and frame your U.S. Diversity Visa (DV Lottery) photo. Free 600x600 px, 240 KB JPEG, head size, eye level, and background compliance check.",
  keywords: [
    "dvphotocheck",
    "dv photo check",
    "dvphotocheck.tech",
    "DV lottery photo checker",
    "green card photo validator",
    "600x600 photo check",
    "US visa photo tool",
    "DV Lottery photo",
    "Diversity Visa photo checker",
    "600x600 photo generator",
    "biometric photo validator",
  ],
  authors: [{ name: "DVPhotoCheck Engineering Team" }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "DVPhotoCheck (DV Photo Check) | Free DV Lottery Photo Checker & 600x600 Tool",
    description:
      "Use DVPhotoCheck (dvphotocheck.tech) to verify and frame your U.S. Diversity Visa (DV Lottery) photo. Free 600x600 px, 240 KB JPEG, head size, eye level, and background check.",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "DVPhotoCheck: Free US DV Lottery Photo Checker and 600x600 Validator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DVPhotoCheck (DV Photo Check) | Free DV Lottery Photo Checker & 600x600 Tool",
    description:
      "Free online DV Lottery photo checker at dvphotocheck.tech. Validate 600x600px dimensions, 240 KB JPEG size, head height (50%-69%), eye level, and background 100% locally.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ["DV Photo Check", "dvphotocheck", "dvphotocheck.tech"],
        url: `${SITE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon-512.png`,
          width: 512,
          height: 512,
        },
        description:
          "Independent client-side U.S. Diversity Visa photo validation and preparation suite built against public U.S. Department of State 22 C.F.R. § 42.33 specifications.",
        knowsAbout: [
          "U.S. Diversity Visa Photo Requirements",
          "22 C.F.R. § 42.33",
          "Form DS-260",
          "Biometric Passport Photo Framing",
        ],
        sameAs: ["https://github.com/anonymousbaniya/dvphotocheck"],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "technical support",
          url: `${SITE_URL}/contact`,
          availableLanguage: ["English"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: [
          "dvphotocheck",
          "DV Photo Check",
          "dvphotocheck.tech",
          "DV Lottery Photo Checker",
        ],
        url: `${SITE_URL}/`,
        inLanguage: "en-US",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs Context" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="flex flex-col min-h-screen bg-[#fcfbf9] text-[#0f172a] antialiased selection:bg-blue-700/15 selection:text-blue-800 overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#0f172a] focus:text-white focus:text-sm focus:font-semibold focus:rounded-md"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <Navbar />
          <main id="main-content" className="flex-1 w-full overflow-x-hidden">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f6f3ec",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DV Photo Check (DVPhotoCheck) | Free 600×600 DV Lottery Photo Checker",
    template: "%s | DVPhotoCheck",
  },
  description:
    "Free DV photo check by DVPhotoCheck (dvphotocheck.tech). Verify 600×600 px size, 240 KB JPEG limit, head height (50%–69%), eye level, white background, and eyeglasses locally in your browser.",
  keywords: [
    "dv photo check",
    "dvphotocheck",
    "dv photo checker",
    "dv lottery photo check",
    "dv lottery photo checker",
    "green card photo checker",
    "dv photo eyeglasses check",
    "600x600 dv photo tool",
    "diversity visa photo checker",
    "dvphotocheck.tech",
    "biometric visa photo validator",
  ],
  authors: [{ name: "DVPhotoCheck Engineering" }],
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
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "DV Photo Check (DVPhotoCheck) | Free 600×600 DV Lottery Photo Checker",
    description:
      "Run a free DV photo check locally with zero uploads. Checks 600×600 px JPEG, 240 KB size, head size, eye band, white background, and eyeglasses.",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "DV Photo Check by DVPhotoCheck: free 600x600 DV Lottery photo validator and cropper",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DV Photo Check (DVPhotoCheck) | Free 600×600 DV Lottery Photo Checker",
    description:
      "Free browser-based DV photo checker at dvphotocheck.tech. Verify 600×600 px, 240 KB JPEG, head height, eye level, white backdrop, and eyeglasses with zero uploads.",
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
        alternateName: [
          "DV Photo Check",
          "dvphotocheck",
          "DV Lottery Photo Checker",
          "Green Card Photo Checker",
          "dvphotocheck.tech",
        ],
        url: `${SITE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon-512.png`,
          width: 512,
          height: 512,
        },
        description:
          "Independent browser-based U.S. Diversity Visa (DV Lottery) photo check, 13-point biometric validator with eyeglasses detection, and applicant preparation toolkit built against public 22 C.F.R. § 42.33 specifications.",
        knowsAbout: [
          "DV photo check",
          "U.S. Diversity Visa photo requirements",
          "22 C.F.R. § 42.33",
          "DV Lottery eyeglasses rule",
          "Form DS-260",
          "Biometric passport photo framing",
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
          "DV Photo Check",
          "dvphotocheck",
          "dvphotocheck.tech",
          "DV Lottery Photo Checker",
          "Green Card Photo Checker",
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
        <link rel="alternate" type="text/plain" href="/llms-full.txt" title="Complete LLMs Reference" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="flex flex-col min-h-screen bg-[#f6f3ec] text-[#14171d] antialiased selection:bg-[#1b43a8]/15 selection:text-[#1b43a8] overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#14171d] focus:text-[#f6f3ec] focus:text-sm focus:font-medium focus:rounded-md"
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

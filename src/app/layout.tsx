import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DV_SEO_FAQS } from "@/lib/constants/seo-faqs";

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
  metadataBase: new URL("https://dvphotocheck.tech"),
  title: {
    default: "DVPhotoCheck (dvphotocheck.tech) | Free DV Lottery Photo Checker & Validator",
    template: "%s | DVPhotoCheck",
  },
  description:
    "DVPhotoCheck (dvphotocheck.tech) is a free online DV Lottery and US Visa photo checker. Instantly validate 600x600px dimensions, head size, eye level, and background compliance.",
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
  creator: "DVPhotoCheck",
  publisher: "DVPhotoCheck",
  alternates: {
    canonical: "https://dvphotocheck.tech/",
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
    title: "DVPhotoCheck (dvphotocheck.tech) | Free DV Lottery Photo Checker & Validator",
    description:
      "DVPhotoCheck (dvphotocheck.tech) is a free online DV Lottery and US Visa photo checker. Instantly validate 600x600px dimensions, head size, eye level, and background compliance.",
    url: "https://dvphotocheck.tech/",
    siteName: "DVPhotoCheck",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DVPhotoCheck: Free US DV Lottery Photo Checker and 600x600 Validator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DVPhotoCheck (dvphotocheck.tech) | Free DV Lottery Photo Checker & Validator",
    description:
      "Free online DV Lottery photo checker at dvphotocheck.tech. Validate 600x600px dimensions, 240 KB JPEG size, head height (50%-69%), eye level, and background 100% locally.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://dvphotocheck.tech/#website",
        name: "DVPhotoCheck",
        alternateName: [
          "dvphotocheck",
          "DV Photo Check",
          "dvphotocheck.tech",
          "DV Lottery Photo Checker",
        ],
        url: "https://dvphotocheck.tech/",
        publisher: {
          "@type": "Organization",
          name: "DVPhotoCheck",
          url: "https://dvphotocheck.tech/",
          logo: {
            "@type": "ImageObject",
            url: "https://dvphotocheck.tech/icon-512.png",
            width: 512,
            height: 512,
          },
        },
      },
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": "https://dvphotocheck.tech/#webapp",
        name: "DVPhotoCheck",
        alternateName: ["dvphotocheck", "DVPhotoCheck: Free DV Lottery Photo Checker"],
        url: "https://dvphotocheck.tech/",
        applicationCategory: "UtilityApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript, WebAssembly, and HTML5 Canvas support",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "Free online DV Lottery photo checker and compliance validator for U.S. Diversity Visa applicants.",
        image: "https://dvphotocheck.tech/icon-512.png",
      },
      {
        "@type": "FAQPage",
        "@id": "https://dvphotocheck.tech/#faq",
        mainEntity: DV_SEO_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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

import React from "react";
import Link from "next/link";
import { Lock, HardDrive, Camera, Shield } from "lucide-react";
import { buildRouteMetadata, buildBreadcrumbJsonLd, SITE_URL } from "@/lib/seo/metadata";

const PAGE_DESCRIPTION =
  "DVPhotoCheck Privacy Policy: zero server image uploads, local-memory MediaPipe processing, client-side PBKDF2 + AES-256-GCM Confirmation Vault encryption, and EXIF stripping.";

export const metadata = buildRouteMetadata({
  title: "Privacy Policy & Local Processing Guarantee",
  description: PAGE_DESCRIPTION,
  path: "/privacy",
  keywords: [
    "dvphotocheck privacy policy",
    "local dv photo check",
    "client side biometric photo privacy",
    "aes-256-gcm dv confirmation vault",
  ],
});

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/privacy#webpage`,
        url: `${SITE_URL}/privacy`,
        name: "Privacy Policy - DVPhotoCheck",
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy" },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <header className="space-y-3 border-b border-[#ddd8ce] pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">
            Zero-Upload Privacy Architecture
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#0f172a] tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            DVPhotoCheck is engineered so that personal applicant photographs, family batch ZIP archives, eligibility selections, checklists, and Entrant Status Check confirmation numbers stay on your device. No user account or email address is required to run any tool on dvphotocheck.tech.
          </p>
        </header>

        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <Shield className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-lg font-bold">1. Photographs Stay Strictly in Browser RAM</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              When you drop, select, or capture a photograph inside the Home Workbench, Crop Studio, or 12-Point Compliance Audit, your browser decodes the image file locally via FileReader, HTML5 Canvas, and WebAssembly (MediaPipe FaceLandmarker and libheif/heic2any when converting Apple HEIC files). DVPhotoCheck does not operate a remote upload endpoint for user photographs, does not store portraits on external servers, and re-encodes downloaded JPEG exports cleanly to remove embedded camera EXIF/GPS tags.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <Lock className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-lg font-bold">2. Encrypted Confirmation Vault & LocalStorage</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              The Confirmation Vault encrypts your 16-character DV Lottery confirmation code, surname, and year of birth inside your browser using the Web Crypto API (PBKDF2 key derivation with AES-256-GCM authenticated encryption) under a passphrase only you hold. Only ciphertext is saved to your browser&apos;s local storage (`localStorage`), alongside non-sensitive progress state from the Eligibility Calculator and Application Checklist. You can wipe stored local records at any time through each tool&apos;s reset action or by clearing site data in your browser settings.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <Camera className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-lg font-bold">3. Optional Camera Permission & Third-Party Assets</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              Camera capture (`Use Camera`) requests `getUserMedia` access solely when you click it, captures a single still frame into memory on your device, and stops media tracks when dismissed or completed. Our `Permissions-Policy` header explicitly blocks microphone and geolocation access across the site. Static site pages, fonts, and the MediaPipe face detection WASM bundle load over HTTPS from the application host and public CDN asset paths; standard web server access logs record only anonymous HTTP request metadata such as requested page paths and timestamps without inspecting browser storage or images.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <HardDrive className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-lg font-bold">4. No Behavioral Advertising or Account Profiling</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              DVPhotoCheck displays no display ads, sells no user data, and sets no cross-site tracking cookies. External links to official government portals (`dvprogram.state.gov`, `travel.state.gov`, `ceac.state.gov`) open in external browser tabs governed by their respective U.S. government privacy notices.
            </p>
          </section>
        </div>

        <nav aria-label="Related trust and tool links" className="pt-2 flex flex-wrap gap-3 text-sm font-semibold border-t border-[#ddd8ce]">
          <Link href="/about" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors">
            About Architecture
          </Link>
          <Link href="/contact" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors">
            Contact & Support
          </Link>
          <Link href="/checker" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors">
            Run 12-Point Audit
          </Link>
        </nav>
      </div>
    </>
  );
}

import React from "react";
import Link from "next/link";
import { ShieldCheck, Cpu, BookOpen, ExternalLink } from "lucide-react";
import { buildRouteMetadata, buildBreadcrumbJsonLd, SITE_URL, SITE_NAME } from "@/lib/seo/metadata";

const PAGE_DESCRIPTION =
  "About DVPhotoCheck: an independent, browser-based U.S. Diversity Visa photo calibration, 12-point biometric compliance audit, and applicant preparation suite built against 22 C.F.R. § 42.33.";

export const metadata = buildRouteMetadata({
  title: "About DVPhotoCheck & Architecture",
  description: PAGE_DESCRIPTION,
  path: "/about",
  keywords: [
    "about dvphotocheck",
    "dvphotocheck architecture",
    "client side dv lottery photo checker",
    "22 CFR 42.33 photo calibration",
  ],
});

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#webpage`,
        url: `${SITE_URL}/about`,
        name: "About DVPhotoCheck",
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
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
            Technical Colophon & Scope
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#0f172a] tracking-tight">
            About {SITE_NAME}
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            DVPhotoCheck (dvphotocheck.tech) is an independent, free client-side utility built to help U.S. Diversity Visa (DV Lottery) applicants prepare compliant photographs, check statutory eligibility rules, and track post-selection steps without uploading sensitive images or personal identifiers to third-party servers.
          </p>
        </header>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[#0f172a]">
            <Cpu className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Local Browser Processing Architecture</h2>
          </div>
          <p className="text-sm text-[#334155] leading-relaxed">
            Uploading high-resolution passport portraits or 16-character Entrant Status Check confirmation codes to unknown remote servers carries unnecessary privacy risk. DVPhotoCheck executes every image operation directly inside your local browser memory using HTML5 Canvas, Web Crypto AES-256-GCM routines, and MediaPipe FaceLandmarker WebAssembly running on 478 three-dimensional facial landmarks.
          </p>
          <p className="text-sm text-[#334155] leading-relaxed">
            Because pixel rendering, rotation correction, white #FFFFFF exposure balancing, JPEG encoding under 240 KB, and HEIC/HEIF conversion happen locally on your device, zero image bytes are transmitted across the network. Exporting from a blank HTML5 Canvas also strips hidden smartphone EXIF metadata such as GPS coordinates and camera device identifiers before you upload to the official Department of State portal.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[#0f172a]">
            <BookOpen className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Regulatory & Technical Standards Followed</h2>
          </div>
          <p className="text-sm text-[#334155] leading-relaxed">
            All photo geometry rules, eligibility matrices, and reference guides on DVPhotoCheck are derived from publicly documented U.S. federal regulations and Department of State guidance, including:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#334155] leading-relaxed">
            <li>
              <strong>22 C.F.R. § 42.33 & DOS Bureau of Consular Affairs Photo Composition Template:</strong> Exact 1:1 square aspect ratio, 600x600 px to 1200x1200 px resolution, baseline JPEG format at 240 KB or smaller, head height spanning 50% to 69% of frame height, and eye level positioned between 56% and 69% from the bottom border.
            </li>
            <li>
              <strong>INA § 202(b) and INA § 203(c):</strong> Native country chargeability limits, spouse and minor-child cross-chargeability exceptions, and annual Diversity Visa program eligibility structure.
            </li>
            <li>
              <strong>U.S. Department of Labor O*NET & 9 FAM 502.6:</strong> High school diploma equivalency standards, qualifying Job Zone 4 or Job Zone 5 occupations (SVP 7.0 or higher), police clearance thresholds, and consular interview documentary criteria.
            </li>
          </ul>
        </section>

        <section className="p-5 sm:p-6 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] space-y-3">
          <div className="flex items-center gap-2 text-[#0f172a]">
            <ShieldCheck className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
            <h2 className="text-base font-bold">Non-Affiliation Disclosure</h2>
          </div>
          <p className="text-sm text-[#334155] leading-relaxed">
            DVPhotoCheck is not affiliated with, endorsed by, sponsored by, or connected to the U.S. Department of State, U.S. Citizenship and Immigration Services, or the Kentucky Consular Center. Official Electronic Diversity Visa entries and status checks take place exclusively and free of charge on the official government website at{" "}
            <a
              href="https://dvprogram.state.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1d4ed8] underline inline-flex items-center gap-1"
            >
              dvprogram.state.gov
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            .
          </p>
        </section>

        <nav aria-label="Related trust and tool links" className="pt-2 flex flex-wrap gap-3 text-sm font-semibold">
          <Link href="/" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors">
            Open Photo Workbench
          </Link>
          <Link href="/privacy" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors">
            Read Privacy Policy
          </Link>
          <Link href="/contact" className="px-4 min-h-[44px] inline-flex items-center rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors">
            Contact & Support
          </Link>
        </nav>
      </div>
    </>
  );
}

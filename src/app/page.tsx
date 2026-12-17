import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PhotoWorkbenchClient } from "@/components/home/PhotoWorkbenchClient";
import { SeoGuideSection } from "@/components/home/SeoGuideSection";
import { DV_SEO_FAQS } from "@/lib/constants/seo-faqs";
import { buildBreadcrumbJsonLd, buildRouteMetadata, SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = buildRouteMetadata({
  title: "DVPhotoCheck (DV Photo Check) | Free DV Lottery Photo Checker & 600x600 Tool",
  description:
    "Use DVPhotoCheck (dvphotocheck.tech) to run an instant DV Photo Check and 600x600 crop for your U.S. Diversity Visa entry. Verify 240 KB JPEG size, head height (50%-69%), eye level, and white background locally.",
  path: "/",
  absoluteTitle: true,
});

const SPECIMEN_DEFECTS = [
  {
    code: "01",
    src: "/images/reference/ref_eyeglasses.jpg",
    title: "Eyeglasses Prohibited",
    status: "Rejected",
    reason:
      "Frames and lens glare interfere with biometric eye landmarks. Remove all glasses, including clear prescription frames.",
  },
  {
    code: "02",
    src: "/images/reference/ref_dark_background.jpg",
    title: "Cast Shadows & Dark Backdrop",
    status: "Rejected",
    reason:
      "Wall shadows or tinted backgrounds fail luminance checks. Stand 3 to 4 feet ahead of an evenly lit plain white surface.",
  },
  {
    code: "03",
    src: "/images/reference/ref_tilted_head.jpg",
    title: "Tilted Head or Off-Center Gaze",
    status: "Rejected",
    reason:
      "Head roll beyond 3 degrees or looking away from the lens fails pose tolerances. Face the camera squarely with neutral expression.",
  },
];

const BEFORE_YOU_SUBMIT_RULES = [
  {
    num: "01",
    title: "Taken within the last 6 months",
    detail: "Reusing a photo from a previous Diversity Visa cycle triggers automatic consular disqualification.",
  },
  {
    num: "02",
    title: "Neutral expression, eyes open",
    detail: "Both eyes must remain open and unobstructed with your mouth naturally closed.",
  },
  {
    num: "03",
    title: "No hats or uniforms",
    detail: "Head coverings are permitted only for documented religious or medical reasons and must not cast facial shadows.",
  },
  {
    num: "04",
    title: "No digital retouching or cutout halos",
    detail: "Do not airbrush skin or cut out backgrounds with rough edges. Use Clean BG only to balance off-white wall exposure.",
  },
];

const WORKBENCH_DIRECTORY = [
  {
    num: "01",
    href: "/crop",
    title: "Crop Studio",
    scope: "600×600 or 1200×1200 px export, manual luminance slider, and multi-member Family ZIP packager.",
    cta: "Open Studio",
  },
  {
    num: "02",
    href: "/checker",
    title: "12-Point Compliance Audit",
    scope: "Full technical and biometric report with visual measurement rulers, shadow flagging, and EXIF stripper.",
    cta: "Run 12-Point Audit",
  },
  {
    num: "03",
    href: "/eligibility",
    title: "Eligibility Calculator",
    scope: "Check country nativity chargeability, spouse cross-chargeability, and O*NET work or high school rules.",
    cta: "Check Eligibility",
  },
  {
    num: "04",
    href: "/checklist",
    title: "Entry & Selectee Checklist",
    scope: "Track preparation steps from October registration through May results, DS-260 filing, and interview.",
    cta: "Open Checklist",
  },
  {
    num: "05",
    href: "/vault",
    title: "Encrypted Confirmation Vault",
    scope: "Store your 16-character confirmation number locally with AES-256-GCM encryption and printable backup cards.",
    cta: "Open Vault",
  },
  {
    num: "06",
    href: "/guides",
    title: "8 Official Process Guides",
    scope: "Detailed walkthroughs on photo geometry, DS-260 filing, civil documents, Visa Bulletin numbers, and scam defense.",
    cta: "Read Guides",
  },
];

export default function HomePage() {
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${SITE_URL}/#webapp`,
        name: "DVPhotoCheck",
        alternateName: ["dvphotocheck", "DV Photo Check", "DV Lottery Photo Checker"],
        url: `${SITE_URL}/`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web Browser",
        isAccessibleForFree: true,
        browserRequirements: "Requires JavaScript, WebAssembly, and HTML5 Canvas support",
        featureList: [
          "600x600 and 1200x1200 square crop studio",
          "MediaPipe 478-point facial landmark auto-alignment",
          "Binary-search JPEG compression under 240 KB",
          "12-point biometric and file header compliance audit",
          "4x6 inch 300 DPI interview print sheet generator",
          "Client-side AES-256-GCM confirmation number vault",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "Free client-side U.S. Diversity Visa (DV Lottery) photo checker and 600x600 biometric cropper compliant with 22 C.F.R. § 42.33.",
        screenshot: `${SITE_URL}/og-image.png`,
        image: `${SITE_URL}/icon-512.png`,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "HowTo",
        "@id": `${SITE_URL}/#howto`,
        name: "How to Check and Frame a 600x600 U.S. DV Lottery Photo",
        description:
          "Validate dimensions, byte size, head height, eye level, and white background locally using DVPhotoCheck before uploading to dvprogram.state.gov.",
        totalTime: "PT1M",
        tool: [{ "@type": "HowToTool", name: "DVPhotoCheck Web Workbench" }],
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Load or capture a portrait photo",
            text: "Choose a JPEG, PNG, WebP, or HEIC image from your device or take a guided portrait with the browser camera.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Align head height and eye level",
            text: "Run Auto-Align or adjust zoom, tilt, and pan so head height fills 50% to 69% and pupils sit inside the 56% to 69% band from the bottom edge.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Verify diagnostics and download under 240 KB",
            text: "Confirm all six core diagnostic checks pass and export a metadata-free 600x600 JPEG strictly below 240 KB or a 4x6 print sheet.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: DV_SEO_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      buildBreadcrumbJsonLd([{ name: `${SITE_NAME} Home`, path: "/" }]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      <div className="w-full bg-[#fcfbf9] text-[#0f172a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16">
          {/* 1. Editorial Header Strip */}
          <section className="pb-6 border-b border-[#ddd8ce] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h1 className="font-editorial text-3xl sm:text-5xl text-[#0f172a] tracking-tight leading-[1.06]">
                DVPhotoCheck: Verify and frame your 600×600 DV Lottery photo.
              </h1>
              <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                Run an instant <strong>DV Photo Check</strong> against official U.S. Department of State specs (600×600 px, max 240 KB JPEG, 50%–69% head height, 56%–69% eye level, plain white background) inside browser memory with zero uploads.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#334155] bg-[#f4f2ec] border border-[#ddd8ce] px-3.5 py-2.5 rounded-md shrink-0">
              <span>600×600 PX</span>
              <span aria-hidden="true" className="text-[#7c8594]">/</span>
              <span>MAX 240 KB</span>
              <span aria-hidden="true" className="text-[#7c8594]">/</span>
              <span>HEAD 50–69%</span>
              <span aria-hidden="true" className="text-[#7c8594]">/</span>
              <span>EYES 56–69%</span>
            </div>
          </section>

          {/* 2. Interactive Photo Workbench & Live Diagnostic */}
          <PhotoWorkbenchClient />

          {/* 3. Photographic Reference Specimens */}
          <section aria-labelledby="specimens-heading" className="space-y-6">
            <div className="pb-4 border-b border-[#ddd8ce] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 id="specimens-heading" className="font-editorial text-2xl sm:text-3xl text-[#0f172a] tracking-tight">
                  Reference Specimens: Accepted vs. Disqualified
                </h2>
                <p className="text-sm text-[#475569] mt-1">
                  Compare your portrait against actual State Department lighting and framing examples.
                </p>
              </div>
              <Link
                href="/guides/photo-requirements"
                className="text-xs font-semibold text-[#1d4ed8] hover:underline inline-flex items-center min-h-[36px]"
              >
                Read full photo specification guide
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 border border-[#a7f3d0] rounded-lg bg-white p-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#065f46] bg-[#ecfdf5] border border-[#a7f3d0] px-2.5 py-0.5 rounded-sm">
                      COMPLIANT SPECIMEN
                    </span>
                    <span className="font-mono text-xs text-[#475569]">600×600 · 24-bit</span>
                  </div>

                  <div className="w-full max-w-[320px] mx-auto aspect-square border border-[#ddd8ce] rounded-sm overflow-hidden bg-white">
                    <Image
                      src="/images/reference/ref_compliant.jpg"
                      alt="Compliant DV Lottery portrait photo showing neutral expression, plain white background, and 59.5 percent head proportion"
                      width={320}
                      height={320}
                      priority
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#ddd8ce] space-y-1">
                  <h3 className="text-base font-bold text-[#0f172a]">
                    Ideal Acceptance Framing
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                    Neutral facial expression, eyes level and open, plain white backdrop without wall shadows, and no eyeglasses.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 border border-[#ddd8ce] rounded-lg bg-white divide-y divide-[#ddd8ce] flex flex-col justify-between">
                {SPECIMEN_DEFECTS.map((defect) => (
                  <div
                    key={defect.code}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 border border-[#fecdd3] rounded-sm overflow-hidden bg-white">
                      <Image
                        src={defect.src}
                        alt={`Disqualified DV Lottery photo example: ${defect.title}`}
                        width={112}
                        height={112}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#575e6d]">
                          CASE {defect.code}
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#fff1f2] text-[#9f1239] border border-[#fecdd3]">
                          {defect.status.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">
                        {defect.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                        {defect.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Asymmetric Policy Rules + Applicant Toolkit Directory */}
          <section aria-labelledby="toolkit-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="pb-3 border-b border-[#ddd8ce]">
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#0f172a] tracking-tight">
                  Submission Policy Rules
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Non-geometric rules checked by consular systems and reviewing officers.
                </p>
              </div>

              <ol className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white">
                {BEFORE_YOU_SUBMIT_RULES.map((rule) => (
                  <li key={rule.num} className="p-4 flex items-start gap-3.5">
                    <span className="font-mono text-xs font-bold text-[#1d4ed8] pt-0.5 shrink-0">
                      {rule.num}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#0f172a]">{rule.title}</h3>
                      <p className="text-xs text-[#334155] leading-relaxed">{rule.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="pb-3 border-b border-[#ddd8ce]">
                <h2 id="toolkit-heading" className="font-editorial text-2xl sm:text-3xl text-[#0f172a] tracking-tight">
                  Applicant Tools &amp; Guides
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Dedicated local utilities for family batching, eligibility checks, confirmation storage, and DS-260 prep.
                </p>
              </div>

              <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white">
                {WORKBENCH_DIRECTORY.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f4f2ec]/70 transition-colors group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#575e6d] pt-1 shrink-0">
                        {tool.num}
                      </span>
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                          {tool.title}
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          {tool.scope}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center justify-center px-3.5 min-h-[38px] rounded-md border border-[#7c8594] bg-white text-xs font-semibold text-[#0f172a] group-hover:border-[#1d4ed8] group-hover:text-[#1d4ed8] transition-colors shrink-0 self-start sm:self-center">
                      {tool.cta}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Official Specifications Table & FAQ */}
          <SeoGuideSection />

          {/* 6. Independence Disclaimer */}
          <aside aria-label="Independence disclaimer" className="pt-4 pb-6 border-t border-[#ddd8ce] text-center text-xs text-[#475569] space-y-1">
            <p>
              Independent verification tool built against public U.S. Department of State Diversity Visa photo standards.
            </p>
            <p>
              Not affiliated with or endorsed by the U.S. Government. All image processing executes locally inside your browser.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}

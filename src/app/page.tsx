import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PhotoWorkbenchClient } from "@/components/home/PhotoWorkbenchClient";
import { SeoGuideSection } from "@/components/home/SeoGuideSection";
import { DV_SEO_FAQS } from "@/lib/constants/seo-faqs";
import { buildBreadcrumbJsonLd, buildRouteMetadata, SITE_NAME, SITE_URL } from "@/lib/seo/metadata";

export const metadata: Metadata = buildRouteMetadata({
  title: "DV Photo Check (DVPhotoCheck) | Free 600×600 DV Lottery Photo Checker",
  description:
    "Run a free DV photo check with DVPhotoCheck (dvphotocheck.tech). Verify 600×600 px size, 240 KB JPEG limit, head height (50%–69%), eye level, plain white background, and eyeglasses locally with zero uploads.",
  path: "/",
  absoluteTitle: true,
});

const SPECIMEN_DEFECTS = [
  {
    code: "01",
    src: "/images/reference/ref_eyeglasses.jpg",
    title: "Eyeglasses prohibited",
    status: "Rejected",
    reason:
      "Frames, wire rims, tint, and lens glare interfere with biometric landmarks. Remove all glasses before taking the photo.",
  },
  {
    code: "02",
    src: "/images/reference/ref_dark_background.jpg",
    title: "Cast shadows or dark backdrop",
    status: "Rejected",
    reason:
      "Wall shadows or dark walls fail luminance checks. Stand 3 to 4 feet ahead of an evenly lit plain white surface.",
  },
  {
    code: "03",
    src: "/images/reference/ref_tilted_head.jpg",
    title: "Tilted head or turned gaze",
    status: "Rejected",
    reason:
      "Head roll beyond 3 degrees or looking away from the lens fails pose tolerances. Face the camera squarely with a neutral expression.",
  },
];

const SUBMISSION_RULES = [
  {
    num: "01",
    title: "Taken within 6 months",
    detail: "Reusing a photo from an earlier Diversity Visa cycle triggers automatic disqualification.",
  },
  {
    num: "02",
    title: "Neutral face, eyes open",
    detail: "Look directly at the lens with both eyes clearly open and mouth naturally closed.",
  },
  {
    num: "03",
    title: "No hats or uniforms",
    detail: "Head coverings are allowed only for documented religious or medical reasons without facial shadows.",
  },
  {
    num: "04",
    title: "No digital retouching",
    detail: "Do not airbrush skin or cut out backgrounds with halos. Use Clean wall only to lift off-white exposure.",
  },
];

const WORKBENCH_DIRECTORY = [
  {
    num: "01",
    href: "/crop",
    title: "Crop studio",
    scope: "600×600 or 1200×1200 px export, manual luminance slider, eyeglasses check, and family ZIP packager.",
    cta: "Open studio",
  },
  {
    num: "02",
    href: "/checker",
    title: "13-point compliance audit",
    scope: "Full technical, biometric, shadow, EXIF metadata, and eyeglasses report with visual rulers.",
    cta: "Run audit",
  },
  {
    num: "03",
    href: "/eligibility",
    title: "Eligibility calculator",
    scope: "Check birth country chargeability, spouse cross-chargeability, and O*NET work or education rules.",
    cta: "Check eligibility",
  },
  {
    num: "04",
    href: "/checklist",
    title: "Entry & selectee checklist",
    scope: "Track steps from registration through May results, DS-260 filing, and consular interview prep.",
    cta: "Open checklist",
  },
  {
    num: "05",
    href: "/vault",
    title: "Confirmation vault",
    scope: "Store 16-character confirmation numbers locally with AES-256-GCM encryption and backup cards.",
    cta: "Open vault",
  },
  {
    num: "06",
    href: "/guides",
    title: "8 applicant guides",
    scope: "Reference manuals on photo rules, DS-260 filing, civil documents, Visa Bulletin, and scam defense.",
    cta: "Read guides",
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
        alternateName: [
          "DV Photo Check",
          "dvphotocheck",
          "DV Lottery Photo Checker",
          "Green Card Photo Checker",
        ],
        url: `${SITE_URL}/`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web Browser",
        isAccessibleForFree: true,
        browserRequirements: "Requires JavaScript, WebAssembly, and HTML5 Canvas support",
        featureList: [
          "13-point biometric and file header DV photo check",
          "Automatic eyeglasses, frame, tint, and lens glare warning",
          "600x600 and 1200x1200 square crop studio",
          "MediaPipe 478-point facial landmark auto-alignment",
          "Binary-search JPEG compression strictly under 240 KB",
          "4x6 inch 300 DPI interview print sheet generator",
          "Client-side AES-256-GCM confirmation number vault",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "Free zero-upload DV photo check and 600x600 biometric cropper compliant with U.S. Department of State 22 C.F.R. § 42.33 rules, including eyeglasses detection.",
        screenshot: `${SITE_URL}/og-image.png`,
        image: `${SITE_URL}/icon-512.png`,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "HowTo",
        "@id": `${SITE_URL}/#howto`,
        name: "How to run a DV photo check and frame a 600×600 DV Lottery photo",
        description:
          "Verify dimensions, 240 KB byte size, head height, eye level, white background, and eyeglasses locally using DVPhotoCheck before uploading to dvprogram.state.gov.",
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
            name: "Review eyeglasses, background, and alignment checks",
            text: "Check for eyeglasses warnings, confirm a plain white shadow-free backdrop, and align head height to 50%–69% with pupils in the 56%–69% eye band.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export a compliant 600×600 JPEG under 240 KB",
            text: "Download a metadata-free 600×600 baseline JPEG strictly under 240 KB or generate a 4×6 interview print sheet.",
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

      <div className="w-full bg-[#f6f3ec] text-[#14171d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 sm:space-y-20">
          {/* 1. Editorial Header & Direct Answer */}
          <section className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#dfdbd0]">
              <div className="max-w-2xl space-y-2.5">
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] text-[#14171d] tracking-[-0.025em] leading-[1.03]">
                  DVPhotoCheck: free DV photo check for 600×600 entries
                </h1>
                <p className="text-sm sm:text-base text-[#3d434e] leading-relaxed max-w-xl">
                  Check and crop your U.S. Diversity Visa (Green Card Lottery) portrait locally for 600×600 px dimensions, 240 KB JPEG limit, head height, eye level, white backdrop, and eyeglasses with zero server uploads.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-[#3d434e] tabular-nums shrink-0 pb-1">
                <span>600×600 px</span>
                <span aria-hidden="true" className="hidden sm:inline text-[#848a94]">·</span>
                <span>Max 240 KB</span>
                <span aria-hidden="true" className="hidden sm:inline text-[#848a94]">·</span>
                <span>13 checks incl. glasses</span>
              </div>
            </div>

            {/* 2. Interactive Optical Workbench */}
            <PhotoWorkbenchClient />
          </section>

          {/* 3. Photographic Reference Specimens (text-free, optimized) */}
          <section aria-labelledby="specimens-heading" className="space-y-6">
            <div className="pb-4 border-b border-[#dfdbd0] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-1">
                <h2 id="specimens-heading" className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]">
                  Accepted vs. rejected specimens
                </h2>
                <p className="text-sm text-[#3d434e]">
                  Compare your portrait against common U.S. Department of State rejection triggers.
                </p>
              </div>
              <Link
                href="/guides/photo-requirements"
                className="text-sm font-medium text-[#1b43a8] hover:underline inline-flex items-center min-h-[36px]"
              >
                Read photo specification guide
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 border border-[#b6dfce] rounded-xl bg-white p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#0d5d43] bg-[#eaf6f1] border border-[#b6dfce] px-2 py-0.5 rounded">
                    Accepted
                  </span>
                  <span className="font-mono text-xs text-[#5c626e] tabular-nums">600×600 · 24-bit</span>
                </div>

                <div className="w-full max-w-[300px] mx-auto aspect-square border border-[#dfdbd0] rounded-lg overflow-hidden bg-white">
                  <Image
                    src="/images/reference/ref_compliant.jpg"
                    alt="Compliant DV Lottery portrait showing neutral expression, plain white backdrop, no glasses, and balanced head ratio"
                    width={300}
                    height={300}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="pt-3 border-t border-[#dfdbd0] space-y-1">
                  <h3 className="text-sm sm:text-base font-semibold text-[#14171d]">
                    Ideal acceptance framing
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3d434e] leading-relaxed">
                    Neutral expression, eyes level and open, plain white background without wall shadows, and zero eyeglasses.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 border border-[#dfdbd0] rounded-xl bg-white divide-y divide-[#dfdbd0] flex flex-col justify-between">
                {SPECIMEN_DEFECTS.map((defect) => (
                  <div
                    key={defect.code}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 border border-[#edc2cc] rounded-lg overflow-hidden bg-white">
                      <Image
                        src={defect.src}
                        alt={`Rejected DV Lottery photo example: ${defect.title}`}
                        width={112}
                        height={112}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#5c626e] tabular-nums">
                          Case {defect.code}
                        </span>
                        <span className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-[#fceef1] text-[#931a35] border border-[#edc2cc]">
                          {defect.status}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-[#14171d]">
                        {defect.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#3d434e] leading-relaxed">
                        {defect.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Balanced 4-Column Submission Rules + 2x3 Toolkit Directory */}
          <section aria-labelledby="rules-heading" className="space-y-12">
            <div className="space-y-5">
              <div className="pb-4 border-b border-[#dfdbd0]">
                <h2 id="rules-heading" className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]">
                  Submission policy rules
                </h2>
                <p className="text-sm text-[#3d434e] mt-1">
                  Non-geometric criteria reviewed by consular systems and interviewing officers.
                </p>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#dfdbd0] rounded-xl bg-white divide-y sm:divide-y-0 divide-[#dfdbd0] overflow-hidden">
                {SUBMISSION_RULES.map((rule, idx) => (
                  <li
                    key={rule.num}
                    className={`p-5 space-y-2 ${
                      idx % 2 === 1 ? "sm:border-l sm:border-[#dfdbd0]" : ""
                    } ${idx >= 2 ? "sm:border-t lg:border-t-0 lg:border-l sm:border-[#dfdbd0]" : ""}`}
                  >
                    <span className="font-mono text-xs text-[#1b43a8] tabular-nums block">
                      {rule.num}
                    </span>
                    <h3 className="text-sm font-semibold text-[#14171d]">{rule.title}</h3>
                    <p className="text-xs text-[#3d434e] leading-relaxed">{rule.detail}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-5">
              <div className="pb-4 border-b border-[#dfdbd0]">
                <h2 id="toolkit-heading" className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]">
                  Applicant tools &amp; guides
                </h2>
                <p className="text-sm text-[#3d434e] mt-1">
                  Local utilities for family photo batches, birth-country eligibility, encrypted confirmation backups, and DS-260 preparation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 border border-[#dfdbd0] rounded-xl bg-white overflow-hidden">
                {WORKBENCH_DIRECTORY.map((tool, idx) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f6f3ec]/70 transition-colors ease-optical duration-150 group border-[#dfdbd0] ${
                      idx % 2 === 1 ? "md:border-l" : ""
                    } ${idx >= 2 ? "border-t" : idx === 1 ? "border-t md:border-t-0" : ""}`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-mono text-xs text-[#5c626e] pt-0.5 tabular-nums shrink-0">
                        {tool.num}
                      </span>
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-[#14171d] group-hover:text-[#1b43a8] transition-colors">
                          {tool.title}
                        </h3>
                        <p className="text-xs text-[#3d434e] leading-relaxed">
                          {tool.scope}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center justify-center px-3.5 min-h-[38px] rounded-md border border-[#848a94] bg-white text-xs font-medium text-[#14171d] group-hover:border-[#1b43a8] group-hover:text-[#1b43a8] transition-colors shrink-0 self-start sm:self-center whitespace-nowrap">
                      {tool.cta}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Official Specifications, Comparison Matrix & FAQ */}
          <SeoGuideSection />

          {/* 6. Independence Disclaimer */}
          <aside aria-label="Independence disclaimer" className="pt-6 pb-4 border-t border-[#dfdbd0] text-center text-xs text-[#5c626e] space-y-1">
            <p>
              Independent DV photo check utility built against public U.S. Department of State Diversity Visa photo standards.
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

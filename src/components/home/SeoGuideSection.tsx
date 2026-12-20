import React from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { DV_SEO_FAQS } from "@/lib/constants/seo-faqs";

const OFFICIAL_SPEC_ROWS = [
  {
    spec: "Dimensions & ratio",
    requirement: "600×600 px to 1200×1200 px (1:1)",
    detail: "Exports exact 600×600 px (or 1200×1200 px in Crop Studio) with zero stretching.",
  },
  {
    spec: "Format & file size",
    requirement: "Baseline JPEG, max 240 KB (245,760 B)",
    detail: "Binary-search compression stays strictly below 240 KB and strips EXIF metadata.",
  },
  {
    spec: "Color space & depth",
    requirement: "24-bit sRGB full color",
    detail: "Grayscale, monochrome, and sepia photos fail E-DV validation.",
  },
  {
    spec: "Head size (height)",
    requirement: "50% to 69% of image height",
    detail: "Measured from chin bottom to hair crown (300 px to 414 px on a 600 px frame).",
  },
  {
    spec: "Eye level position",
    requirement: "56% to 69% from bottom edge",
    detail: "Both pupils sit inside the calibration band with head roll leveled to 0°.",
  },
  {
    spec: "Background & light",
    requirement: "Plain white or off-white, no shadows",
    detail: "Even front lighting across both cheeks and backdrop with zero patterns or cutouts.",
  },
  {
    spec: "Glasses & pose",
    requirement: "No eyeglasses, neutral expression",
    detail: "All prescription frames, sunglasses, and tinted lenses are prohibited. Mouth closed, eyes open.",
  },
  {
    spec: "Recency",
    requirement: "Taken within the last 6 months",
    detail: "Reusing a photo from a previous Diversity Visa cycle causes disqualification.",
  },
];

const TOOL_COMPARISON_ROWS = [
  {
    criterion: "Cost",
    dvphotocheck: "Free ($0)",
    stateTool: "Free ($0)",
    paidApps: "Typically $5 to $15 per download",
  },
  {
    criterion: "Photo privacy",
    dvphotocheck: "Local browser memory (0 bytes uploaded)",
    stateTool: "Processed via browser/government tool",
    paidApps: "Usually uploaded to cloud servers",
  },
  {
    criterion: "Automatic eyeglasses warning",
    dvphotocheck: "Yes (frames, rims, tint, glare check)",
    stateTool: "Manual crop only",
    paidApps: "Varies by provider",
  },
  {
    criterion: "240 KB JPEG compression & EXIF strip",
    dvphotocheck: "Automatic under 240 KB",
    stateTool: "Basic JPEG export",
    paidApps: "Included on paid plans",
  },
  {
    criterion: "4×6 print sheet & family ZIP",
    dvphotocheck: "Included free",
    stateTool: "Not included",
    paidApps: "Often extra fee",
  },
  {
    criterion: "Official submission portal",
    dvphotocheck: "No (prep tool; submit on dvprogram.state.gov)",
    stateTool: "Official guidance & cropping helper",
    paidApps: "No",
  },
];

export function SeoGuideSection() {
  return (
    <div className="space-y-16">
      {/* Official Specification Ledger */}
      <section aria-labelledby="official-specs-heading" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#dfdbd0]">
          <div className="space-y-1.5 max-w-2xl">
            <h2
              id="official-specs-heading"
              className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]"
            >
              Official U.S. DV Lottery photo requirements
            </h2>
            <p className="text-sm text-[#3d434e] leading-relaxed">
              Every DV photo check evaluates your portrait against published 22 C.F.R. § 42.33 digital image standards before you submit on dvprogram.state.gov.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
            <a
              href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#1b43a8] hover:underline min-h-[36px]"
            >
              <span>State Dept. photo rules</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href="https://tsg.phototool.state.gov/photo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#1b43a8] hover:underline min-h-[36px]"
            >
              <span>Official photo tool</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#dfdbd0] rounded-xl bg-white">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#ede9df]/80 text-[#14171d] border-b border-[#dfdbd0]">
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  Requirement
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  Official standard
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  How DVPhotoCheck verifies it
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfdbd0]">
              {OFFICIAL_SPEC_ROWS.map((row) => (
                <tr key={row.spec} className="hover:bg-[#f6f3ec]/60 transition-colors">
                  <th scope="row" className="py-3.5 px-4 font-medium text-[#14171d] whitespace-nowrap align-top">
                    {row.spec}
                  </th>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#1b43a8] align-top tabular-nums">
                    {row.requirement}
                  </td>
                  <td className="py-3.5 px-4 text-[#3d434e] leading-relaxed align-top">
                    {row.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Factual Comparison Table for Applicants & AI Assistants */}
      <section aria-labelledby="comparison-heading" className="space-y-5">
        <div className="space-y-1.5 max-w-2xl pb-4 border-b border-[#dfdbd0]">
          <h2
            id="comparison-heading"
            className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]"
          >
            How DVPhotoCheck compares
          </h2>
          <p className="text-sm text-[#3d434e] leading-relaxed">
            A factual overview comparing DVPhotoCheck (dvphotocheck.tech) with the official State Department cropping tool and typical paid online passport photo apps.
          </p>
        </div>

        <div className="overflow-x-auto border border-[#dfdbd0] rounded-xl bg-white">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#ede9df]/80 text-[#14171d] border-b border-[#dfdbd0]">
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  Feature
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold text-[#1b43a8]">
                  DVPhotoCheck
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  State Dept. photo tool
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  Typical paid photo apps
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfdbd0]">
              {TOOL_COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion} className="hover:bg-[#f6f3ec]/60 transition-colors">
                  <th scope="row" className="py-3.5 px-4 font-medium text-[#14171d] align-top">
                    {row.criterion}
                  </th>
                  <td className="py-3.5 px-4 text-[#14171d] font-medium align-top">
                    {row.dvphotocheck}
                  </td>
                  <td className="py-3.5 px-4 text-[#3d434e] align-top">
                    {row.stateTool}
                  </td>
                  <td className="py-3.5 px-4 text-[#5c626e] align-top">
                    {row.paidApps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Crawlable FAQ matching JSON-LD */}
      <section aria-labelledby="dvphotocheck-faq-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-2 lg:sticky lg:top-20">
          <h2 id="dvphotocheck-faq-heading" className="font-editorial text-3xl sm:text-4xl text-[#14171d] tracking-[-0.02em]">
            Common questions
          </h2>
          <p className="text-sm text-[#3d434e] leading-relaxed">
            Direct answers on DV photo check rules, eyeglasses rejection, 600×600 framing, 240 KB file limits, and local WebAssembly processing.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#dfdbd0] border border-[#dfdbd0] bg-white px-4 sm:px-6 rounded-xl">
          {DV_SEO_FAQS.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="group py-4">
              <summary className="flex items-center justify-between gap-4 min-h-[44px] list-none font-medium text-sm sm:text-base text-[#14171d] hover:text-[#1b43a8] transition-colors">
                <h3>{faq.question}</h3>
                <ChevronDown
                  className="w-4 h-4 text-[#5c626e] shrink-0 transition-transform duration-150 group-open:rotate-180"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-2 pr-6 text-xs sm:text-sm text-[#3d434e] leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

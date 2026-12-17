import React from "react";
import { ChevronDown, ExternalLink, ShieldCheck } from "lucide-react";
import { DV_SEO_FAQS } from "@/lib/constants/seo-faqs";

const OFFICIAL_SPEC_ROWS = [
  {
    spec: "Dimensions & Aspect Ratio",
    requirement: "600 × 600 px to 1200 × 1200 px (1:1 square)",
    detail: "Exports exact 600×600 px (or 1200×1200 px in Crop Studio) with zero distortion.",
  },
  {
    spec: "File Format & Max Size",
    requirement: "Baseline JPEG (.jpg), max 240 KB (245,760 bytes)",
    detail: "Compressed under 240 KB with binary search while stripping camera EXIF metadata.",
  },
  {
    spec: "Color Space & Depth",
    requirement: "24-bit sRGB full color",
    detail: "Grayscale, monochrome, or sepia photographs are rejected by the E-DV validator.",
  },
  {
    spec: "Head Size (Height)",
    requirement: "50% to 69% of total image height",
    detail: "Measured from bottom of chin to top of hair/crown (300 px to 414 px on a 600 px frame).",
  },
  {
    spec: "Eye Level Position",
    requirement: "56% to 69% from the bottom edge",
    detail: "Both pupils sit inside the eye-level calibration band with head tilt leveled to 0°.",
  },
  {
    spec: "Background & Lighting",
    requirement: "Plain white or off-white, zero shadows",
    detail: "Even front lighting across face and backdrop; no patterns or rough background cutouts.",
  },
  {
    spec: "Glasses & Expression",
    requirement: "No eyeglasses; neutral facial expression",
    detail: "Prescription glasses, sunglasses, and tinted lenses are prohibited. Eyes open, mouth closed.",
  },
  {
    spec: "Photo Recency",
    requirement: "Taken within the last 6 months",
    detail: "Must reflect current appearance; reusing a previous year's entry photo causes disqualification.",
  },
];

export function SeoGuideSection() {
  return (
    <div className="space-y-12">
      {/* Official U.S. State Department Photo Specifications Ledger */}
      <section aria-labelledby="official-specs-heading" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#ddd8ce]">
          <div className="space-y-1.5 max-w-2xl">
            <h2
              id="official-specs-heading"
              className="font-editorial text-2xl sm:text-3xl text-[#0f172a] tracking-tight"
            >
              Official U.S. State Department Photo Specifications
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every exported photograph is measured against the published 22 C.F.R. § 42.33 digital image standards before you submit on the E-DV portal.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#065f46] bg-[#ecfdf5] border border-[#a7f3d0] px-3 py-1.5 rounded-md shrink-0">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Zero bytes leave your device</span>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#ddd8ce] rounded-lg bg-white">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#f4f2ec] text-[#0f172a] border-b border-[#ddd8ce]">
                <th scope="col" className="py-3.5 px-4 font-bold">
                  Requirement
                </th>
                <th scope="col" className="py-3.5 px-4 font-bold">
                  Official Standard
                </th>
                <th scope="col" className="py-3.5 px-4 font-bold">
                  How It Is Checked
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ddd8ce]">
              {OFFICIAL_SPEC_ROWS.map((row) => (
                <tr key={row.spec} className="hover:bg-[#fcfbf9] transition-colors">
                  <th scope="row" className="py-3.5 px-4 font-semibold text-[#0f172a] whitespace-nowrap align-top">
                    {row.spec}
                  </th>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1d4ed8] align-top">
                    {row.requirement}
                  </td>
                  <td className="py-3.5 px-4 text-[#334155] leading-relaxed align-top">
                    {row.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#475569]">
          <a
            href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#1d4ed8] hover:underline min-h-[36px]"
          >
            <span>U.S. Dept. of State Photo Guidelines</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://tsg.phototool.state.gov/photo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#1d4ed8] hover:underline min-h-[36px]"
          >
            <span>Official State Dept. Photo Tool</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Crawlable FAQ matching JSON-LD */}
      <section aria-labelledby="dvphotocheck-faq-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
        <div className="lg:col-span-4 space-y-2">
          <h2 id="dvphotocheck-faq-heading" className="font-editorial text-2xl sm:text-3xl text-[#0f172a] tracking-tight">
            Common Questions
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Details on 600×600 pixel framing, the 240 KB file limit, and local WebAssembly processing.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#ddd8ce] border-t border-b border-[#ddd8ce] bg-white px-4 sm:px-6 rounded-lg border-l border-r">
          {DV_SEO_FAQS.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="group py-4">
              <summary className="flex items-center justify-between gap-4 min-h-[44px] list-none font-semibold text-sm sm:text-base text-[#0f172a] hover:text-[#1d4ed8] transition-colors">
                <h3>{faq.question}</h3>
                <ChevronDown
                  className="w-4 h-4 text-[#475569] shrink-0 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-2 pr-6 text-xs sm:text-sm text-[#334155] leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { ALL_GUIDES } from "@/components/guides/GuideLayout";
import {
  buildRouteMetadata,
  buildBreadcrumbJsonLd,
  SITE_URL,
} from "@/lib/seo/metadata";

const HUB_DESCRIPTION =
  "Comprehensive guides for U.S. Green Card Lottery applicants: photo specifications, how to apply, checking results, DS-260 guide, document checklist, consular interview, and scam warning.";

export const metadata = buildRouteMetadata({
  title: "Diversity Visa Applicant Guides & Official Reference Manuals",
  description: HUB_DESCRIPTION,
  path: "/guides",
  keywords: [
    "diversity visa guides",
    "dv lottery guide",
    "dv photo requirements",
    "ds-260 guide",
    "visa bulletin guide",
  ],
});

export default function GuidesHubIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/guides#collection`,
        name: "U.S. Diversity Visa Comprehensive Guides Hub",
        description:
          "Technical specifications and step-by-step reference guides for DV Lottery applicants and selectees.",
        url: `${SITE_URL}/guides`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        hasPart: ALL_GUIDES.map((g) => ({
          "@type": "TechArticle",
          name: g.title,
          description: g.desc,
          url: `${SITE_URL}/guides/${g.slug}`,
        })),
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Header */}
        <header className="max-w-3xl pb-6 border-b border-[#ddd8ce] space-y-2.5">
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#0f172a] tracking-tight">
            Diversity Visa Applicant Guides
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            Reference manuals covering biometric photo framing, free official entry rules, checking selection status in May, DS-260 filing, civil documents, Visa Bulletin cutoffs, and fraud protection.
          </p>
        </header>

        {/* Ruled Guides Index */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#ddd8ce] bg-white">
          {ALL_GUIDES.map((guide, idx) => {
            const Icon = guide.icon;
            return (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group p-6 border-r border-b border-[#ddd8ce] hover:bg-[#f4f2ec]/70 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#475569]">
                      GUIDE 0{idx + 1}
                    </span>
                    <Icon className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                    {guide.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {guide.desc}
                  </p>
                </div>

                <span className="text-xs font-semibold text-[#1d4ed8] group-hover:underline">
                  Read guide
                </span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Workbench Callout */}
        <div className="p-6 sm:p-8 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0f172a]">
              Ready to verify your entry photograph?
            </h2>
            <p className="text-xs sm:text-sm text-[#334155]">
              Align your portrait or run the 13-point biometric and eyeglasses inspection locally before submitting on dvprogram.state.gov.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/crop"
              className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors inline-flex items-center justify-center"
            >
              Open Crop Studio
            </Link>
            <Link
              href="/checker"
              className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-white text-[#0f172a] hover:bg-[#fcfbf9] transition-colors border border-[#7c8594] inline-flex items-center justify-center"
            >
              Run 13-point audit
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

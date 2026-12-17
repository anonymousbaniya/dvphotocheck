import React from "react";
import Link from "next/link";
import { Bug, ExternalLink, AlertTriangle, FileText } from "lucide-react";
import { buildRouteMetadata, buildBreadcrumbJsonLd, SITE_URL } from "@/lib/seo/metadata";

const PAGE_DESCRIPTION =
  "Contact DVPhotoCheck for technical bug reports, biometric calibration feedback, or specification updates, and access official U.S. Department of State Diversity Visa portals.";

export const metadata = buildRouteMetadata({
  title: "Contact, Bug Reports & Official Support Links",
  description: PAGE_DESCRIPTION,
  path: "/contact",
  keywords: [
    "contact dvphotocheck",
    "dvphotocheck bug report",
    "diversity visa official contact",
    "kcc dv contact",
  ],
});

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#webpage`,
        url: `${SITE_URL}/contact`,
        name: "Contact & Issue Reporting - DVPhotoCheck",
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/#organization` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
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
            Technical Support & Escalation Triage
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#0f172a] tracking-tight">
            Contact & Issue Reporting
          </h1>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            Use this page to report software defects, suggest updates to Diversity Visa country eligibility or photo rules, or locate the appropriate official U.S. government office for individual case inquiries.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-lg border border-[#ddd8ce] bg-white space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <Bug className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-base font-bold">Tool Defects & Specification Updates</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              If you encounter a browser rendering bug, MediaPipe landmark issue, mobile layout problem, or outdated annual DV cycle note, open a public issue on the DVPhotoCheck GitHub repository with your browser version and steps to reproduce. Please do not attach personal passport portraits or real confirmation numbers to public bug reports.
            </p>
            <a
              href="https://github.com/anonymousbaniya/dvphotocheck/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md bg-[#0f172a] text-white text-xs font-semibold hover:bg-[#1e293b] transition-colors"
            >
              <span>Open GitHub Issue Tracker</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="p-6 rounded-lg border border-[#ddd8ce] bg-white space-y-3">
            <div className="flex items-center gap-2 text-[#0f172a]">
              <FileText className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <h2 className="text-base font-bold">Self-Service Guides & LLMs Index</h2>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              Most questions about 600x600 pixel framing, head height tolerances (50% to 69%), May result checking, Form DS-260 unlocking, or Visa Bulletin cutoff numbers are answered directly inside our eight technical manuals and machine-readable reference specification.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/guides"
                className="inline-flex items-center min-h-[44px] px-4 rounded-md bg-[#1d4ed8] text-white text-xs font-semibold hover:bg-[#1e40af] transition-colors"
              >
                Browse Applicant Guides
              </Link>
              <a
                href="/llms.txt"
                className="inline-flex items-center min-h-[44px] px-4 rounded-md bg-white border border-[#7c8594] text-[#0f172a] text-xs font-semibold hover:bg-[#f4f2ec] transition-colors"
              >
                Read llms.txt
              </a>
            </div>
          </div>
        </section>

        <section className="p-6 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] space-y-3">
          <div className="flex items-center gap-2 text-[#0f172a]">
            <AlertTriangle className="w-5 h-5 text-[#b45309]" aria-hidden="true" />
            <h2 className="text-base font-bold">Case Status, Confirmations, & Official Government Inquiries</h2>
          </div>
          <p className="text-sm text-[#334155] leading-relaxed">
            DVPhotoCheck has no access to U.S. Department of State databases. We cannot retrieve lost Diversity Visa confirmation numbers from State Department records, check selection outcomes, reschedule consular interviews, or unlock submitted Form DS-260 applications. For official case matters:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#334155]">
            <li>
              <strong>Electronic Entry & Entrant Status Check:</strong> Visit{" "}
              <a href="https://dvprogram.state.gov" target="_blank" rel="noopener noreferrer" className="text-[#1d4ed8] font-semibold underline">
                dvprogram.state.gov
              </a>
              .
            </li>
            <li>
              <strong>DS-260 Application & CEAC Access:</strong> Visit{" "}
              <a href="https://ceac.state.gov/iv" target="_blank" rel="noopener noreferrer" className="text-[#1d4ed8] font-semibold underline">
                ceac.state.gov/iv
              </a>
              .
            </li>
            <li>
              <strong>Official Photo Composition Examples:</strong> Review{" "}
              <a
                href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1d4ed8] font-semibold underline"
              >
                travel.state.gov Visa Photos
              </a>
              .
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}

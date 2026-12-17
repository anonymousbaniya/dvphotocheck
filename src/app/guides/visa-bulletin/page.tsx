import React from "react";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { TrendingUp, AlertTriangle } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "Visa Bulletin & DV Case Numbers Decoded",
  description:
    "Learn how Diversity Visa Case Numbers work, regional rank cutoffs (AF, AS, EU, SA, OC), reading the monthly Visa Bulletin, and the September 30 deadline.",
  path: "/guides/visa-bulletin",
  type: "article",
  keywords: [
    "dv visa bulletin decoded",
    "diversity visa case number",
    "dv regional cutoffs af as eu",
    "september 30 dv deadline",
  ],
});

const TOC = [
  { id: "case-number-anatomy", title: "1. Anatomy of a DV Case Number" },
  { id: "how-cutoffs-work", title: "2. How Monthly Cutoffs Work" },
  { id: "reading-bulletin", title: "3. Reading Section C of the Visa Bulletin" },
  { id: "regional-quotas", title: "4. Regional Caps & Single-Country Limits" },
  { id: "sept-30-deadline", title: "5. The Absolute September 30 Deadline" },
];

export default function VisaBulletinGuidePage() {
  return (
    <GuideLayout
      currentSlug="visa-bulletin"
      title="The Visa Bulletin & DV Case Numbers Decoded"
      subtitle="How regional rank numbers, monthly cutoffs, and statutory caps govern interview scheduling."
      category="Case Number Analytics"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#0f172a] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
          <span>Case Numbers Determine Interview Priority</span>
        </p>
        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
          Diversity Visa interviews are scheduled strictly by numerical rank within each geographical region once KCC has processed your DS-260. Lower numbers are scheduled earlier.
        </p>
      </div>

      <section id="case-number-anatomy" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. Anatomy of a DV Case Number
        </h2>
        <p>
          Printed on your Selection Notification Letter, a Case Number has 14 characters structured into three segments:
        </p>
        <div className="p-5 rounded-lg bg-[#0f172a] border border-[#334155] text-center font-mono">
          <span className="text-xl sm:text-2xl font-bold text-white tracking-widest">
            <span className="text-[#93c5fd]">2026</span>
            <span className="text-[#fcd34d]">AF</span>
            <span className="text-[#94a3b8]">000</span>
            <span className="text-[#6ee7b7]">12345</span>
          </span>
          <div className="mt-4 grid grid-cols-3 text-xs text-[#cbd5e1] border-t border-[#334155] pt-3">
            <div>
              <span className="text-[#93c5fd] font-bold block">2026</span>Fiscal Year
            </div>
            <div>
              <span className="text-[#fcd34d] font-bold block">AF</span>Region Code
            </div>
            <div>
              <span className="text-[#6ee7b7] font-bold block">12345</span>Rank Position
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>AF:</strong> Africa
          </div>
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>AS:</strong> Asia
          </div>
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>EU:</strong> Europe
          </div>
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>NA:</strong> North America (Bahamas)
          </div>
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>OC:</strong> Oceania
          </div>
          <div className="p-2.5 rounded-sm bg-white border border-[#ddd8ce]">
            <strong>SA:</strong> South America / Caribbean
          </div>
        </div>
      </section>

      <section id="how-cutoffs-work" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. How Monthly Cutoffs Work
        </h2>
        <p>
          Between the 8th and 15th of each month, the Department of State publishes the <strong>Visa Bulletin</strong> on travel.state.gov. Each monthly edition lists maximum eligible Case Numbers for the active month and projections for the following month.
        </p>
        <p>
          For example, if the Africa cutoff is <strong>45,000</strong>, applicants with African Case Numbers <strong>below 45,000</strong> whose DS-260 processing is complete become eligible for embassy interview scheduling.
        </p>
      </section>

      <section id="reading-bulletin" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. Reading Section C of the Visa Bulletin
        </h2>
        <p>
          Scroll to <strong>Section C (Diversity Immigrant Category)</strong> in the Visa Bulletin. Two tables appear: the current month allocation and the advance notification for next month.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li><strong>Numeric Cutoff (e.g. 28,500):</strong> Only Case Numbers strictly below that number are current in that region.</li>
          <li><strong>&quot;Current&quot; (C):</strong> All processed Case Numbers in that region are eligible regardless of rank.</li>
          <li><strong>Country Exception Row:</strong> Certain high-volume countries list a separate lower numeric cutoff directly under the region row.</li>
        </ul>
      </section>

      <section id="regional-quotas" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. Regional &amp; Single-Country Caps
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>No single country may receive more than <strong>7%</strong> (roughly 3,850 visas) of all diversity visas issued in a fiscal year.</li>
          <li>Countries approaching the 7% cap receive tighter country-specific cutoffs in Section C (for example Egypt, Nepal, or Uzbekistan).</li>
        </ul>
      </section>

      <section id="sept-30-deadline" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. The Absolute September 30 Fiscal Year Deadline
        </h2>
        <div className="p-5 rounded-lg bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-xs sm:text-sm space-y-2">
          <p className="font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Statutory Midnight Cutoff</span>
          </p>
          <p className="leading-relaxed">
            By statute (INA § 204(a)(1)(I)(ii)(II)), DV eligibility expires at midnight on <strong>September 30</strong> of the fiscal year. No diversity visa can be issued after September 30, even if an interview already took place.
          </p>
        </div>
      </section>
    </GuideLayout>
  );
}

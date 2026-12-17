import React from "react";
import Link from "next/link";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { AlertTriangle } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "How to Apply for the U.S. Diversity Visa Lottery",
  description:
    "Step-by-step walkthrough for entering the official U.S. Green Card Lottery on dvprogram.state.gov. Learn entry rules, family derivative requirements, and free submission policies.",
  path: "/guides/how-to-apply",
  type: "article",
  keywords: [
    "how to apply dv lottery",
    "dvprogram.state.gov entry guide",
    "diversity visa derivative rules",
    "green card lottery application",
  ],
});

const TOC = [
  { id: "timeline", title: "1. Registration Window & Program Timeline" },
  { id: "fees", title: "2. The Official Fee Policy (Free Entry)" },
  { id: "step-by-step", title: "3. Step-by-Step Application Walkthrough" },
  { id: "derivatives", title: "4. Spouse & Child Derivative Rules" },
  { id: "confirmation", title: "5. Saving Your Confirmation Number" },
];

export default function HowToApplyGuidePage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How much does it cost to enter the DV Lottery?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Submitting an entry on the official U.S. government website (dvprogram.state.gov) is completely free. There are no registration fees charged by the Department of State.",
        },
      },
      {
        "@type": "Question",
        name: "When does the DV Lottery open and close?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The registration window typically opens in early October and closes in early November. Exact dates are published in the annual instructions on travel.state.gov.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <GuideLayout
        currentSlug="how-to-apply"
        title="How to Apply for the U.S. Diversity Visa (Green Card Lottery)"
        subtitle="Step-by-step instructions for entering the official DV Program directly without third-party intermediaries."
        category="Application Roadmap"
        toc={TOC}
      >
        <div className="p-5 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-sm space-y-2">
          <p className="font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>The Only Official Portal: dvprogram.state.gov</span>
          </p>
          <p className="text-xs sm:text-sm leading-relaxed">
            There is only one official government site for Diversity Visa entries:{" "}
            <a
              href="https://dvprogram.state.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline text-[#0f172a]"
            >
              dvprogram.state.gov
            </a>
            . Websites ending in <code>.com</code>, <code>.org</code>, or <code>.net</code> are unaffiliated private services or scams.
          </p>
        </div>

        <section id="timeline" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            1. Registration Window &amp; Program Timeline
          </h2>
          <p>
            The Diversity Visa program runs on a fixed annual calendar:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#ddd8ce] rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#ddd8ce]">
            <div className="p-4 space-y-1">
              <span className="text-xs font-mono font-bold text-[#1d4ed8] block">OCT to NOV</span>
              <p className="font-bold text-[#0f172a] text-sm">Registration Window</p>
              <p className="text-xs text-[#475569]">Submit your electronic entry online at dvprogram.state.gov.</p>
            </div>
            <div className="p-4 space-y-1">
              <span className="text-xs font-mono font-bold text-[#065f46] block">MAY (NEXT YEAR)</span>
              <p className="font-bold text-[#0f172a] text-sm">Entrant Status Check</p>
              <p className="text-xs text-[#475569]">Check selection status using your 16-character confirmation code.</p>
            </div>
            <div className="p-4 space-y-1">
              <span className="text-xs font-mono font-bold text-[#334155] block">OCT to SEP</span>
              <p className="font-bold text-[#0f172a] text-sm">Interviews &amp; Visas</p>
              <p className="text-xs text-[#475569]">Selectees submit DS-260, finish medical exams, and attend embassy interviews.</p>
            </div>
          </div>
        </section>

        <section id="fees" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            2. The Official Fee Policy
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            <li><strong>Initial Registration: $0 (Free).</strong> The U.S. government charges no fee to submit the Electronic Diversity Visa entry.</li>
            <li><strong>Post-Selection Visa Application Fee: $330.</strong> Paid only in person at the U.S. Embassy or Consulate cashier on interview day, never wired online in advance.</li>
          </ul>
        </section>

        <section id="step-by-step" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            3. Step-by-Step Application Walkthrough
          </h2>
          <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white">
            <div className="p-4 sm:p-5 space-y-1.5">
              <span className="text-xs font-mono font-bold text-[#1d4ed8]">STEP 01</span>
              <h3 className="text-base font-bold text-[#0f172a]">Prepare Biometric Photos Before Starting</h3>
              <p className="text-xs sm:text-sm text-[#334155]">
                The official form times out after 60 minutes. Prepare verified 600×600 px JPEGs for yourself and all derivatives in{" "}
                <Link href="/crop" className="text-[#1d4ed8] underline font-semibold">
                  Crop Studio
                </Link>{" "}
                before opening the form.
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-1.5">
              <span className="text-xs font-mono font-bold text-[#1d4ed8]">STEP 02</span>
              <h3 className="text-base font-bold text-[#0f172a]">Complete Part 1: Entrant Information</h3>
              <p className="text-xs sm:text-sm text-[#334155]">
                Enter legal name, gender, birth date, city and country of birth, country of eligibility, mailing address, email, education level, and marital status.
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-1.5">
              <span className="text-xs font-mono font-bold text-[#1d4ed8]">STEP 03</span>
              <h3 className="text-base font-bold text-[#0f172a]">Complete Part 2: Derivatives (Spouse &amp; Children)</h3>
              <p className="text-xs sm:text-sm text-[#334155]">
                Provide biographical information and individual 600×600 px photos for your legal spouse and all living unmarried children under age 21.
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-1.5">
              <span className="text-xs font-mono font-bold text-[#1d4ed8]">STEP 04</span>
              <h3 className="text-base font-bold text-[#0f172a]">Review &amp; Submit Once</h3>
              <p className="text-xs sm:text-sm text-[#334155]">
                Verify every field on the review screen before submitting. Duplicate entries for the same applicant disqualify all entries for that year.
              </p>
            </div>
          </div>
        </section>

        <section id="derivatives" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            4. Spouse &amp; Child Derivative Rules
          </h2>
          <div className="p-4 rounded-lg bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-xs sm:text-sm space-y-2">
            <p className="font-bold">Mandatory Disclosure Requirement</p>
            <p className="leading-relaxed">
              You <strong>must</strong> list your spouse (unless deceased or legally divorced) and <strong>all</strong> biological children, legally adopted children, and stepchildren under age 21, even if they do not live with you or do not intend to immigrate.
            </p>
            <p className="leading-relaxed">
              Omitting an eligible spouse or child on the initial entry results in mandatory visa denial at the consular interview.
            </p>
          </div>
        </section>

        <section id="confirmation" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            5. Archiving Your Confirmation Number
          </h2>
          <p>
            Upon submission, save the confirmation screen showing your Entrant Name, 16-character Confirmation Number, and Year of Birth. Back it up immediately in the{" "}
            <Link href="/vault" className="text-[#1d4ed8] underline font-semibold">
              Confirmation Vault
            </Link>{" "}
            to export an offline PNG card.
          </p>
        </section>
      </GuideLayout>
    </>
  );
}

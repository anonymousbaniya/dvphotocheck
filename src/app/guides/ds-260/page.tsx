import React from "react";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { FileText } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "DS-260 Immigrant Visa Form Guide for DV Selectees",
  description:
    "Step-by-step DS-260 filing guide for DV Lottery winners: CEAC portal access, Case Number priority, civil document preparation, and interview scheduling.",
  path: "/guides/ds-260",
  type: "article",
  keywords: [
    "ds-260 dv lottery guide",
    "ceac ds-260 login",
    "unlock ds-260 diversity visa",
    "kcc dv selectee processing",
  ],
});

const TOC = [
  { id: "overview", title: "1. What is Form DS-260?" },
  { id: "ceac-login", title: "2. Logging into the CEAC Portal" },
  { id: "timing", title: "3. When Should You Submit Your DS-260?" },
  { id: "family", title: "4. Filing for Derivatives (Spouse & Kids)" },
  { id: "unlocking", title: "5. How to Unlock a Submitted DS-260" },
];

export default function DS260GuidePage() {
  return (
    <GuideLayout
      currentSlug="ds-260"
      title="DS-260 Immigrant Visa Electronic Application Guide"
      subtitle="Walkthrough for DV Lottery selectees filing Form DS-260 with the Kentucky Consular Center (KCC)."
      category="Post-Selection"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#0f172a] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
          <span>Form DS-260 is Your Formal Visa Application</span>
        </p>
        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
          Selection in the DV Lottery does not grant a Green Card automatically. It qualifies you to apply for one of roughly 55,000 available immigrant visas using Form DS-260.
        </p>
      </div>

      <section id="overview" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. What is Form DS-260?
        </h2>
        <p>
          Form DS-260 (Immigrant Visa Electronic Application) is submitted online through the Consular Electronic Application Center (CEAC). It records biographical, residential, education, employment, and security history for every applicant.
        </p>
      </section>

      <section id="ceac-login" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. Accessing the CEAC Portal
        </h2>
        <p>
          Sign in at{" "}
          <a
            href="https://ceac.state.gov/IV"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1d4ed8] underline font-semibold"
          >
            ceac.state.gov/IV
          </a>{" "}
          with:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li><strong>Case Number:</strong> Your 14-character Case Number without spaces (such as <code>2026AF00012345</code>).</li>
          <li><strong>Invoice ID Number:</strong> For DV selectees, your Invoice ID is the Principal Entrant&apos;s <strong>Year of Birth (YYYY)</strong>.</li>
          <li>Select <strong>&quot;Applicant&quot;</strong> as your role and complete the verification step.</li>
        </ul>
      </section>

      <section id="timing" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. When Should You Submit Form DS-260?
        </h2>
        <p>
          The Department of State selects more entrants than the annual 55,000 visa cap, and interviews are scheduled according to regional Case Number rank and KCC processing completion:
        </p>
        <div className="p-4 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] text-xs sm:text-sm space-y-1.5">
          <p className="font-bold text-[#0f172a]">Filing Guidance</p>
          <p className="text-[#334155] leading-relaxed">
            Filing early (May or June) allows KCC time to clear background processing before your Case Number turns current in the Visa Bulletin. Take care to verify every date and address before signing, as errors require unlocking the form.
          </p>
        </div>
      </section>

      <section id="family" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. Derivative Applications (Spouses &amp; Children)
        </h2>
        <p>
          Submit a separate DS-260 for <strong>each family member</strong> immigrating with you. All accompanying family forms must be completed before KCC schedules the interview.
        </p>
        <p>
          If you married or had a child after the October entry window, contact KCC with certified marriage or birth records to add eligible derivatives to your CEAC case.
        </p>
      </section>

      <section id="unlocking" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. How to Unlock a Submitted DS-260
        </h2>
        <p>
          Once signed and submitted, Form DS-260 becomes read-only. To fix a material mistake or update passport details, email KCC (or the embassy if your case was already transferred):
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>Email: <strong>KCCDV@state.gov</strong></li>
          <li>Subject: <code>Case Number: 2026AF00012345 - Unlock DS-260 Request</code></li>
          <li>Include the Principal Applicant&apos;s full name, date of birth, and exact reason for reopening.</li>
        </ul>
      </section>
    </GuideLayout>
  );
}

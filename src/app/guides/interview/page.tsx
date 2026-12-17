import React from "react";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { Award } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "Consular Interview Preparation & Questions for DV Winners",
  description:
    "Guide to the Diversity Visa interview: 2NL appointment letter, typical officer questions, the $330 fee, financial proof, and visa issuance.",
  path: "/guides/interview",
  type: "article",
  keywords: [
    "dv lottery interview questions",
    "second notification letter 2nl",
    "diversity visa $330 fee",
    "dv interview financial proof",
  ],
});

const TOC = [
  { id: "2nl", title: "1. The Second Notification Letter (2NL)" },
  { id: "fee", title: "2. The $330 Visa Fee at the Embassy" },
  { id: "questions", title: "3. Common Consular Officer Questions" },
  { id: "public-charge", title: "4. Financial Self-Sufficiency (Public Charge)" },
  { id: "aftermath", title: "5. After Approval: Traveling to the U.S." },
];

export default function InterviewGuidePage() {
  return (
    <GuideLayout
      currentSlug="interview"
      title="Consular Interview Preparation for DV Selectees"
      subtitle="What to expect at your embassy appointment, common officer questions, and post-approval steps."
      category="Interview Day"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <Award className="w-4 h-4 text-[#059669]" aria-hidden="true" />
          <span>The Final Stage of the Diversity Visa Process</span>
        </p>
        <p className="text-xs sm:text-sm leading-relaxed">
          Most consular interviews last 5 to 15 minutes. The officer reviews original civil documents, verifies high school or work qualifications, confirms derivative relationships, and tests admissibility under U.S. immigration law.
        </p>
      </div>

      <section id="2nl" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. The Second Notification Letter (2NL)
        </h2>
        <p>
          Once your Case Number nears cutoff in the Visa Bulletin and KCC completes processing, you receive an email prompt to log into dvprogram.state.gov. Your updated page displays the <strong>Second Notification Letter (2NL)</strong> with your interview date, time, and embassy address.
        </p>
      </section>

      <section id="fee" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. The $330 Diversity Visa Application Fee
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li><strong>Amount:</strong> $330 USD per applicant (including spouse and each child).</li>
          <li><strong>Payment Method:</strong> Paid strictly at the embassy cashier window (cash USD, local currency, or card depending on post).</li>
          <li><strong>Non-Refundable:</strong> Statutory application fees cannot be refunded if a visa is refused.</li>
        </ul>
      </section>

      <section id="questions" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. Common Consular Officer Questions
        </h2>
        <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white text-xs sm:text-sm">
          {[
            { q: "Where were you born?", a: "Confirms native country of chargeability." },
            { q: "What is your highest level of education?", a: "Verifies 12-year high school curriculum diploma." },
            { q: "What is your occupation?", a: "Cross-checks DS-260 work history and O*NET Job Zone criteria." },
            { q: "When and where did you get married?", a: "Tests bona fide marriage validity, especially marriages after entry." },
            { q: "Where will you live in the United States?", a: "Confirms initial U.S. destination address." },
            { q: "Have you ever been arrested or convicted?", a: "Statutory admissibility verification." },
            { q: "Have you ever overstayed a U.S. visa?", a: "Checks 3-year and 10-year unlawful presence bars." },
          ].map((item) => (
            <div key={item.q} className="p-3.5 sm:p-4">
              <p className="font-bold text-[#0f172a]">{item.q}</p>
              <p className="text-[#475569] text-xs mt-1">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="public-charge" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. Financial Self-Sufficiency &amp; Public Charge
        </h2>
        <p>
          Under INA § 212(a)(4), applicants must show they are unlikely to become a public charge through:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li><strong>Personal Savings:</strong> Recent bank statements showing accessible funds.</li>
          <li><strong>Form I-134 (Declaration of Financial Support):</strong> Optional sponsorship document signed by a U.S. citizen or permanent resident.</li>
          <li><strong>Employment Readiness:</strong> Relevant professional skills or a U.S. job offer.</li>
        </ul>
      </section>

      <section id="aftermath" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. After Visa Approval
        </h2>
        <p>
          If approved, the embassy prints an immigrant visa foil in your passport valid up to your medical exam expiration (typically 6 months). Before entering the United States, pay the <strong>$220 USCIS Immigrant Fee</strong> online so your physical Green Card is issued after arrival.
        </p>
      </section>
    </GuideLayout>
  );
}

import React from "react";
import Link from "next/link";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { Calendar } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "How to Check DV Lottery Results (Entrant Status Check)",
  description:
    "Official guide on checking your Diversity Visa Lottery status on dvprogram.state.gov. Learn how to read your selection letter and recover a lost confirmation number.",
  path: "/guides/check-results",
  type: "article",
  keywords: [
    "entrant status check dv lottery",
    "how to check dv lottery results",
    "recover dv confirmation number",
    "dvprogram.state.gov results",
  ],
});

const TOC = [
  { id: "when", title: "1. When Are Results Released?" },
  { id: "how-to-check", title: "2. How to Check Entrant Status" },
  { id: "reading-letter", title: "3. Reading Your Selection Notification" },
  { id: "lost-number", title: "4. Recovering a Lost Confirmation Number" },
  { id: "confusing-chars", title: "5. Confusing Character Matrix (0 vs O, 1 vs I)" },
];

export default function CheckResultsGuidePage() {
  return (
    <GuideLayout
      currentSlug="check-results"
      title="How to Check Your DV Lottery Results"
      subtitle="Complete walkthrough on using the Entrant Status Check (ESC) portal on dvprogram.state.gov."
      category="Results & Selection"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#059669]" aria-hidden="true" />
          <span>Results Open Annually in May</span>
        </p>
        <p className="text-xs sm:text-sm leading-relaxed">
          Entrant Status Check traditionally opens in <strong>May</strong> for the cycle registered the prior autumn and stays open through <strong>September 30</strong> of the fiscal year. Always verify live opening and closing dates on <strong>dvprogram.state.gov</strong>.
        </p>
      </div>

      <section id="when" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. When Are Results Released?
        </h2>
        <p>
          Results are published on the first Tuesday or Saturday in May (at noon Eastern Time). The official selection list is updated exclusively through the online Entrant Status Check (ESC) on{" "}
          <a
            href="https://dvprogram.state.gov"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1d4ed8] underline font-semibold"
          >
            dvprogram.state.gov
          </a>
          .
        </p>
      </section>

      <section id="how-to-check" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. How to Check Your Entrant Status
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm">
          <li>Visit <strong>dvprogram.state.gov</strong> and click <strong>&quot;Check Status&quot;</strong>.</li>
          <li>Click <strong>&quot;Continue&quot;</strong> on the welcome page.</li>
          <li>Enter your <strong>16-character Confirmation Number</strong> (for example <code>20261A2B3C4D5E6F</code>).</li>
          <li>Enter your <strong>Last / Family Name</strong> only (do not include first or middle names).</li>
          <li>Enter your <strong>Year of Birth</strong> as four digits.</li>
          <li>Complete the visual verification code and click <strong>&quot;Submit&quot;</strong>.</li>
        </ol>
      </section>

      <section id="reading-letter" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. Understanding Your Result Letter
        </h2>
        <div className="space-y-3">
          <div className="p-4 rounded-lg border border-[#a7f3d0] bg-[#ecfdf5]/50">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#065f46] text-white font-bold">
              SELECTED
            </span>
            <h3 className="text-sm font-bold text-[#0f172a] mt-2">
              &quot;You have been randomly selected for further processing in the Diversity Immigrant Visa Program...&quot;
            </h3>
            <p className="text-xs text-[#334155] mt-1 leading-relaxed">
              This letter contains your official <strong>Case Number</strong> (such as <code>2026AS00004521</code>). Save a PDF or printout immediately and proceed to the{" "}
              <Link href="/guides/ds-260" className="text-[#1d4ed8] underline font-semibold">
                DS-260 Guide
              </Link>
              .
            </p>
          </div>

          <div className="p-4 rounded-lg border border-[#ddd8ce] bg-white">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#475569] text-white font-bold">
              NOT SELECTED
            </span>
            <h3 className="text-sm font-bold text-[#0f172a] mt-2">
              &quot;Based on the information provided, the Entry HAS NOT BEEN SELECTED...&quot;
            </h3>
            <p className="text-xs text-[#334155] mt-1 leading-relaxed">
              Your entry was not chosen in the initial drawing. Keep your number saved until September 30 of the fiscal year in case additional selections occur.
            </p>
          </div>
        </div>
      </section>

      <section id="lost-number" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. How to Recover a Lost Confirmation Number
        </h2>
        <p>
          If you misplaced your confirmation number, click <strong>&quot;Forgot Confirmation Number&quot;</strong> on the ESC portal. The system prompts you for:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>Program Year (such as 2026 or 2027)</li>
          <li>Primary Entrant Full Legal Name</li>
          <li>Date of Birth (Month, Day, Year)</li>
          <li>The exact <strong>Email Address</strong> submitted on the entry form</li>
        </ul>
      </section>

      <section id="confusing-chars" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. Common Confusing Characters
        </h2>
        <p>
          Many applicants receive an &quot;Invalid Confirmation Number&quot; error from misreading similar digits and letters:
        </p>
        <div className="overflow-x-auto rounded-lg border border-[#ddd8ce] bg-white text-xs">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#f4f2ec] border-b border-[#ddd8ce] font-bold text-[#0f172a]">
              <tr>
                <th className="p-3">Character Pair</th>
                <th className="p-3">Common Confusion</th>
                <th className="p-3">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ddd8ce] font-mono">
              <tr>
                <td className="p-3 font-bold text-[#1d4ed8]">0 (Zero) vs O (Letter)</td>
                <td className="p-3">Typing digit 0 instead of letter O</td>
                <td className="p-3 font-sans text-[#334155]">Swap 0 and O and retry.</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-[#1d4ed8]">1 (One) vs I (Letter)</td>
                <td className="p-3">Typing uppercase I instead of digit 1</td>
                <td className="p-3 font-sans text-[#334155]">Try both characters if fonts look identical.</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-[#1d4ed8]">8 (Eight) vs B (Letter)</td>
                <td className="p-3">Misreading blurred printouts</td>
                <td className="p-3 font-sans text-[#334155]">Test replacing 8 with B or vice versa.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </GuideLayout>
  );
}

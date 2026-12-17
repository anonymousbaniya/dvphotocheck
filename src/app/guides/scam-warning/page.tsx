import React from "react";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { ShieldAlert } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "Diversity Visa Scam Shield & Fraud Warning",
  description:
    "Protect yourself against Diversity Visa fraud: how to spot fake lottery notification emails, fraudulent wire payment demands, and predatory immigration brokers.",
  path: "/guides/scam-warning",
  type: "article",
  keywords: [
    "dv lottery scam warning",
    "fake green card lottery email",
    "dvprogram.state.gov phishing",
    "diversity visa fraud prevention",
  ],
});

const TOC = [
  { id: "golden-rule", title: "1. The #1 Golden Rule of the DV Lottery" },
  { id: "fake-emails", title: "2. Anatomy of a Fake 'You Won' Email" },
  { id: "phishing-sites", title: "3. Spotting Phony .com & .org Websites" },
  { id: "unscrupulous-agents", title: "4. The Hostage Confirmation Number Scam" },
  { id: "reporting", title: "5. How to Report Fraud to the U.S. Government" },
];

export default function ScamWarningGuidePage() {
  return (
    <GuideLayout
      currentSlug="scam-warning"
      title="Diversity Visa Scam Shield & Fraud Defense"
      subtitle="How to protect your money, identity, and entry from phishing scams and predatory brokers."
      category="Fraud Defense"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>The U.S. Government Never Sends Selection Emails</span>
        </p>
        <p className="text-xs sm:text-sm leading-relaxed">
          The Department of State never contacts entrants by email, SMS, phone, or postal letter to announce lottery selection. Any message claiming you won and requesting money is fraudulent.
        </p>
      </div>

      <section id="golden-rule" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. The #1 Golden Rule of the DV Program
        </h2>
        <p>
          The only official way to check if your entry was selected is to visit:
        </p>
        <div className="p-4 rounded-lg bg-[#0f172a] border border-[#334155] text-center font-mono">
          <a
            href="https://dvprogram.state.gov"
            target="_blank"
            rel="noopener noreferrer"
            className="text-base sm:text-lg font-bold text-[#93c5fd] hover:underline"
          >
            https://dvprogram.state.gov
          </a>
        </div>
        <p>
          Check your status yourself each May using your 16-character confirmation number.
        </p>
      </section>

      <section id="fake-emails" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. Anatomy of a Fake &quot;You Won&quot; Email
        </h2>
        <div className="divide-y divide-[#fecdd3] border border-[#fecdd3] rounded-lg bg-[#fff1f2]/40">
          {[
            {
              flag: "Sent from Non-.gov Domains",
              example: "From: usa-state-dept@gmail.com or uscis@dvlottery-gov.org",
              expl: "Official U.S. government email addresses strictly end in .gov.",
            },
            {
              flag: "Demands Wire Transfers or Gift Cards",
              example: "Instructions to send $880 via Western Union, MoneyGram, or crypto",
              expl: "The State Department never accepts wire transfers. The $330 visa fee is paid only in person at the embassy on interview day.",
            },
            {
              flag: "48-Hour Payment Ultimatum",
              example: "'Your visa will be cancelled unless wired within 48 hours'",
              expl: "Artificial urgency pressures victims to send funds before verifying on dvprogram.state.gov.",
            },
          ].map((item, idx) => (
            <div key={item.flag} className="p-4 space-y-1">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#9f1239] text-white font-mono uppercase">
                Red Flag 0{idx + 1}
              </span>
              <h3 className="text-sm font-bold text-[#0f172a] pt-1">{item.flag}</h3>
              <p className="text-xs font-mono text-[#9f1239]">{item.example}</p>
              <p className="text-xs text-[#334155] pt-0.5 leading-relaxed">{item.expl}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="phishing-sites" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. Phony .com and .org Entry Sites
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>Third-party sites charging $50 to $250 often submit duplicate or late entries that cause disqualification.</li>
          <li>Some sites collect credit card numbers without ever filing an official entry.</li>
        </ul>
      </section>

      <section id="unscrupulous-agents" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. The &quot;Hostage Confirmation Number&quot; Extortion
        </h2>
        <p>
          Some brokers offer to submit entries for free, then withhold the 16-character confirmation code and demand thousands of dollars if your entry is selected in May.
        </p>
        <div className="p-4 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] text-xs sm:text-sm font-semibold text-[#0f172a]">
          Submit your own entry directly on dvprogram.state.gov so your confirmation code stays in your control.
        </div>
      </section>

      <section id="reporting" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. Reporting Fraud
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>Report fraud attempts to the Federal Trade Commission at <strong>reportfraud.ftc.gov</strong>.</li>
          <li>File cybercrime complaints with the FBI IC3 at <strong>ic3.gov</strong>.</li>
        </ul>
      </section>
    </GuideLayout>
  );
}

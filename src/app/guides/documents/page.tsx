import React from "react";
import Link from "next/link";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { CheckCircle2, FileText, Printer } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "Civil Documents & Evidence Checklist for DV Selectees",
  description:
    "Complete list of required civil documents for Diversity Visa winners: police certificates, birth certificates, certified translations, medical exam records, and 2x2 passport photos.",
  path: "/guides/documents",
  type: "article",
  keywords: [
    "dv selectee civil documents",
    "diversity visa police certificate",
    "dv lottery birth certificate translation",
    "dv interview 2x2 photos",
  ],
});

const TOC = [
  { id: "core-documents", title: "1. Core Personal Civil Documents" },
  { id: "police-certificates", title: "2. Police Clearance Certificate Rules" },
  { id: "translations", title: "3. Certified English Translation Standards" },
  { id: "photos", title: '4. Physical 2x2" Photographs (4x6 Print Sheet)' },
  { id: "medical", title: "5. Immigrant Medical Exam Guidelines" },
];

export default function DocumentsGuidePage() {
  return (
    <GuideLayout
      currentSlug="documents"
      title="Civil Documents & Evidence Checklist for Selectees"
      subtitle="Documentation required by the U.S. Embassy for your immigrant visa interview."
      category="Document Gathering"
      toc={TOC}
    >
      <div className="p-5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#0f172a] text-sm space-y-2">
        <p className="font-bold flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
          <span>Original Documents Required at the Interview</span>
        </p>
        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
          Bring both the <strong>original</strong> and a <strong>photocopy</strong> of each required civil document for every visa applicant. Consular officers inspect and return original civil records.
        </p>
      </div>

      <section id="core-documents" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          1. Core Personal Civil Documents
        </h2>
        <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white">
          {[
            {
              title: "Birth Certificates",
              desc: "Original long-form government birth certificate showing applicant name, date and place of birth, and both parents' full legal names.",
            },
            {
              title: "Passports",
              desc: "Valid unexpired international passport with at least 6 months validity beyond intended U.S. entry for each family member.",
            },
            {
              title: "Marriage & Divorce Certificates",
              desc: "Original civil marriage certificate if married, plus certified termination records (divorce decrees, death certificates, or annulments) for prior marriages.",
            },
            {
              title: "Military Records",
              desc: "Certified military service record detailing service and discharge conduct if you served in any country's armed forces.",
            },
            {
              title: "Court & Prison Records",
              desc: "Certified court records showing charge, disposition, and sentence for any arrest or conviction, even if expunged or pardoned.",
            },
          ].map((doc) => (
            <div key={doc.title} className="p-4 space-y-1">
              <h3 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                <span>{doc.title}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed pl-6">
                {doc.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="police-certificates" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          2. Police Clearance Certificate Rules (9 FAM 502.6)
        </h2>
        <p>
          Every applicant aged <strong>16 years or older</strong> must provide police clearance certificates from:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li><strong>Country of Nationality:</strong> If you lived there for at least 6 months at any time.</li>
          <li><strong>Country of Current Residence:</strong> If you have lived there for 6 months or more.</li>
          <li><strong>Any Other Country:</strong> Where you resided for <strong>12 months or more</strong> since turning 16.</li>
          <li><strong>Any Location Where Arrested:</strong> Regardless of duration or case outcome.</li>
        </ul>
        <p className="text-xs text-[#475569]">
          U.S. police certificates are not required from applicants; FBI background checks are run directly.
        </p>
      </section>

      <section id="translations" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          3. Certified English Translation Standards
        </h2>
        <p>
          Civil documents not written in English or the official language of the country where the embassy interview occurs must include a certified translation:
        </p>
        <div className="p-4 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] text-xs sm:text-sm space-y-2">
          <p className="font-bold text-[#0f172a]">Required Certification Statement</p>
          <div className="p-3 rounded-md bg-white border border-[#ddd8ce] font-mono text-xs text-[#334155]">
            &quot;I [Translator Name] certify that I am fluent in English and [Foreign Language], and that this is a true and accurate translation of the attached document to the best of my ability.&quot;
            <br />
            Signature, Date, and Contact Information
          </div>
        </div>
      </section>

      <section id="photos" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          4. Physical 2x2&quot; Photographs for the Interview
        </h2>
        <p>
          Each applicant must bring <strong>two identical physical 2×2 inch (51×51 mm)</strong> prints taken within the last 6 months against a plain white background without eyeglasses.
        </p>
        <div className="p-5 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#0f172a]">Generate Interview 4×6 Print Sheet</h3>
            <p className="text-xs text-[#334155] mt-0.5">
              Arranges 6 compliant 2×2&quot; photos on a 300 DPI sheet with cut marks for printing.
            </p>
          </div>
          <Link
            href="/crop"
            className="px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Open Crop Studio</span>
          </Link>
        </div>
      </section>

      <section id="medical" className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
          5. Immigrant Medical Examination
        </h2>
        <p>
          Before your consular interview, every applicant must complete an immigrant medical examination with an <strong>embassy-authorized panel physician</strong>:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm">
          <li>Medical history review, physical exam, and chest X-ray (tuberculosis screening).</li>
          <li>Blood tests for communicable diseases.</li>
          <li>Required CDC vaccinations.</li>
        </ul>
        <p className="text-xs text-[#475569]">
          The clinic either provides a sealed medical envelope (do not open it) or transmits results electronically via eMedical.
        </p>
      </section>
    </GuideLayout>
  );
}

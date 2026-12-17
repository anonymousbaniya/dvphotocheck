import React from "react";
import { GuideLayout } from "@/components/guides/GuideLayout";
import { buildRouteMetadata } from "@/lib/seo/metadata";
import { AlertTriangle } from "lucide-react";

export const metadata = buildRouteMetadata({
  title: "Official DV Lottery Photo Requirements & Biometric Specs",
  description:
    "Official U.S. Department of State photo requirements for Diversity Visa (Green Card Lottery): 600x600 px to 1200x1200 px dimensions, 50% to 69% head height, eye level band, and white background rules.",
  path: "/guides/photo-requirements",
  type: "article",
  keywords: [
    "dv lottery photo requirements",
    "600x600 dv photo specifications",
    "22 cfr 42.33 photo rules",
    "diversity visa photo eye height",
  ],
});

const TOC = [
  { id: "dimensions", title: "1. Dimensions, Format & File Size" },
  { id: "biometrics", title: "2. Head Height & Eye Level Geometry" },
  { id: "background", title: "3. Background Color & Lighting Rules" },
  { id: "disqualifications", title: "4. Common Rejection Reasons" },
  { id: "infants", title: "5. Child & Infant Photo Rules" },
  { id: "faq", title: "6. Frequently Asked Questions" },
];

export default function PhotoRequirementsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What are the exact dimensions for a DV Lottery photo?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The photo must be a square aspect ratio (1:1), minimum 600x600 pixels, maximum 1200x1200 pixels, in JPEG format under 240 KB (245,760 bytes).",
        },
      },
      {
        "@type": "Question",
        name: "Are eyeglasses allowed in Diversity Visa photos?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Since November 1, 2016, eyeglasses are strictly prohibited in U.S. visa photos under Department of State regulations.",
        },
      },
      {
        "@type": "Question",
        name: "Can I use last year's photo for my new DV application?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Photos must be taken within the last 6 months to reflect your current appearance.",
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
        currentSlug="photo-requirements"
        title="Official U.S. Diversity Visa Photo Specifications"
        subtitle="Technical file rules and biometric placement ratios required to pass automated Department of State validation."
        category="Technical Specs"
        toc={TOC}
      >
        <div className="p-5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#0f172a] text-sm space-y-2">
          <p className="font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
            <span>Automated Photo Screening at Submission</span>
          </p>
          <p className="leading-relaxed text-xs sm:text-sm text-[#334155]">
            Entries that fail pixel dimensions, file size, head ratios, background lighting, or the eyeglass ban are flagged by automated consular screening before interview consideration.
          </p>
        </div>

        <section id="dimensions" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            1. Dimensions, Format &amp; File Size Specifications
          </h2>
          <p>
            Per <strong>22 C.F.R. § 42.33</strong>, your digital image file must satisfy these container properties:
          </p>

          <div className="overflow-x-auto rounded-lg border border-[#ddd8ce] bg-white">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-[#f4f2ec] border-b border-[#ddd8ce] font-bold text-[#0f172a]">
                <tr>
                  <th className="p-3 sm:p-4">Parameter</th>
                  <th className="p-3 sm:p-4">Official Requirement</th>
                  <th className="p-3 sm:p-4">Target Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ddd8ce]">
                <tr>
                  <td className="p-3 sm:p-4 font-semibold text-[#0f172a]">Dimensions</td>
                  <td className="p-3 sm:p-4 font-mono text-xs">600 × 600 px to 1200 × 1200 px</td>
                  <td className="p-3 sm:p-4 text-[#065f46] font-mono text-xs font-bold">600 × 600 px</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-semibold text-[#0f172a]">Aspect Ratio</td>
                  <td className="p-3 sm:p-4 font-mono text-xs">1:1 (Exact square)</td>
                  <td className="p-3 sm:p-4 text-[#065f46] font-mono text-xs font-bold">1.000 (1:1)</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-semibold text-[#0f172a]">File Format</td>
                  <td className="p-3 sm:p-4 font-mono text-xs">JPEG (.jpg / .jpeg)</td>
                  <td className="p-3 sm:p-4 text-[#065f46] font-mono text-xs font-bold">Baseline sRGB JPEG</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-semibold text-[#0f172a]">Maximum Size</td>
                  <td className="p-3 sm:p-4 font-mono text-xs">&le; 240 KB (245,760 bytes)</td>
                  <td className="p-3 sm:p-4 text-[#065f46] font-mono text-xs font-bold">150 to 230 KB</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-semibold text-[#0f172a]">Color Depth</td>
                  <td className="p-3 sm:p-4 font-mono text-xs">24-bit RGB (8 bits/channel)</td>
                  <td className="p-3 sm:p-4 text-[#065f46] font-mono text-xs font-bold">sRGB (No grayscale)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="biometrics" className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            2. Biometric Head Height &amp; Eye Level Geometry
          </h2>
          <p>
            The U.S. Department of State enforces exact vertical proportions across the square frame:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-white border border-[#ddd8ce] space-y-2">
              <span className="text-xs font-mono text-[#1d4ed8] font-bold block">HEAD HEIGHT RATIO</span>
              <p className="text-2xl font-bold font-mono text-[#0f172a]">50% to 69%</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                Measured from chin bottom to crown/hair top. On a 600×600 px canvas, this spans <strong>300 px to 414 px</strong> (target 357 px / 59.5%).
              </p>
            </div>

            <div className="p-5 rounded-lg bg-white border border-[#ddd8ce] space-y-2">
              <span className="text-xs font-mono text-[#0369a1] font-bold block">EYE LEVEL HEIGHT</span>
              <p className="text-2xl font-bold font-mono text-[#0f172a]">56% to 69%</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                Measured from the <strong>bottom edge</strong> up to the pupil line: <strong>336 px to 414 px</strong> from bottom (Y = 186 to 264 px from top).
              </p>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-[#0f172a] border border-[#334155] text-center">
            <div className="max-w-xs mx-auto aspect-square relative rounded-sm bg-black overflow-hidden border border-[#334155]">
              <svg className="w-full h-full" viewBox="0 0 600 600" aria-label="600 by 600 biometric zoning coordinate grid">
                <rect x="0" y="30" width="600" height="90" fill="#10B981" fillOpacity="0.14" stroke="#34D399" strokeWidth="2" strokeDasharray="6 6" />
                <text x="20" y="55" fill="#34D399" fontSize="16" fontWeight="bold" fontFamily="monospace">CROWN ZONE (50% - 69%)</text>

                <rect x="0" y="186" width="600" height="78" fill="#06B6D4" fillOpacity="0.2" stroke="#22D3EE" strokeWidth="2" />
                <text x="20" y="210" fill="#22D3EE" fontSize="16" fontWeight="bold" fontFamily="monospace">EYE LEVEL (56% - 69%)</text>

                <line x1="0" y1="387" x2="600" y2="387" stroke="#34D399" strokeWidth="2" strokeDasharray="6 6" />
                <text x="20" y="415" fill="#34D399" fontSize="16" fontWeight="bold" fontFamily="monospace">CHIN LINE (357 PX HEIGHT)</text>

                <ellipse cx="300" cy="225" rx="130" ry="175" fill="none" stroke="#60A5FA" strokeWidth="2" strokeDasharray="8 6" opacity="0.75" />
              </svg>
            </div>
            <p className="text-xs text-[#cbd5e1] mt-3 font-mono">
              600×600 Biometric Zoning Coordinate Grid
            </p>
          </div>
        </section>

        <section id="background" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            3. Background Color, Plainness &amp; Lighting Rules
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            <li><strong>No Background Shadows:</strong> Stand 3 to 4 feet in front of a plain white wall to eliminate cast head or shoulder shadows.</li>
            <li><strong>No Objects or Patterns:</strong> Door frames, curtains, wallpaper, or textures are not permitted.</li>
            <li><strong>Balanced Lighting:</strong> Illuminate both sides of the face evenly without harsh side shadows.</li>
          </ul>
        </section>

        <section id="disqualifications" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            4. Top 5 Reasons Photos Are Rejected
          </h2>

          <div className="divide-y divide-[#fecdd3] border border-[#fecdd3] rounded-lg bg-[#fff1f2]/40">
            {[
              {
                title: "1. Wearing Eyeglasses (Banned Since 2016)",
                desc: "Even clear prescription lenses or anti-glare frames are prohibited.",
              },
              {
                title: "2. Reusing Last Year's Photo",
                desc: "Photos must be taken within the past 6 months to reflect your current appearance.",
              },
              {
                title: "3. Digital Cutout Halos or Retouching",
                desc: "Digitally cutting out a background or airbrushing facial features triggers fraud rejection.",
              },
              {
                title: "4. Head Size Out of 50% to 69% Bounds",
                desc: "Heads framed too closely or too far away fail automated geometric checks.",
              },
              {
                title: "5. Head Tilt or Turned Gaze",
                desc: "Head must face directly forward with roll near 0 degrees and neutral expression.",
              },
            ].map((item) => (
              <div key={item.title} className="p-4 flex items-start gap-3">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-sm bg-[#9f1239] text-white shrink-0 mt-0.5">
                  FAIL
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#0f172a]">{item.title}</h3>
                  <p className="text-xs text-[#334155] mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="infants" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            5. Infant &amp; Child Photo Guidelines
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li>No other person (including parent hands or toys) may appear in the frame.</li>
            <li>Infants unable to sit may lie on a plain white sheet or sit in a car seat draped with a plain white sheet.</li>
            <li>Eyes should be open and facing the lens (slight open mouth is tolerated for infants under 1 year).</li>
          </ul>
        </section>

        <section id="faq" className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            6. Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white">
            <div className="p-4">
              <h3 className="text-sm font-bold text-[#0f172a]">Can I take the photo on a smartphone?</h3>
              <p className="text-xs sm:text-sm text-[#334155] mt-1">
                Yes. Modern smartphone cameras exceed 600×600 pixels; stand in front of an evenly lit plain white wall and crop with DVPhotoCheck.
              </p>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-bold text-[#0f172a]">What clothing is permitted?</h3>
              <p className="text-xs sm:text-sm text-[#334155] mt-1">
                Normal everyday attire. Uniforms are prohibited; daily religious head coverings are allowed if your full face from hairline to chin remains visible.
              </p>
            </div>
          </div>
        </section>
      </GuideLayout>
    </>
  );
}

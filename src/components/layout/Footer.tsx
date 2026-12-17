import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#ddd8ce] bg-[#f4f2ec] text-[#334155] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[#ddd8ce]">
          {/* Colophon & Independence Notice */}
          <div className="lg:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-sm text-[#0f172a]">
              <span className="relative w-6 h-6 rounded-sm overflow-hidden bg-[#0f172a] inline-flex items-center justify-center shrink-0 border border-[#ddd8ce]">
                <Image
                  src="/icon-192.png"
                  alt="DVPhotoCheck emblem"
                  width={24}
                  height={24}
                  className="w-full h-full object-cover"
                />
              </span>
              <span>
                DVPhotoCheck <span className="font-mono font-medium text-[#475569]">(dvphotocheck.tech)</span>
              </span>
            </Link>
            <p className="text-xs text-[#334155] max-w-md leading-relaxed">
              Browser-based Diversity Visa photo calibration, 12-point biometric validation, and applicant records. All image processing and Web Crypto encryption execute strictly inside your local browser memory.
            </p>
            <p className="text-xs text-[#475569] max-w-md leading-relaxed">
              Independent utility built against public U.S. Department of State specifications (22 C.F.R. § 42.33). Not affiliated with, endorsed by, or connected to the U.S. Government.
            </p>
          </div>

          {/* Asymmetrical Link Index */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
                Workbenches
              </h2>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Photo Lab
                  </Link>
                </li>
                <li>
                  <Link href="/crop" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Crop Studio
                  </Link>
                </li>
                <li>
                  <Link href="/checker" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    12-Point Audit
                  </Link>
                </li>
                <li>
                  <Link href="/eligibility" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Eligibility Wizard
                  </Link>
                </li>
                <li>
                  <Link href="/checklist" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Entry Checklist
                  </Link>
                </li>
                <li>
                  <Link href="/vault" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Confirmation Vault
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
                Applicant Guides
              </h2>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/guides/photo-requirements" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Photo Specifications
                  </Link>
                </li>
                <li>
                  <Link href="/guides/how-to-apply" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    How to Apply
                  </Link>
                </li>
                <li>
                  <Link href="/guides/check-results" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Checking Results
                  </Link>
                </li>
                <li>
                  <Link href="/guides/ds-260" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    DS-260 Visa Guide
                  </Link>
                </li>
                <li>
                  <Link href="/guides/scam-warning" className="inline-flex items-center min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors">
                    Scam Warnings
                  </Link>
                </li>
                <li>
                  <Link href="/guides" className="inline-flex items-center min-h-[32px] font-semibold text-[#1d4ed8] hover:underline">
                    All 8 Guides
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-2.5">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
                Official Portals
              </h2>
              <ul className="space-y-1.5">
                <li>
                  <a
                    href="https://dvprogram.state.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors"
                  >
                    <span>DV Program Portal</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors"
                  >
                    <span>State Dept. Photo Rules</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://tsg.phototool.state.gov/photo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[32px] text-[#334155] hover:text-[#1d4ed8] transition-colors"
                  >
                    <span>Official Photo Tool</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-[#475569]">
          <p>&copy; {new Date().getFullYear()} DVPhotoCheck (dvphotocheck.tech). All processing occurs locally in browser RAM.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
            <Link href="/about" className="hover:text-[#1d4ed8] transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-[#1d4ed8] transition-colors">
              Privacy
            </Link>
            <Link href="/contact" className="hover:text-[#1d4ed8] transition-colors">
              Contact
            </Link>
            <a href="/llms.txt" className="hover:text-[#1d4ed8] transition-colors">
              llms.txt
            </a>
            <span>22 C.F.R. § 42.33</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

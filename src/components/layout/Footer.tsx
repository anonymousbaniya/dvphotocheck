import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-[#dfdbd0] bg-[#ede9df] text-[#3d434e] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[#dfdbd0]">
          <div className="lg:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 font-semibold text-sm text-[#14171d]">
              <BrandMark size={24} />
              <span>
                DVPhotoCheck{" "}
                <span className="font-mono font-normal text-[#5c626e]">dvphotocheck.tech</span>
              </span>
            </Link>
            <p className="text-xs text-[#3d434e] max-w-md leading-relaxed">
              Free browser-based DV photo check, 600×600 framing studio, 13-point compliance audit with eyeglasses detection, and applicant toolkit. Images and confirmation codes stay inside local browser memory.
            </p>
            <p className="text-xs text-[#5c626e] max-w-md leading-relaxed">
              Independent utility built against public U.S. Department of State specifications (22 C.F.R. § 42.33). Not affiliated with or endorsed by the U.S. Government.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[#14171d]">
                Photo tools
              </h2>
              <ul className="space-y-1">
                <li>
                  <Link href="/" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    DV photo check lab
                  </Link>
                </li>
                <li>
                  <Link href="/crop" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    600×600 crop studio
                  </Link>
                </li>
                <li>
                  <Link href="/checker" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    13-point photo audit
                  </Link>
                </li>
                <li>
                  <Link href="/eligibility" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Eligibility calculator
                  </Link>
                </li>
                <li>
                  <Link href="/checklist" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Entry checklist
                  </Link>
                </li>
                <li>
                  <Link href="/vault" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Confirmation vault
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[#14171d]">
                Applicant guides
              </h2>
              <ul className="space-y-1">
                <li>
                  <Link href="/guides/photo-requirements" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Photo specifications
                  </Link>
                </li>
                <li>
                  <Link href="/guides/how-to-apply" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    How to apply
                  </Link>
                </li>
                <li>
                  <Link href="/guides/check-results" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Checking results
                  </Link>
                </li>
                <li>
                  <Link href="/guides/ds-260" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    DS-260 visa guide
                  </Link>
                </li>
                <li>
                  <Link href="/guides/scam-warning" className="inline-flex items-center min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors">
                    Scam warnings
                  </Link>
                </li>
                <li>
                  <Link href="/guides" className="inline-flex items-center min-h-[32px] font-medium text-[#1b43a8] hover:underline">
                    All 8 guides
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-2.5">
              <h2 className="text-xs font-semibold text-[#14171d]">
                Official portals
              </h2>
              <ul className="space-y-1">
                <li>
                  <a
                    href="https://dvprogram.state.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors"
                  >
                    <span>DV Program portal</span>
                    <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors"
                  >
                    <span>State Dept. photo rules</span>
                    <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://tsg.phototool.state.gov/photo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[32px] text-[#3d434e] hover:text-[#1b43a8] transition-colors"
                  >
                    <span>Official photo tool</span>
                    <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-[#5c626e]">
          <p>&copy; {new Date().getFullYear()} DVPhotoCheck (dvphotocheck.tech). Zero bytes of your photos leave your browser.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
            <Link href="/about" className="hover:text-[#1b43a8] transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-[#1b43a8] transition-colors">
              Privacy
            </Link>
            <Link href="/contact" className="hover:text-[#1b43a8] transition-colors">
              Contact
            </Link>
            <a href="/llms.txt" className="hover:text-[#1b43a8] transition-colors">
              llms.txt
            </a>
            <span>22 C.F.R. § 42.33</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

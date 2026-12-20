import React from "react";
import Link from "next/link";
import { CropStudioClient } from "@/components/tools/CropStudioClient";

export default function CropStudioPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      <CropStudioClient />

      <section aria-labelledby="crop-guide-heading" className="pt-10 border-t border-[#dfdbd0] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 id="crop-guide-heading" className="font-editorial text-3xl text-[#14171d] tracking-[-0.02em]">
            How to resize a DV Lottery photo to 600×600 under 240 KB
          </h2>
          <p className="text-sm text-[#3d434e] leading-relaxed">
            Upload a smartphone portrait (JPEG, PNG, WebP, or HEIC), click Auto-align to level eye tilt and frame head height near 59.5%, then verify no eyeglasses warning appears before exporting a metadata-free JPEG strictly under 240 KB.
          </p>
          <p className="text-xs text-[#5c626e] leading-relaxed">
            Already have a 600×600 image?{" "}
            <Link href="/checker" className="text-[#1b43a8] font-medium hover:underline">
              Run the 13-point DV photo check audit
            </Link>{" "}
            to inspect headers, lighting symmetry, shadows, and glasses before submitting on dvprogram.state.gov.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#dfdbd0] border border-[#dfdbd0] rounded-xl bg-white">
          <div className="p-5 space-y-1">
            <h3 className="text-sm font-semibold text-[#14171d]">Exact square geometry (50% to 69% head height)</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              On a 600×600 px export, head height from chin to top of hair stays between 300 px and 414 px while pupils land between 336 px and 414 px from the bottom border.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <h3 className="text-sm font-semibold text-[#14171d]">Automatic eyeglasses warning during alignment</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Crop Studio runs the client-side eyeglasses detector when a portrait is loaded or auto-aligned so frames, wire rims, tinted lenses, and glare are flagged before download.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <h3 className="text-sm font-semibold text-[#14171d]">4×6 interview print sheet &amp; family ZIP packager</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Export a 1800×1200 px (300 DPI) 4×6 inch sheet containing six 2×2 inch prints for your consular interview, or bundle Principal, Spouse, and Child photos into one ZIP archive.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

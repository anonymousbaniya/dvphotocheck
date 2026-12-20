import React from "react";
import Link from "next/link";
import { CheckerClient } from "@/components/tools/CheckerClient";

export default function CheckerPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      <CheckerClient />

      {/* Server-rendered SEO & AEO Guide for "dv photo check" / "dv lottery photo checker" */}
      <section aria-labelledby="checker-guide-heading" className="pt-10 border-t border-[#dfdbd0] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 id="checker-guide-heading" className="font-editorial text-3xl text-[#14171d] tracking-[-0.02em]">
            What this DV photo check catches
          </h2>
          <p className="text-sm text-[#3d434e] leading-relaxed">
            Most applicants resize their portrait to 600×600 pixels and assume it will pass the U.S. Diversity Visa portal. Our 13-point validator inspects the hidden rejection triggers that simple resizers miss, including JPEG file signatures, wall shadows, head-to-frame ratios, and eyeglasses.
          </p>
          <p className="text-xs text-[#5c626e] leading-relaxed">
            Need to fix a failing crop or compress an image below 240 KB?{" "}
            <Link href="/crop" className="text-[#1b43a8] font-medium hover:underline">
              Open Crop Studio
            </Link>{" "}
            or review the full{" "}
            <Link href="/guides/photo-requirements" className="text-[#1b43a8] font-medium hover:underline">
              22 C.F.R. § 42.33 photo specification guide
            </Link>
            .
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl border border-[#dfdbd0] bg-white space-y-1.5">
            <h3 className="text-sm font-semibold text-[#14171d]">Eyeglasses &amp; glare check</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Scans a rotation-leveled eye patch around the nose bridge, outer temple arms, lower lens rims, iris lighting, and specular reflections to flag glasses, wire frames, and tinted lenses.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-[#dfdbd0] bg-white space-y-1.5">
            <h3 className="text-sm font-semibold text-[#14171d]">True JPEG &amp; 240 KB limit</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Reads binary magic bytes (FF D8 FF) to catch PNG or WebP files renamed to .jpg and flags files above 245,760 bytes or under 15 KB.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-[#dfdbd0] bg-white space-y-1.5">
            <h3 className="text-sm font-semibold text-[#14171d]">Head &amp; eye geometry</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Measures crown-to-chin height (50% to 69%), pupil distance from the bottom border (56% to 69%), horizontal centering, and roll/pitch/yaw angles.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-[#dfdbd0] bg-white space-y-1.5">
            <h3 className="text-sm font-semibold text-[#14171d]">Background &amp; EXIF strip</h3>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Highlights dark or tinted wall corners with red overlays, measures cheek lighting balance, flags old EXIF dates, and strips editing metadata locally.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

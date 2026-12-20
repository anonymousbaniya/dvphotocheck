import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Free browser-based 13-point DV photo check and compliance validator. Checks 600×600 px dimensions, 240 KB JPEG headers, head height, eye level, white background, lighting symmetry, and eyeglasses.";

export const metadata = buildRouteMetadata({
  title: "13-Point DV Photo Check & Eyeglasses Validator",
  description: ROUTE_DESCRIPTION,
  path: "/checker",
  keywords: [
    "dv photo check",
    "dv lottery photo checker",
    "dv photo glasses check",
    "dv photo validator",
    "22 CFR 42.33 photo check",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck 13-Point DV Photo Checker",
  description: ROUTE_DESCRIPTION,
  path: "/checker",
  breadcrumbName: "13-Point Photo Audit",
  applicationCategory: "UtilityApplication",
  featureList: [
    "Automatic eyeglasses, frame, tint, and glare warning (CHK-13)",
    "Exact 600x600 px to 1200x1200 px check",
    "Head ratio 50% to 69% and eye level 56% to 69% verification",
    "240 KB JPEG magic byte and shadow audit",
    "1-click local EXIF metadata stripping",
  ],
});

export default function CheckerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}

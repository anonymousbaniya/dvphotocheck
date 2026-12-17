import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Free client-side 12-point biometric and technical validator for U.S. Diversity Visa photos. Audits 600x600 px dimensions, head ratio, eye level band, lighting symmetry, and JPEG headers.";

export const metadata = buildRouteMetadata({
  title: "12-Point DV Photo Compliance Checker",
  description: ROUTE_DESCRIPTION,
  path: "/checker",
  keywords: [
    "dv photo check",
    "dv lottery photo checker",
    "dv photo validator",
    "22 CFR 42.33 photo check",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck 12-Point Compliance Checker",
  description: ROUTE_DESCRIPTION,
  path: "/checker",
  breadcrumbName: "Photo Checker",
  applicationCategory: "UtilityApplication",
  featureList: [
    "Exact 600x600 px to 1200x1200 px check",
    "Head ratio 50% to 69% verification",
    "Eye level 56% to 69% check",
    "240 KB JPEG header and lighting audit",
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

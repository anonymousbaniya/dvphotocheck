import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Check U.S. Diversity Visa eligibility by country of birth, spouse or parent cross-chargeability rules under INA 202(b), and U.S. Department of Labor O*NET Job Zone experience criteria.";

export const metadata = buildRouteMetadata({
  title: "DV Lottery Eligibility & Nativity Calculator",
  description: ROUTE_DESCRIPTION,
  path: "/eligibility",
  keywords: [
    "dv lottery eligibility checker",
    "dv lottery eligible countries",
    "cross chargeability dv lottery",
    "o-net job zone 4 dv lottery",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck Eligibility & Nativity Calculator",
  description: ROUTE_DESCRIPTION,
  path: "/eligibility",
  breadcrumbName: "Eligibility",
  applicationCategory: "UtilityApplication",
  featureList: [
    "Country of birth eligibility lookup",
    "Spouse and parent cross-chargeability rules",
    "Education and O*NET Job Zone verification",
  ],
});

export default function EligibilityLayout({ children }: { children: React.ReactNode }) {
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

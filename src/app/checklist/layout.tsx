import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Interactive step-by-step checklist for Diversity Visa applicants covering biometric photo capture, entry submission, Entrant Status Check, DS-260 filing, and consular interview preparation.";

export const metadata = buildRouteMetadata({
  title: "DV Entry & Post-Selection Checklist",
  description: ROUTE_DESCRIPTION,
  path: "/checklist",
  keywords: [
    "dv lottery checklist",
    "dv entry checklist",
    "ds-260 document checklist",
    "diversity visa interview checklist",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck Entry & Selectee Checklist",
  description: ROUTE_DESCRIPTION,
  path: "/checklist",
  breadcrumbName: "Checklist",
  applicationCategory: "ProductivityApplication",
  featureList: [
    "Pre-entry photo and registration checks",
    "Entrant Status Check tracking",
    "DS-260 and interview document readiness",
  ],
});

export default function ChecklistLayout({ children }: { children: React.ReactNode }) {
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

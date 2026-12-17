import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Local AES-GCM encrypted vault for 16-character DV Lottery confirmation numbers stored in browser storage, with offline PNG backup credential card export.";

export const metadata = buildRouteMetadata({
  title: "Encrypted DV Confirmation Number Vault",
  description: ROUTE_DESCRIPTION,
  path: "/vault",
  keywords: [
    "dv confirmation number vault",
    "dv lottery confirmation backup",
    "entrant status check backup",
    "aes-gcm confirmation storage",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck Encrypted Confirmation Vault",
  description: ROUTE_DESCRIPTION,
  path: "/vault",
  breadcrumbName: "Confirmation Vault",
  applicationCategory: "SecurityApplication",
  featureList: [
    "Local Web Crypto AES-GCM encryption",
    "16-character confirmation number backup",
    "Offline PNG credential card export",
  ],
});

export default function VaultLayout({ children }: { children: React.ReactNode }) {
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

import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Client-side MediaPipe photo cropper for U.S. Diversity Visa photos. Levels head tilt, scales head height to 59.5%, sets a white #FFFFFF background, and exports 600x600 px JPEG under 240 KB.";

export const metadata = buildRouteMetadata({
  title: "Biometric DV Photo Cropper & 4x6 Print Studio",
  description: ROUTE_DESCRIPTION,
  path: "/crop",
  keywords: [
    "dv lottery photo cropper",
    "600x600 dv lottery photo tool",
    "green card photo resize",
    "dv photo 4x6 print sheet",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck Biometric Photo Cropper & Studio",
  description: ROUTE_DESCRIPTION,
  path: "/crop",
  breadcrumbName: "Photo Cropper",
  applicationCategory: "DesignApplication",
  featureList: [
    "600x600 px JPEG export under 240 KB",
    "MediaPipe facial landmark alignment",
    "Head height 50% to 69% normalization",
    "4x6 printable sheet generator",
  ],
});

export default function CropLayout({ children }: { children: React.ReactNode }) {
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

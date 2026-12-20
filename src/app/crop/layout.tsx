import { buildRouteMetadata, buildWebAppGraphJsonLd } from "@/lib/seo/metadata";

const ROUTE_DESCRIPTION =
  "Free browser-based DV photo cropper and 600×600 resize tool. Levels head tilt, fits head height to 59.5%, checks for eyeglasses, exports JPEG under 240 KB, and builds 4×6 print sheets.";

export const metadata = buildRouteMetadata({
  title: "600×600 DV Photo Cropper & 4×6 Print Studio",
  description: ROUTE_DESCRIPTION,
  path: "/crop",
  keywords: [
    "dv lottery photo cropper",
    "600x600 dv photo resize",
    "dv photo under 240 kb",
    "green card photo resize",
    "dv photo 4x6 print sheet",
  ],
});

const jsonLd = buildWebAppGraphJsonLd({
  name: "DVPhotoCheck 600x600 DV Photo Cropper & Studio",
  description: ROUTE_DESCRIPTION,
  path: "/crop",
  breadcrumbName: "Crop Studio",
  applicationCategory: "DesignApplication",
  featureList: [
    "600x600 and 1200x1200 px JPEG export under 240 KB",
    "MediaPipe facial landmark alignment and eyeglasses warning",
    "Head height 50% to 69% normalization",
    "4x6 printable sheet and family ZIP packager",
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

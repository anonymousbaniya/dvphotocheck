import PhotoRequirementsPage from "../photo-requirements/page";
import { buildRouteMetadata } from "@/lib/seo/metadata";

export const metadata = buildRouteMetadata({
  title: "Official DV Lottery Photo Requirements & Biometric Specs",
  description:
    "Technical breakdown of U.S. Diversity Visa photo rules under 22 C.F.R. § 42.33: 600x600 px to 1200x1200 px size, 50% to 69% head height, eye band, lighting, and prohibited eyeglasses.",
  path: "/guides/photo-requirements",
  type: "article",
  noIndex: true,
});

export default PhotoRequirementsPage;

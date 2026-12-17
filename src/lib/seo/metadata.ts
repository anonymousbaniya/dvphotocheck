import type { Metadata } from "next";

export const SITE_URL = "https://dvphotocheck.tech";
export const SITE_NAME = "DVPhotoCheck";
export const DEFAULT_OG_IMAGE = "/og-image.png";

interface RouteMetadataInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

/**
 * Builds consistent route metadata so child routes retain full Open Graph,
 * Twitter Card, and canonical tags without Next.js shallow-merge omissions.
 */
export function buildRouteMetadata({
  title,
  description,
  path,
  type = "website",
  keywords,
  noIndex = false,
  absoluteTitle = false,
}: RouteMetadataInput): Metadata {
  const normalizedPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${ogTitle} on ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}

interface WebAppGraphInput {
  name: string;
  description: string;
  path: string;
  breadcrumbName: string;
  applicationCategory: string;
  featureList?: string[];
}

export function buildWebAppGraphJsonLd({
  name,
  description,
  path,
  breadcrumbName,
  applicationCategory,
  featureList,
}: WebAppGraphInput) {
  const canonicalUrl = `${SITE_URL}${path === "/" ? "/" : path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${canonicalUrl}#app`,
        name,
        url: canonicalUrl,
        applicationCategory,
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript and HTML5 Canvas",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description,
        ...(featureList && featureList.length > 0 ? { featureList } : {}),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: breadcrumbName, path },
      ]),
    ],
  };
}

import { buildAbsoluteUrl } from "../i18n/routes";

export const SITE_NAME = "Grupo Asiaven";
export const DEFAULT_OG_IMAGE = "/images/corporativo/banners/hero/banner-vision-realidad.webp";
export const ORG_LOGO_PATH = "/images/corporativo/logo-asiaven.svg";

export type JsonLdSchema = Record<string, unknown>;

export function toAbsoluteAssetUrl(path: string, site: URL): string {
  return new URL(path, site).href;
}

export function normalizeCanonicalUrl(pathname: string, site: URL): string {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return buildAbsoluteUrl(cleanPath, site.origin);
}

export function buildOrganizationJsonLd(site: URL): JsonLdSchema {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: site.origin,
    logo: toAbsoluteAssetUrl(ORG_LOGO_PATH, site),
    email: "ventas@asiaven.com",
    areaServed: ["VE", "US"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+58-212-992-4333",
        contactType: "sales",
        areaServed: "VE",
        availableLanguage: ["es", "en"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+58-412-271-2253",
        contactType: "sales",
        areaServed: "VE",
        availableLanguage: ["es", "en"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+1-305-721-8840",
        email: "sales@ironhaven.us",
        contactType: "sales",
        areaServed: "US",
        availableLanguage: ["en", "es"],
      },
    ],
  };
}

export interface ServiceJsonLdInput {
  name: string;
  serviceType: string;
  description: string;
  url: string;
  image: string;
  site: URL;
  subProductsHeading?: string;
  subProducts?: { title: string; image: string }[];
}

export function buildServiceJsonLd({
  name,
  serviceType,
  description,
  url,
  image,
  site,
  subProductsHeading,
  subProducts,
}: ServiceJsonLdInput): JsonLdSchema {
  const schema: JsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType,
    description,
    url,
    image: toAbsoluteAssetUrl(image, site),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: site.origin,
    },
    areaServed: [
      { "@type": "Country", name: "Venezuela" },
      { "@type": "Country", name: "United States" },
    ],
  };

  if (subProducts && subProducts.length > 0) {
    schema.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: subProductsHeading ?? name,
      itemListElement: subProducts.map((item, index) => ({
        "@type": "Offer",
        position: index + 1,
        itemOffered: {
          "@type": "Product",
          name: item.title,
          image: toAbsoluteAssetUrl(item.image, site),
        },
      })),
    };
  }

  return schema;
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]): JsonLdSchema {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

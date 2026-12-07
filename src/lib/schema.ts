// JSON-LD builders. Each describes only what is visibly on the page it is used on.

import { absoluteUrl, site } from "@/site.config";

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

/** A reference to the publisher that also names it, so that it stands alone on pages without the full Organization node. */
const publisherRef = () => ({ "@type": "Organization", "@id": organizationId, name: site.publisherName || site.name, url: site.url });

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: site.publisherName || site.name,
    url: site.url,
    logo: absoluteUrl("/icon.svg"),
    email: site.contactEmail,
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: site.language,
    publisher: { "@id": organizationId },
  };
}

export function webApplicationSchema(input: { name: string; description: string; path: string }) {
  return {
    "@type": "WebApplication",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any (runs in a web browser)",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: publisherRef(),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleSchema(input: { title: string; description: string; path: string; published: string; modified: string }) {
  return {
    "@type": "Article",
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    datePublished: input.published,
    dateModified: input.modified,
    inLanguage: site.language,
    image: absoluteUrl("/opengraph-image"),
    author: publisherRef(),
    publisher: publisherRef(),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function itemListSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

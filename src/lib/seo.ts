import type { Metadata } from "next";
import { site } from "@/site.config";

type PageMeta = {
  /** Without the site name: the root layout's template appends it. */
  title: string;
  description: string;
  /** The page's own path, e.g. "/guides/what-is-bar-replay". Becomes the canonical. */
  path: string;
  /** Set when the title already names the site, so the template does not print it twice. */
  absoluteTitle?: boolean;
  article?: { published: string; modified: string };
};

/**
 * Metadata for one page. Every page goes through this so that each sets its own
 * canonical and none loses the share image (a page-level `openGraph` replaces the
 * root one entirely, image included).
 */
export function pageMetadata({ title, description, path, absoluteTitle, article }: PageMeta): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: site.name,
      locale: site.locale,
      type: article ? "article" : "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` }],
      ...(article ? { publishedTime: article.published, modifiedTime: article.modified } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/opengraph-image"] },
  };
}

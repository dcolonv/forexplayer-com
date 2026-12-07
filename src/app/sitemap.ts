import type { MetadataRoute } from "next";
import { pages } from "@/data/pages";
import { absoluteUrl } from "@/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: absoluteUrl(page.path), lastModified: page.updated }));
}

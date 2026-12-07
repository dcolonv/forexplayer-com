import type { MetadataRoute } from "next";
import { crawlers } from "@/data/crawlers";
import { absoluteUrl, site } from "@/site.config";

// Nothing on the site is disallowed. Search and user-request crawlers are named so the
// intent is on record; training crawlers follow the switch in site.config.ts. A crawler
// with its own group ignores the "*" group, so any future Disallow must be repeated in each.
export default function robots(): MetadataRoute.Robots {
  const names = (purposes: string[]) => crawlers.filter((c) => purposes.includes(c.purpose)).map((c) => c.name);
  const training = names(["training"]);
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: names(["search", "user"]), allow: "/" },
      site.crawlers.allowTraining ? { userAgent: training, allow: "/" } : { userAgent: training, disallow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

import { guidePath, guides } from "@/content/guides";
import { absoluteUrl, site } from "@/site.config";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (iso: string) => new Date(`${iso}T09:00:00Z`).toUTCString();

// RSS for the guides, newest first.
export function GET() {
  const items = [...guides].sort((a, b) => b.published.localeCompare(a.published));
  const latest = items.reduce((max, g) => (g.updated > max ? g.updated : max), items[0]?.updated ?? "2026-12-07");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${site.name} guides`)}</title>
    <link>${absoluteUrl("/guides")}</link>
    <description>${escape("Guides to practising forex, position sizing, leverage and how the currency market works.")}</description>
    <language>${site.language}</language>
    <lastBuildDate>${rfc822(latest)}</lastBuildDate>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />
${items
  .map(
    (g) => `    <item>
      <title>${escape(g.title)}</title>
      <link>${absoluteUrl(guidePath(g))}</link>
      <guid isPermaLink="true">${absoluteUrl(guidePath(g))}</guid>
      <pubDate>${rfc822(g.published)}</pubDate>
      <description>${escape(g.description)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

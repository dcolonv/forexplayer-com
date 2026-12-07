import { pages, type PageEntry } from "@/data/pages";
import { fmtDate } from "@/lib/format";
import { dataset } from "@/lib/rates.server";
import { absoluteUrl, site } from "@/site.config";

// A plain-text map of the site for AI assistants, in the llmstxt.org format, generated
// from the same list as the sitemap.
export function GET() {
  const sections: PageEntry["section"][] = ["Tool", "Scenarios", "Pairs", "Calculators", "Guides", "About the site"];
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is an independent, free educational site. Its exchange rates are the European Central Bank's euro foreign exchange reference rates, one per working day from ${fmtDate(dataset.firstDate)} to ${fmtDate(dataset.lastDate)}; rates for pairs without the euro are calculated from two reference rates. Reference rates are published for information and are not tradable prices. The site gives no investment advice and has no links to brokers. Guides cite their sources at the foot of each page.`,
    "",
    `AI agents can trade the same replays through a free JSON API (${absoluteUrl("/api/v1")} describes it) or an MCP server at ${absoluteUrl("/mcp")}, with no key. Documentation: ${absoluteUrl("/agents")}.`,
    "",
    ...sections.flatMap((section) => [
      `## ${section}`,
      "",
      ...pages.filter((p) => p.section === section).map((p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.summary}`),
      "",
    ]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

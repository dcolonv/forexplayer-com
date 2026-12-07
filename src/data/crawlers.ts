// Crawler names as each vendor documents them, read on 2026-12-07 from the page in `source`.
// robots.ts builds its groups from this list. Check the vendor pages again before changing it:
// names change, and a wrong name in robots.txt silently does nothing.

export type CrawlerPurpose = "search" | "user" | "training";

export type Crawler = {
  /** The user-agent token to use in robots.txt. */
  name: string;
  vendor: string;
  /** search: builds a search or answer index. user: fetches a page a person asked for. training: collects text for model training. */
  purpose: CrawlerPurpose;
  source: string;
};

const openai = "https://developers.openai.com/api/docs/bots";
const anthropic = "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler";
const perplexity = "https://docs.perplexity.ai/docs/resources/perplexity-crawlers";
const google = "https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers";
const apple = "https://support.apple.com/en-us/119829";
const meta = "https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers";

export const crawlers: Crawler[] = [
  { name: "Googlebot", vendor: "Google", purpose: "search", source: google },
  { name: "bingbot", vendor: "Microsoft", purpose: "search", source: "https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0" },
  { name: "Applebot", vendor: "Apple", purpose: "search", source: apple },
  { name: "OAI-SearchBot", vendor: "OpenAI", purpose: "search", source: openai },
  { name: "Claude-SearchBot", vendor: "Anthropic", purpose: "search", source: anthropic },
  { name: "PerplexityBot", vendor: "Perplexity", purpose: "search", source: perplexity },
  { name: "Meta-WebIndexer", vendor: "Meta", purpose: "search", source: meta },
  { name: "ChatGPT-User", vendor: "OpenAI", purpose: "user", source: openai },
  { name: "Claude-User", vendor: "Anthropic", purpose: "user", source: anthropic },
  { name: "Perplexity-User", vendor: "Perplexity", purpose: "user", source: perplexity },
  { name: "Meta-ExternalFetcher", vendor: "Meta", purpose: "user", source: meta },
  { name: "GPTBot", vendor: "OpenAI", purpose: "training", source: openai },
  { name: "ClaudeBot", vendor: "Anthropic", purpose: "training", source: anthropic },
  { name: "Google-Extended", vendor: "Google", purpose: "training", source: google },
  { name: "Applebot-Extended", vendor: "Apple", purpose: "training", source: apple },
  { name: "meta-externalagent", vendor: "Meta", purpose: "training", source: meta },
  { name: "CCBot", vendor: "Common Crawl", purpose: "training", source: "https://commoncrawl.org/ccbot" },
];

// The one file that names the site, its address and its revenue settings.
// Every absolute URL on the site is built from `url`. Do not derive it from the
// request or from VERCEL_URL: that is how localhost and vercel.app leak into canonicals.

export const site = {
  name: "Forex Player",
  domain: "forexplayer.com",
  url: "https://forexplayer.com",
  language: "en",
  locale: "en_US",
  tagline: "Press play on real exchange rates.",
  description:
    "A free forex replay simulator. Play back daily exchange rates since 1999 one day at a time, place paper trades sized by risk, and see how you did. No account.",
  /** Shown on the contact, about and advertise pages. Create this mailbox or change it. */
  contactEmail: "hello@forexplayer.com",
  /** Leave empty to describe the site as an independent publication. */
  publisherName: "",

  nav: [
    { href: "/", label: "Player" },
    { href: "/forex-101", label: "Forex 101" },
    { href: "/scenarios", label: "Scenarios" },
    { href: "/pairs", label: "Pairs" },
    { href: "/calculators", label: "Calculators" },
    { href: "/guides", label: "Guides" },
    /** For developers, so set apart: a pill, on its own row on a phone. */
    { href: "/agents", label: "Try Agents", accent: true },
  ],

  // ── Revenue ────────────────────────────────────────────────────────────────
  // Everything below is off while empty. These are public values (they appear in
  // page source), so they belong here and not in environment variables.
  // docs/MONETIZATION.md says what to sign up for and what each line switches on.
  monetization: {
    /** Google AdSense publisher ID, "ca-pub-0000000000000000". Loads the ad script and turns on /ads.txt. */
    adsenseClient: "",
    /**
     * Ad unit IDs from the AdSense dashboard, one per position. A position with no ID
     * renders nothing. With only `adsenseClient` set, AdSense "Auto ads" can still run.
     */
    adSlots: {
      "below-report": "",
      "guide-mid": "",
      "guide-end": "",
      "page-end": "",
    } as Record<string, string>,
    /**
     * Your own tracking link for each affiliate program, exactly as the program's
     * dashboard gives it. While a value is empty the plain product link is used.
     */
    affiliateLinks: {
      "forex-tester": "",
      "fx-replay": "",
      tradingview: "",
    } as Record<string, string>,
    /** The form "action" URL from an email provider. Turns on the newsletter signup. */
    newsletterFormUrl: "",
    /** A labelled sponsor line under the Player: { name, url, line }. */
    sponsor: null as null | { name: string; url: string; line: string },
  },

  /** Other sites from the same publisher, shown in the footer: { name, url }. */
  networkSites: [] as { name: string; url: string }[],

  crawlers: {
    /**
     * AI training crawlers (GPTBot, ClaudeBot and the like) are allowed by default.
     * Set to false to disallow them in robots.txt. Search and user-request crawlers
     * stay allowed either way. docs/LAUNCH.md discusses the choice.
     */
    allowTraining: true,
  },
};

export type SiteConfig = typeof site;

/** Absolute URL for a path on this site. */
export function absoluteUrl(path = "/"): string {
  return path === "/" ? site.url : `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

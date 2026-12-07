// Every outbound commercial link on the site, in one place. Pages refer to an entry by
// its key through <AffiliateLink id="...">, the only component that renders such a link.
//
// `url` is the plain product address, checked on the `verified` date. When the owner has
// joined a program, their tracking link goes in site.config.ts (monetization.affiliateLinks)
// under the entry's `program`, and replaces `url` everywhere.

export type Affiliate = {
  name: string;
  merchant: string;
  /** Key in site.config.ts → monetization.affiliateLinks. */
  program: string;
  url: string;
  /** Date the URL was last confirmed to load. */
  verified: string;
};

export const affiliates = {
  "forex-tester": {
    name: "Forex Tester Online",
    merchant: "Forex Tester",
    program: "forex-tester",
    url: "https://forextester.com/",
    verified: "2026-12-07",
  },
  "fx-replay": {
    name: "FX Replay",
    merchant: "FX Replay",
    program: "fx-replay",
    url: "https://fxreplay.com/",
    verified: "2026-12-07",
  },
  tradingview: {
    name: "TradingView",
    merchant: "TradingView",
    program: "tradingview",
    url: "https://www.tradingview.com/features/",
    verified: "2026-12-07",
  },
} as const satisfies Record<string, Affiliate>;

export type AffiliateId = keyof typeof affiliates;

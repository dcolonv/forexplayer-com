# Forex Player: turning it into income

Everything below is built and switched off. Each stream turns on by filling in a value in `src/site.config.ts` and pushing; Vercel redeploys by itself. The pages that describe the site's income (About, Disclosure, Privacy) read the same values, so they change their wording when a stream is switched on.

A new site earns very little until it has visitors, and visitors from search usually take a few months to arrive. The order below reflects that.

## Before switching anything on

- [ ] Read the Privacy, Terms and Disclosure pages and adjust them to your situation. They are sensible starting points, not legal advice.
- [ ] Make sure the contact address on the site (`hello@forexplayer.com`) reaches you. The mailbox does not exist yet: create it, or change `contactEmail` in `src/site.config.ts`.
- [ ] Decide whether the site names a publisher. `publisherName` is empty, so the About page says "an independent publication". A named publisher helps with trust in a money niche.

## 1. Affiliate programs (do first: approval is quick and links already exist)

Terms are as each program's own page stated them on 2026-12-07. Confirm them at signup.

| Program | Covers | Join at | Commission / cookie | Goes in `site.config.ts` as |
|---|---|---|---|---|
| Forex Tester | Forex Tester Online and the desktop version | https://forextester.com/affiliates/ | "25% recurrent commission", "180-day cookie lifespan", PayPal payouts; minimum payout not stated | `monetization.affiliateLinks["forex-tester"]` |
| FX Replay | FX Replay subscriptions | https://fxreplay.com/affiliate | "20% recurring", 60-day cookie, 15% discount for referred users; the page gives both $50 and $100 as the payout threshold | `monetization.affiliateLinks["fx-replay"]` |
| TradingView | First paid subscription of a referred user | https://www.tradingview.com/partner-rules/ | Fixed one-time commission per eligible first subscription, by plan; 90-day cookie; monthly PayPal payouts. The 30% recurring rate applies only to partners who joined before 10 May 2023 | `monetization.affiliateLinks.tradingview` |

Paste the tracking link exactly as the program's dashboard gives it. While a value is empty, the plain product address is used and the Disclosure page says the site earns nothing from the link.

Links are already on these pages:

| Page | Links |
|---|---|
| `/guides/forex-replay-tools-compared` | `forex-tester`, `fx-replay`, `tradingview` |
| `/methodology` (section "If you need intraday replay") | `forex-tester`, `fx-replay`, `tradingview` |

To add or change a product, edit `src/data/affiliates.ts`. Every commercial link on the site comes from that file.

**A fourth program worth joining.** LuxAlgo runs one ("30% recurring", 90-day cookie, $50 minimum, https://www.luxalgo.com/affiliates/). The comparison guide links to LuxAlgo's replay as a plain link today. To make it an affiliate link, add an entry to `src/data/affiliates.ts`, a key under `monetization.affiliateLinks`, and replace the `<Ext>` link in the guide with `<AffiliateLink id="luxalgo" />`. The guide's sentence about which links may be affiliate links must be updated at the same time.

**No products have been tested.** The site says so. If you do use one of them, a first-hand section in the comparison guide is the single most valuable thing you could add to it, and it has to be yours.

## 2. Display ads (do when the site has steady traffic)

- Ad slots exist at: `below-report` under the Player on the home, pair and scenario pages; `guide-mid` after the first section of a guide (after chapter 4 on Forex 101); `guide-end` at the end of a guide and of Forex 101; `page-end` at the end of the home page, calculators and hubs. Nothing sits above a tool. They render nothing until an ID is set, and reserve their space when on.
- Apply to Google AdSense once there is consistent traffic and the content has been live a few weeks. Reviewers look for original content and the About, Contact and Privacy pages, which are in place.
- Set `monetization.adsenseClient` to your publisher ID (`ca-pub-…`). `/ads.txt` starts serving the correct line automatically; until then it answers 404 on purpose.
- Put each ad unit's ID in `monetization.adSlots`. A position with no ID renders nothing.
- [ ] **Before ads go live for visitors in the EU, UK or Switzerland**, add a consent banner from a Google-certified provider and update the Privacy page. This is not built yet because nothing on the site needs consent today.
- Ad networks have their own rules for financial content. Read the network's policy for financial products before applying; the site makes no promises of profit and recommends no broker, which is the cautious side of those rules.

## 3. Sponsorship

- `/advertise` describes the audience and what a sponsor can buy: a labelled "Supported by" line under the Player on the home, pair and scenario pages, and sponsored guides marked as such at the top.
- A sponsor is added in `src/site.config.ts` as `monetization.sponsor: { name, url, line }`. The line is always labelled and its link marked `rel="sponsored"`. Unlabelled paid links are what get sites removed from search, so the components do not offer that.
- Worth pitching to: charting and replay software, trading journal apps, market data providers, publishers of books and courses on risk management. `/advertise` says what is not accepted: signal services, managed accounts, copy trading, anything promising a return, and at present brokers.
- The page says traffic figures are available on request. Have a month of Vercel Web Analytics before pitching anyone.

## 4. Newsletter

Prepared and off. Create an account with an email provider, put its form address in `monetization.newsletterFormUrl`, and the signup box appears on the home page and on guides. The Privacy page gains its newsletter section at the same moment.

## 5. Broker affiliate programs: the option that was left out

Broker and dealer referral programs pay more than anything above, and they are the usual way sites in this niche earn. The site was built without them on purpose, and adding them is a decision to take with care:

- **Regulation.** In several countries, promoting leveraged trading accounts to the public is a regulated activity. In the UK a financial promotion has to be made or approved by an authorised firm, and in the US soliciting retail forex customers can require registration. The rules depend on where your visitors are, not where you are. Take legal advice before adding a broker link.
- **Trust.** The site's position is that most retail accounts lose money, with the regulators' figures to show it, and several pages say in so many words that it carries no broker links (About, Disclosure, Advertise, `llms.txt` and the guide on how many traders lose). All of them would have to be rewritten, and the comparison of "practise first" against "open an account" would stop being disinterested.
- **Search.** Sites that push visitors towards high-risk financial products are held to a stricter standard by search engines and ad networks alike.

If you do add one, do it through the registry like every other commercial link, disclose it, keep the risk statement next to it, and choose only firms authorised by the regulator of the visitor's country.

## 6. Links from other sites

The parts of this site most likely to be linked to are the Player itself (a free tool with no sign-up), the scenario pages (a sourced account of an event with the days loaded and ready to replay), and the guide that puts the regulators' loss figures in one table with their sources. Ways to help that along:

- Tell people who teach: instructors of finance and economics courses, student trading societies and writers of beginner material can use a scenario in a lesson. A link to `/scenarios/swiss-franc-2015` with the 100-pip-stop example is a ready-made exercise.
- Offer the scenario pages around their anniversaries (15 January for the franc, 23 June for the Brexit vote) to writers who cover those dates.
- Answer questions where they are asked (forums, communities for new traders) with the specific page that answers them, following each community's rules on links. One useful answer is worth more than many drive-by links.

## What will move the numbers

1. **More sourced scenarios and the data-driven pages in the roadmap.** They are what nobody else in the niche has: figures computed from public data that goes back to 1999, with a tool attached. `docs/LAUNCH.md` lists them in order.
2. **Keeping the data current.** Run `pnpm data:update` and push about once a month, so the "latest rate" on the pair pages and calculators stays recent. A scheduled job that does this is the first item on the feature roadmap.
3. **Search Console.** Add the site once DNS is live and watch which queries the pair and calculator pages appear for. Improve the pages sitting at positions 8 to 20 first.

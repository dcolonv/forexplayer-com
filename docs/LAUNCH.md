# Forex Player: launch notes

**Live now:** https://forexplayer-com.vercel.app
**Will be at:** https://forexplayer.com once the domain is renewed and DNS is pointed
**Repository:** https://github.com/dcolonv/forexplayer-com
**Vercel project:** forexplayer-com (team david-colns-projects)
**Launched:** 2026-12-07

**Check first:** forexplayer.com currently shows Namecheap's "Domain registration has expired" page. The registrar's record gives 29 October 2026 as the expiry date, and the domain sits on Namecheap's holding nameservers (`dns101.registrar-servers.com`, `dns102.registrar-servers.com`). Renew it at Namecheap before anything else: no DNS change will work until the registration is active again. After renewing, check which nameservers the domain uses and add the records below in the DNS service those nameservers belong to.

## 1. Point the domain (the one step left)

At the registrar or DNS provider for forexplayer.com, set:

| Type | Name | Value |
|---|---|---|
| A | `@` | `216.150.1.1` |
| A | `@` | `216.150.16.1` |
| CNAME | `www` | `38989056d7eca03c.vercel-dns-016.com` |

Remove any existing `A`, `AAAA` or `CNAME` records on those two names first. Vercel issues the certificate by itself within minutes of the change; `www` redirects to the bare domain (308). Both names are already attached to the Vercel project and Vercel asked for no verification record.

## 2. What was built

Forex Player is a free replay simulator for currency trading practice. It plays back the European Central Bank's daily euro reference rates (4 January 1999 to 4 December 2026, 7,151 days) one day at a time for 14 pairs, sizes each paper trade from the risk and stop the visitor enters, applies leverage and a margin close-out, and ends with a report: result in money and in R, win rate, expectancy, largest drawdown, an equity curve and a link that reloads the same days. Around the tool are sourced accounts of eight historic episodes, a history page for every pair, four calculators and eleven guides.

| Section | Pages |
|---|---|
| The Player | `/` and inside every pair and scenario page; rules at `/methodology` |
| Scenarios | 8, hub at `/scenarios` |
| Pair histories | 14, hub at `/pairs` |
| Calculators | 4 (position size, pip value, margin, risk-reward), hub at `/calculators` |
| Guides | 11, hub at `/guides` |
| Forex 101 | `/forex-101`: a beginner's course in twelve chapters with a quote exercise, a glossary and the Player. Added on 2026-12-07, after launch |
| Agent API | `/agents` documents a free JSON API (`/api/v1`) and an MCP server (`/mcp`) that let an AI agent trade the same replays one day at a time, with blind mode and a shareable run page (`/agents/run`). Added on 2026-12-07, after launch |
| Trust pages | About, How the Player works, Editorial policy, Contact, Privacy, Terms, Disclosure, Advertise |

52 pages in the sitemap.

## 3. Changing the site

- **Settings, name, mailbox, revenue IDs:** `src/site.config.ts`
- **Guides:** add a file in `src/content/guides/`, import it in `src/content/guides/index.ts`, and add its slug to `src/data/slugs.json` (the build fails if they disagree). It then appears in the hub, the sitemap, the feed and `llms.txt`.
- **Scenarios:** add an entry in `src/data/scenarios.tsx` and its slug in `src/data/slugs.json`.
- **Pairs:** `src/data/pairs.json`, then `pnpm data:build`.
- **Rates:** `pnpm data:update` downloads the ECB file again and regenerates every pair. Commit and push the result.
- **Commercial links:** `src/data/affiliates.ts`
- Push to `main` and Vercel deploys.
- Run locally: `pnpm install`, `pnpm dev`. Check before pushing: `pnpm lint && pnpm test && pnpm build`.
- `CLAUDE.md` holds the rules for content. The important one: no rate, percentage or trade result is typed into prose; it is computed from the data when the site is built.

## 4. After DNS is live

- [ ] Open https://forexplayer.com and https://www.forexplayer.com and confirm both work
- [ ] Add the site to Google Search Console (choose "Domain", verify with the DNS record it gives you) and submit `https://forexplayer.com/sitemap.xml`
- [ ] Do the same in Bing Webmaster Tools; it can import from Search Console
- [ ] Request indexing of the home page and `/calculators/position-size` once in Search Console; asking again does not speed it up
- [ ] About three weeks after DNS is live: review the Pages (indexing) report and fix whatever is listed as not indexed
- [ ] Once there are impressions: review queries at positions 8 to 20 and improve those pages first
- [ ] About a month after DNS is live: ask ChatGPT, Perplexity, Copilot and Google the questions this site answers ("how many retail forex traders lose money", "what happened to EUR/CHF on 15 January 2015", "how do I calculate forex position size") and note whether it is cited; repeat every few months
- [ ] Check the structured data of the home page, a guide and a calculator in Google's Rich Results Test (https://search.google.com/test/rich-results) and the Schema.org validator (https://validator.schema.org/)
- [ ] Check the Vercel Analytics tab shows visits. Analytics is enabled and the script loads; whether views reach the dashboard could not be checked from here.
- [ ] Run the curl example on `/agents` against https://forexplayer.com and open the `runUrl` it returns
- [ ] Follow [MONETIZATION.md](MONETIZATION.md)

**Search audit at launch.** Lighthouse on the live address: home page SEO 100, accessibility 100, best practices 100, performance 93; position size calculator 100 in all four. On the local production build, SEO and agentic browsing scored 100 on the home page, a calculator, the guides hub and a guide. Seven kinds of finding from the audit were fixed before launch: 15 search titles that were too long, 9 descriptions over 160 characters, a thin contact page, a heading-level jump on the 23 pages that carry the Player, a publisher reference in the structured data that pointed at a node missing from most pages, sideways scrolling on phones, and missing security headers. Not measured, because a new site has no data yet: indexing, rankings, links from other sites, field speed data, and citations in AI answers.

**AI search.** Every crawler is allowed, including AI search, user-request and training crawlers. The search and user-request crawlers of OpenAI, Anthropic and Perplexity, and Googlebot and bingbot, were confirmed to receive the pages' content from the live address. To keep training crawlers out while staying in AI search, set `crawlers.allowTraining` to `false` in `src/site.config.ts`: that disallows `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `meta-externalagent` and `CCBot` in `robots.txt`. The names and the vendor pages they were read from on the launch date are in `src/data/crawlers.ts`; check them again before relying on the list. `/llms.txt` lists every page for assistants that read it; it is an experimental convention and no AI product is known to depend on it.

## 5. Things to know

- **The domain has lapsed.** See "Check first" above. Everything else is done.
- **The mailbox does not exist.** `hello@forexplayer.com` is printed on the contact, about, editorial policy, privacy, terms, disclosure and advertise pages. Create it or change `contactEmail`.
- **No publisher is named.** `publisherName` is empty, so the site calls itself an independent publication. Fill it in if you want a name on the About page.
- **Read the content before promoting it.** The guides and scenario accounts were researched and written with AI assistance and say so. Figures about rates are computed from the data, and event facts, regulatory rules and statistics are quoted from the sources linked on each page, as read on 2026-12-07 (notes in `docs/RESEARCH.md`). Start with `/forex-101`, `/guides/how-many-forex-traders-lose-money`, `/guides/leverage-and-margin`, `/guides/who-trades-forex` and the eight scenarios, which carry the most outside facts. The Privacy, Terms and Disclosure pages are starting points, not legal advice.
- **Vendor facts go stale.** The comparison guide quotes what FX Replay, Forex Tester, TradingView, LuxAlgo, TradesViz and MetaTrader said about their free tiers on 2026-12-07 and shows that date. Recheck it every few months. No product was used or tested, and the guide says so.
- **Left out because it could not be confirmed at a source:** the data granularity of FX Replay and Forex Tester Online, whether TradingView's Basic plan is free, the origin of the 1% rule, how brokers round position sizes, and the "pipette". The BIS shares in `/guides/who-trades-forex` are from the preliminary release of September 2025; the guide says so and links the final results.
- **Two source links refuse automated checks.** The SEC filing linked from the 2008 scenario and the SEC investor bulletin linked from Forex 101 (on investor.gov) answer 403 to scripts and open normally in a browser. The other 64 outbound links answered.
- **The rates end on 4 December 2026.** Nothing refreshes them automatically. Run `pnpm data:update`, commit and push about once a month.
- **What the Player cannot do** is stated on `/methodology`: one rate a day, no intraday prices, an assumed spread, no financing costs, one position at a time, a US dollar account.
- **Assumptions made:** English with British spelling, for a general international audience; no broker links; all revenue streams built and off. Forex 101 sits at the top level (`/forex-101`) with its own link in the navigation. "Try Agents" (`/agents`) is the seventh link, shown as a pill; on a phone it has its own row under two rows of three, and the menu moves beside the wordmark only from 1024 px.
- **Forex 101 has a section on real money.** "If you ever consider trading with money" repeats what the SEC, the CFTC and the FCA tell people to check first, and says the site does not suggest it. Read that section in particular before promoting the page.
- **Left out of Forex 101 because it could not be confirmed at a source:** the days and hours of the trading week (the page says only that the market runs 24 hours a day, quoting the Bank of England and the New York Fed) and anything about minimum deposits. Lot names and the words long, short, base and quote currency are presented as market vocabulary.
- **The agent API needs one secret.** `AGENT_TOKEN_SECRET` is set on Vercel for Production and Preview (sensitive, so it cannot be read back). Session tokens and run links are encrypted with it: changing it ends every session in progress and breaks every run link made before. A deployment without it fails to build, on purpose. Locally no secret is needed; the server makes a key at start-up and its tokens stop working on restart.
- **The agent API has no rate limit of its own.** Each step replays the session from its token, which costs a few milliseconds of function time. If automated traffic grows, add a rate-limit rule in the Vercel Firewall for `/api/v1/` and `/mcp` (Project → Firewall → Configure → rate limiting, by IP). Not done at launch; there is no traffic yet to size it from.
- **The agent examples point at forexplayer.com.** The code on `/agents` calls `https://forexplayer.com/api/v1`, which works once DNS is live. Before that, the API answers on https://forexplayer-com.vercel.app/api/v1. Run links use the address that served the request.
- **Over MCP, the model copies the token.** A new token is under 100 characters and each trade adds about 20, so a long session with many trades gives the model a long string to copy each call. The page says so and recommends the HTTP API for long sessions. If MCP use grows, short session IDs would need a store such as Redis.
- **Deployment-specific Vercel addresses ask for a Vercel login** (the project's default protection). The production address above and the custom domain are public.
- **A credential on this machine.** `vercel link` wrote `.env.local` with a Vercel token in the project folder. It is ignored by git. Do not commit it.
- **The repository is public and has no licence file,** so the code is visible but not licensed for reuse. Add a licence if you want one. The two font files in `src/assets/fonts/` are under the SIL Open Font Licence, included next to them.
- **Tooling.** Nothing was installed globally during the build. Lighthouse ran through `npx`, which keeps a copy in the npm cache.
- Agent skills for this project are in `.claude/skills/` and recorded in `skills-lock.json`; on a fresh clone restore them with `npx skills experimental_install`

## 6. Content roadmap

The next pages worth writing, in order of expected value. Demand was judged from what the launch pages link to and what searchers of those pages ask next, not from keyword-tool volumes, which were not measured.

| # | Title | The question it answers | Why now |
|---|---|---|---|
| 1 | Forex lot sizes: standard, mini and micro | What is a lot and how many units is it? | Every calculator and the Player's ticket use lots; Forex 101 chapter 5 covers it in a paragraph and a table, and no page owns the term |
| 2 | What the spread is and what it costs per trade | How much do I pay to open and close? | The Player has a spread setting that only Forex 101 chapter 6 explains, briefly; the arithmetic can be computed with `calc.ts` |
| 3 | How to read a currency quote: base, quote, bid and ask | What does EUR/USD 1.0850 mean? | The most basic question behind the pair pages; Forex 101 chapters 3 and 4 answer it in short, and a page of its own can link to all 14 pairs |
| 4 | Average daily move of each currency pair | How much does a pair move in a day? | Computed from the data for all 14 pairs and any period; nobody else has it from a public source with the method shown |
| 5 | The best and worst years of each pair | How far can a pair move in a year? | The year-by-year tables exist on each pair page; one page comparing them is linkable |
| 6 | Scenario: the Mexican peso after the 2016 US election | What happened to USD/MXN in November 2016? | USD/MXN is in the data and has no scenario; needs Banco de México sources |
| 7 | Scenario: the yen after the March 2011 earthquake | What did the G7 intervention do? | A dated, documented intervention; G7 and Bank of Japan statements are public |
| 8 | Scenario: the rand in December 2015 | What happened to USD/ZAR when the finance minister was replaced? | USD/ZAR has no scenario; needs South African Treasury and Reserve Bank sources |
| 9 | Currency intervention explained, with the episodes in the data | What is intervention and does it work? | Links the 2000, 2011 and 2024 episodes the site already documents |
| 10 | What a carry trade is | Why did the yen move in August 2024? | The yen scenario uses the term; the BIS bulletin already in the research notes explains it |
| 11 | Stop-loss orders and slippage | Why did my stop not protect me? | The franc scenario is the clearest example there is, and the Player shows it |
| 12 | How many trades make a meaningful sample | When can I trust my win rate? | Extends the session-report guide; pure arithmetic, like the losing-run tables already published |
| 13 | Risk of ruin worked out | What are the odds of losing a given share of the account? | Arithmetic guide; a natural fifth calculator |
| 14 | Why doubling down fails: the martingale in numbers | What happens if I double after each loss? | Can be shown with the engine on real days from the data |
| 15 | How to keep a trading journal | What should I write down after a session? | Pairs with the session report and gives sponsors of journal apps a relevant page |
| 16 | Forex leverage limits by country | What leverage can a retail trader get in each place? | Extends the leverage guide beyond the EU, UK and US; each row needs its regulator's page |
| 17 | Overnight financing (swap) explained | What does holding a position overnight cost? | The Player does not model it and says so; this page fills the gap honestly |
| 18 | Correlation between currency pairs | Which pairs move together? | Computed from the data; a table for the 14 pairs is a linkable reference |

Every scenario and every page with outside facts follows the same rule as the launch content: primary sources, linked, or it is not published.

## 7. Feature roadmap

- **Scheduled data refresh.** A monthly GitHub Action that runs `pnpm data:update`, the tests and a commit. The script ships; the schedule does not.
- **More pairs.** The ECB publishes reference rates for about 30 currencies. Adding a pair is a line in `src/data/pairs.json` and a rebuild.
- **Export a session.** Download the trades of a finished session as CSV.
- **A share image per page.** Each scenario and pair with its own chart in the preview card.
- **An embeddable Player.** A small version other sites can embed with a link back, which is also a way to earn links.
- **A fifth calculator** for risk of ruin or drawdown recovery, to go with roadmap items 13 and the existing drawdown guide.
- **A consent banner,** needed before display ads run for visitors in the EU, UK or Switzerland.
- **Intraday data.** Candlesticks and intraday stops need a licensed price feed, which costs money and changes what the site is.
- **Saved sessions across devices and leaderboards.** These need accounts and a database.
- **A leaderboard for agents.** Phase 3 of the agent plan: a fixed set of blind sessions every agent plays, with results stored and ranked. Needs a store (Redis or a database) and a way to stop the same agent from retrying until it wins.
- **List the MCP server in MCP directories,** once the domain is live, so that developers looking for trading test servers find it.
- **An AI review of a finished session.** A model-written commentary on the trades, billed per use; left out of a zero-cost launch.

# Forex Player: specification

**Domain:** forexplayer.com · **Language:** English · **Launch size:** standard

The idea and the reasons for it are in [IDEA.md](IDEA.md). This document says exactly what gets built.

## 1. Identity

- **Name and wordmark:** "Forex Player", set in wide capitals beside a play triangle in a rounded square. Tagline: "Press play on 27 years of real exchange rates."
- **Voice:** plain, exact, unhurried. Example: "The Player knows one price a day, so it can only act once a day. That is a limit, and it is written on the tin."
- **Look:** a hi-fi deck. A warm paper page carries the reading; the Player sits on a dark panel like the face of a tape deck, with transport buttons and an amber trace. No trading-terminal neon, no stock photos.
  - `paper #F4F1EA` page background · `ink #16181D` text · `muted #5A5F6A` secondary text · `rule #D8D2C4` borders
  - `deck #1B1E24` Player panel · `deck-raised #272B33` controls on the panel · `deck-text #ECE8DF`
  - `amber #FFB224` the one accent: play state, chart trace, wordmark mark · `amber-ink #7A4F00` accent text on paper
  - `up #36C27B` / `down #FF6B5E` on the deck · `up-ink #17703F` / `down-ink #B3261E` on paper
  - Headings: Archivo (wide axis for the wordmark and display sizes). Body: IBM Plex Sans. Figures: IBM Plex Mono with tabular numerals.

## 2. Pages

| URL | Page | Purpose | Rendering |
|---|---|---|---|
| `/` | Home: the Player | Loads EUR/USD ready to play; below it, how it works, the rules in brief, scenarios, calculators, guides, FAQ | static shell + client tool |
| `/pairs` | Currency pairs | Hub listing the 14 pairs with latest rate and range since 1999 | static |
| `/pairs/[pair]` | Pair page (14) | The Player loaded with that pair, plus statistics calculated from the data | static shell + client tool |
| `/scenarios` | Scenarios | Hub of historic episodes to replay | static |
| `/scenarios/[slug]` | Scenario (8) | The Player loaded just before the event, the day-by-day figures, a sourced account | static shell + client tool |
| `/calculators` | Calculators | Hub | static |
| `/calculators/position-size` `/pip-value` `/margin` `/risk-reward` | Calculator (4) | One calculation each, with formula, worked examples and FAQ | static shell + client tool |
| `/guides` | Guides | Hub grouped by topic | static |
| `/guides/[slug]` | Guide (11) | One question each | static |
| `/forex-101` | Forex 101 (added after launch) | A beginner's course in twelve chapters, with an exercise for reading a quote, a glossary, questions, and the Player loaded on EUR/USD | static shell + client tool |
| `/agents` | Test a forex trading agent (added after launch) | Documentation of the agent API and MCP server, with examples computed by the API code at build time | static |
| `/agents/run?t=` | Agent run report | One finished agent session, read from the token in the address; `noindex`, not in the sitemap | static shell + streamed |
| `/api/v1` `/api/v1/sessions` `/api/v1/sessions/step` `/mcp` | Agent API and MCP server | See section 3c | route handlers |
| `/methodology` | How the Player works | The data, how pairs are calculated, every simulation rule, the limits | static |
| `/about` `/editorial-policy` `/disclosure` `/privacy` `/terms` `/contact` | Trust pages | | static |
| `/advertise` | Sponsorship | Audience, placements, contact | static |
| `/sitemap.xml` `/robots.txt` `/feed.xml` `/llms.txt` `/ads.txt` | Machine-readable | `ads.txt` answers 404 until an ad ID is set | generated |

**Navigation:** Player · Forex 101 · Scenarios · Pairs · Calculators · Guides · Try Agents (an amber pill, linking to `/agents`)
**Footer:** Practise (Player, Scenarios, Pairs, Test an AI agent) · Calculators (4) · Learn (Guides, How the Player works) · Site (About, Editorial policy, Disclosure, Privacy, Terms, Contact, Advertise, llms.txt). Below the groups, on every page: the data attribution ("Exchange rates: ECB euro foreign exchange reference rates. Cross rates calculated by Forex Player.") and the risk statement ("Forex Player is a simulator for education. Nothing here is investment advice. Trading leveraged currency products carries a high risk of losing money.").

## 3. The core feature: the Player

### What the visitor does

1. The page loads with EUR/USD from 2 January 2015 on the chart, 180 days of history already drawn, paused.
2. They can change the pair, pick a start date, press **Random start**, or switch on **Blind mode** (dates hidden, a random start they are not told).
3. They press play. One trading day is added per tick. They can pause, step one day, jump five days, change speed (1, 2, 5 or 10 days per second), or restart.
4. At any point they open a trade from the ticket: direction, risk as a percentage of equity, stop distance in pips, optional target as a multiple of the risk. The ticket shows the units, lots, margin and risk in dollars before they commit.
5. The trade closes when they close it, when the day's rate is at or beyond the stop or target, or on a margin close-out.
6. The session ends after the chosen number of days, when they press **End session**, when the data runs out, or when the account reaches zero. A report follows, and in blind mode the dates are revealed.

### Inputs

| Field | Type | Default | Allowed | Message when invalid |
|---|---|---|---|---|
| Pair | select | EUR/USD | the 14 pairs in section 4 | (cannot be invalid) |
| Start date | date | 2015-01-02 | from the pair's first date + 180 days to its last date − 20 days; snaps forward to the next published day | "Pick a date between {min} and {max}." |
| Session length | select | 250 days | 60, 125, 250, 500, to end of data | |
| Blind mode | toggle | off | | |
| Starting balance | fixed | $10,000 | USD account only at launch | |
| Leverage | select | 30:1 | 1, 5, 10, 20, 30, 50, 100 | |
| Assumed spread | number, pips | per pair (section 4) | 0 to 500 | "Spread must be between 0 and 500 pips." |
| Risk per trade | number, % of equity | 1 | 0.1 to 100 | "Risk must be between 0.1% and 100% of the account." |
| Stop distance | number, pips | twice the average absolute daily change over the previous 20 days, rounded to the nearest 5 pips, minimum 10 | 1 to 10,000 | "Stop distance must be at least 1 pip." |
| Target | select | 2R | none, 1R, 1.5R, 2R, 3R, 5R | |
| Overlays | toggles | off | 20-day and 50-day simple moving averages | |

### Logic

Definitions. `mid(t)` is the pair's rate on day `t`. `pip` is 0.01 when the quote currency is JPY and 0.0001 otherwise. `q2u(t)` is the value of one unit of the quote currency in US dollars on day `t` (1 when the quote is USD). `h = spreadPips × pip / 2`.

- **Fills.** Every fill happens at a published daily rate adjusted by half the assumed spread. Long entry `mid + h`, long exit `mid − h`. Short entry `mid − h`, short exit `mid + h`.
- **Size.** `riskUSD = equity × risk% / 100`. `rawUnits = riskUSD / (stopPips × pip × q2u(entry))`. `units = floor(rawUnits / 1000) × 1000` (whole micro lots; a tolerance of 1e-9 guards against floating-point error). If `units < 1000`: "This risk is too small for the smallest position (1,000 units). Raise the risk or tighten the stop."
- **Margin.** `margin = units × mid(entry) × q2u(entry) / leverage`. If `margin > equity`: "This position needs ${margin} of margin and the account has ${equity}. Lower the risk, widen the stop or raise the leverage."
- **Levels.** Long: `stop = mid(entry) − stopPips × pip`, `target = mid(entry) + targetR × stopPips × pip`. Short: mirrored.
- **Each new day**, in this order: (1) margin close-out if `equity ≤ 0.5 × margin`; (2) stop if the day's mid is at or beyond the stop; (3) target if the day's mid is at or beyond the target. Each closes the position at that day's rate, not at the level. This is the central simplification: with one rate a day there is no way to know what happened between two rates, so the Player never fills at a price that was not published.
- **Profit and loss.** `pnlUSD(t) = direction × units × (exitPrice(t) − entryPrice) × q2u(t)`. `equity = balance + open pnlUSD`.
- **R multiple.** `R = pnlUSD / (units × stopPips × pip × q2u(entry))`.
- **Zero floor.** If a close leaves the balance below zero, the balance is set to zero, the shortfall is recorded, and the session ends with an explanation of negative balance protection.
- **One position at a time.** Financing charges for holding overnight are not modelled.

Sources for the constants: the pip sizes and lot sizes are market conventions; the 50% margin close-out and the 30:1 default follow ESMA's retail CFD measures (cited on `/methodology` and in the leverage guide).

### Outputs

- **Chart.** SVG line of the daily rate, 180 days wide, drawn in the page's HTML by the server for the default state. Entry and exit markers, stop and target lines, optional moving averages, the current rate and date (or "Day 37" in blind mode).
- **Account strip.** Balance, equity, open profit or loss in dollars and R, margin in use.
- **Report.** Final equity and return, trades, win rate, average win and average loss in R, expectancy in R per trade, profit factor, largest drawdown in percent, longest losing streak, share of days with a position open, and the pair's own change over the session. An equity curve. A table of trades. A link that reloads the same session.
- **On this device.** The last ten finished sessions are kept in the browser's local storage and listed under the Player. Nothing is sent anywhere.

### Edge cases

- Data fails to load: the server-drawn chart stays, the controls are disabled, and a message offers a retry.
- Start date on a weekend or holiday: snaps to the next published day.
- A pair with a shorter history (USD/MXN starts in 2008): date limits follow the pair.
- Spread of zero, risk of 100%, leverage of 1:1: all allowed, all handled by the same rules.
- Opening a trade on the last day of a session: not offered; the ticket is disabled.
- End of data reached with a position open: closed at the last rate.
- An invalid or unknown value in the URL: ignored, the default is used.

### Worked examples to verify against

All rates are from the dataset as generated (pairs without the euro are calculated and rounded to six decimals, or four for yen pairs).

1. **Sizing.** EUR/USD on 2020-03-02 (rate 1.1122), equity $10,000, risk 1%, stop 150 pips. `rawUnits = 100 / (150 × 0.0001 × 1) = 6,666.67` → **6,000 units** (0.06 lots). Margin at 30:1: `6,000 × 1.1122 / 30 =` **$222.44**.
2. **A stop that could not protect.** EUR/CHF long on 2015-01-14 at mid 1.2010, spread 2 pips, risk 1%, stop 100 pips, `q2u = 0.98043297`. `rawUnits = 10,199.58` → **10,000 units**. Entry 1.2011, stop level 1.1910. Next day's mid is 1.0280: stop triggered, exit 1.0279, `q2u = 1.13891051`. `pnl = 10,000 × (1.0279 − 1.2011) × 1.13891051 =` **−$1,972.59**, which is **−20.12R** against a planned risk of $98.04.
3. **A target reached.** USD/JPY short on 2024-07-11 at mid 161.5753, spread 1 pip, risk 1%, stop 200 pips, target 2R, `q2u = 0.00618906`. `rawUnits = 8,078.77` → **8,000 units**. Entry 161.5703, stop 163.5753, target 157.5753. Mids on the following days: 158.7420, 158.0086, 158.3654, then 156.5850 on 2024-07-17, which is beyond the target. Exit 156.5900, `q2u = 0.00638631`. `pnl = 8,000 × (161.5703 − 156.5900) × 0.00638631 =` **+$254.45**, **+2.57R**, four trading days.
4. **Rounding at an exact multiple.** GBP/USD long on 2016-06-23 at mid 1.486912, spread 1 pip, risk 2%, stop 100 pips. `rawUnits = 200 / 0.01 = 20,000` → **20,000 units** exactly (must not round down to 19,000). Entry 1.486962. Next day's mid 1.370402, exit 1.370352, `pnl =` **−$2,332.20**, **−11.66R**, balance $7,667.80.

### State and sharing

The URL carries `pair`, `from` (date), `days`, and, when changed from the default, `lev`, `spread`. In blind mode the start is carried as `at` (the day's index in base 36) so the address does not show the date. Scenario and pair pages set their own starting state and accept the same parameters.

## 3b. Calculators

Each is a client form on a static page with the default example already worked out in the HTML. Rates for conversion come from the latest day in the dataset, shown with its date, and every rate field can be overwritten. Account currencies: USD, EUR, GBP, JPY, CHF, AUD, CAD, NZD.

| Calculator | Formula | Worked examples (rates of 2026-12-04) |
|---|---|---|
| Position size | `units = (balance × risk%) / (stopPips × pip × quoteToAccount)` | $10,000, 1%, 50 pips, EUR/USD → 20,000 units (0.20 lots). $5,000, 2%, 40 pips, USD/JPY at 161.0499 → 40,262 units. $10,000, 1%, 100 pips, EUR/GBP with GBP/USD 1.294882 → 7,722 units |
| Pip value | `value = units × pip × quoteToAccount` | 100,000 EUR/USD → $10.00. 100,000 USD/JPY at 161.0499 → $6.21. 10,000 EUR/USD → $1.00 |
| Margin | `margin = units × baseToAccount / leverage` | 100,000 EUR/USD at 1.0801, 30:1 → $3,600.33. Same at 50:1 → $2,160.20. Same at 1:1 → $108,010.00 |
| Risk-reward | `breakeven win rate = 1 / (1 + RR)`; `expectancy (R) = winRate × RR − (1 − winRate)` | RR 2 → 33.33%. RR 1 → 50%. Win rate 40%, RR 2 → +0.20R per trade |

Validation: every number must be finite and greater than zero; risk at most 100%; messages name the field in plain words.

## 3c. The agent API and MCP server (added after launch)

For developers who want to test an AI trading agent on the Player's replays. The agent receives the rates up to the current day, sends a decision, and the server applies it with the same engine functions the Player uses (`src/lib/engine.ts`), so every rule in section 3 holds unchanged.

**Stateless.** Nothing is stored. The whole session travels in a token: the setup (pair, start index, length, leverage, spread in tenths of a pip, blind flag, history, scenario) and every action taken (day, buy/sell/close/end, risk in hundredths of a percent, stop in hundredths of a pip, target in hundredths of R), packed into bytes, compressed with raw deflate and encrypted with AES-256-GCM under a key derived from `AGENT_TOKEN_SECRET`. Each request decrypts the token, replays the actions through the engine, applies the new action, moves forward and returns a new token. Encryption keeps a blind session's pair and dates from the agent, and the authentication tag rejects edited tokens. Values are rounded to the token's precision before they are applied, so a replay always matches. Code: `src/lib/agent/token.ts`, `run.ts`, `api.ts`; tests in `run.test.ts`.

**Endpoints.** `GET /api/v1` describes the API (pairs, scenarios, rules, limits, data dates). `POST /api/v1/sessions` starts a session: `pair` (or "random"), `scenario`, `start` (date or "random", default random), `days` (20 to 1000, default 250), `blind`, `seed`, `leverage`, `spreadPips`, `history` (0 to 1000, default 180). `POST /api/v1/sessions/step` takes `token`, `action` (`hold`, `buy`/`sell` with `riskPct`, `stopPips` or `stopPct`, `targetR`; `close`; `end`) and `days` (0 to 1000, default 1). Responses carry `token`, `session`, `observation` (day, date, price, newly revealed rates, account, position), `events`, `done`, `report` and `runUrl` when done. Errors are `{error: {code, message, docs}}` with status 400, 409, 413 or 422. CORS is open.

**MCP.** `/mcp`, Streamable HTTP, stateless, built with `mcp-handler`. Tools `get_markets`, `start_session`, `step_session` take the same schemas (`zod`, shared in `api.ts`) and return the same JSON.

**Blind mode.** Hides the pair, dates, scenario, pip size and spread; prices become an index (rate ÷ rate on day 0 × 100); stops must be given as `stopPct`. A random pair and start are drawn, repeatable with `seed`. The report at the end reveals everything.

**Limits.** 300 positions per session (keeps tokens short); 32 KB request bodies. A new token is under 100 characters and each trade adds roughly 20.

**Run page.** `runUrl` is `/agents/run?t=<token>` on the origin that served the request. The page replays the token and shows the setup, statistics, chart with markers, equity curve and trades. A link that cannot be read, or a session not yet ended, gets a notice instead.

**Key.** On Vercel the build and every function require `AGENT_TOKEN_SECRET` (set for Production and Preview). Locally, without it, the server makes a random key at start-up, shared across bundles through `globalThis`; tokens then stop working on restart. Changing the secret invalidates every token and run link.

## 4. Data

| Data | Where it comes from | Stored as | Refreshed |
|---|---|---|---|
| Daily euro reference rates, 1999-01-04 to 2026-12-04 (7,151 days) | ECB, `https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.zip`, downloaded 2026-12-07. Reuse terms read at `https://www.ecb.europa.eu/services/disclaimer/html/index.en.html`: free use, the ECB cited as the source, modifications stated | `data/ecb/eurofxref-hist.csv` (source), `public/data/rates/<PAIR>.json` (generated: day offsets, rates, `q2u`), `src/data/generated/latest.json` (latest rate per currency) | By running `pnpm data:update`, which downloads the file and regenerates. Not scheduled at launch |
| Pair list | chosen for this site | `src/data/pairs.ts` | by hand |
| Scenarios | dates and facts from primary sources, figures computed from the rates | `src/data/scenarios.tsx` | by hand |
| Affiliate registry | vendor pages, verified on the date stored per entry | `src/data/affiliates.ts` | by hand |
| AI crawler names | each vendor's documentation | `src/data/crawlers.ts` | by hand |

**Pairs (14).** Direct from the ECB: EUR/USD, EUR/GBP, EUR/JPY, EUR/CHF. Calculated from two euro rates: USD/JPY, GBP/USD, USD/CHF, AUD/USD, USD/CAD, NZD/USD, GBP/JPY, AUD/JPY, USD/ZAR, USD/MXN (from 2008-01-02). Default assumed spreads, stated as assumptions and editable: 1 pip for the seven majors, 2 pips for the crosses, 100 pips for USD/ZAR and USD/MXN.

## 5. Content at launch

### Guides

| # | Title | URL | The question it answers | Links to | Commercial links |
|---|---|---|---|---|---|
| 1 | How to practise forex trading without risking money | `/guides/practise-forex-without-money` | What are the ways to practise, and what is each good for? | Player, guides 2 and 3, methodology | none |
| 2 | What bar replay is and how to practise with it | `/guides/what-is-bar-replay` | What is replay, and what does a useful session look like? | Player, scenarios, guides 3 and 11 | none |
| 3 | Forex replay and backtesting tools compared | `/guides/forex-replay-tools-compared` | Which replay tool fits which need, and what do the free tiers allow? | Player, methodology, guide 2 | forex-tester, fx-replay, tradingview |
| 4 | The 1% rule worked out: how to size a forex position | `/guides/position-sizing-one-percent-rule` | How many units do I trade for a given risk? | Position size calculator, guides 5 and 8 | none |
| 5 | What a pip is and what it is worth | `/guides/pips-and-pip-value` | What is a pip and how much money is one? | Pip value calculator, guide 4, pairs | none |
| 6 | Leverage and margin: what the limits are and what a close-out is | `/guides/leverage-and-margin` | How much can a retail trader borrow, and what happens when it goes wrong? | Margin calculator, Swiss franc scenario, guide 10 | none |
| 7 | Risk-reward and win rate: the breakeven table | `/guides/risk-reward-and-win-rate` | What win rate do I need at a given risk-reward? | Risk-reward calculator, guides 8 and 11 | none |
| 8 | Drawdown and recovery: why a 50% loss needs a 100% gain | `/guides/drawdown-and-recovery` | How hard is it to recover a loss? | Position size calculator, guides 4 and 7 | none |
| 9 | Who trades forex: the players in the currency market | `/guides/who-trades-forex` | Who is on the other side, and how big is the market? | Pairs, guide 10, Player | none |
| 10 | How many retail forex traders lose money | `/guides/how-many-forex-traders-lose-money` | What do regulators' figures say? | Guides 6 and 1, Player | none |
| 11 | How to read a replay session report | `/guides/reading-your-session-report` | What do expectancy, R and profit factor mean? | Player, guides 7 and 8 | none |

### Forex 101

One page at `/forex-101`, added on 2026-12-07 at the owner's request: the whole subject from zero for someone who has never traded. Twelve chapters (what forex is, who trades, reading a pair, gaining and losing, pips and lots, costs, leverage and margin, limiting a loss, what moves rates, how an individual trades, how risky it is, how to start on paper), each ending with links to the guide or calculator that goes deeper. The content is `src/content/forex-101.tsx`; the same rules as the guides apply. It is linked from the main navigation, the footer, the home page and the guides hub. It carries no affiliate links.

### Scenarios

| # | Title | URL | Pair, start | Key dates in the data |
|---|---|---|---|---|
| 1 | The day the Swiss franc floor broke | `/scenarios/swiss-franc-2015` | EUR/CHF, 2014-12-01 | 2015-01-14 → 2015-01-15 |
| 2 | The pound after the Brexit vote | `/scenarios/brexit-vote-2016` | GBP/USD, 2016-05-23 | 2016-06-23 → 2016-06-24 |
| 3 | The euro falls to parity | `/scenarios/euro-parity-2022` | EUR/USD, 2022-05-02 | 2022-07-14, low 2022-09-28 |
| 4 | The yen carry trade unwinds | `/scenarios/yen-carry-unwind-2024` | USD/JPY, 2024-06-03 | 2024-07-11 → 2024-08-05 |
| 5 | The 2008 financial crisis | `/scenarios/financial-crisis-2008` | EUR/USD, 2008-07-01 | high 2008-07-15, 2008-10-27 |
| 6 | The euro's low in 2000 | `/scenarios/euro-low-2000` | EUR/USD, 2000-08-01 | 2000-09-22, low 2000-10-26 |
| 7 | The dash for dollars, March 2020 | `/scenarios/dash-for-dollars-2020` | AUD/USD, 2020-02-03 | March 2020 |
| 8 | The pound and the mini-budget | `/scenarios/pound-mini-budget-2022` | GBP/USD, 2022-08-01 | 2022-09-23 → 2022-09-28 |

A scenario or guide is dropped from the launch if its facts cannot be verified at a primary source; it then moves to the roadmap in `LAUNCH.md`.

**Rules for this site's content.**
- Figures about rates come from the dataset and are computed at build time, never typed by hand.
- Event facts come from central banks, regulators, governments and the BIS, linked where they are stated. A major news organisation is acceptable only for what officials did not publish.
- Vendor facts come from the vendor's own page, with the date checked. No prices in page text; link to the pricing page.
- Never: advice to buy or sell, signals, forecasts, promises or examples of profit as an outcome to expect, "we tested", broker recommendations, invented traders or testimonials.
- Every page that discusses trading real money says that most retail accounts lose and links to the sourced guide.
- Each query has one owner: the home page owns "forex replay simulator"; guide 2 owns "what is bar replay"; guide 3 owns tool comparisons; a calculator page owns its calculation and the matching guide owns the concept.

## 6. Search

- **Queries the site is built to answer.** Home: free forex replay simulator, practise forex no sign up, forex trading simulator historical data. Pair pages: "{pair} history", "{pair} all-time high", "biggest daily move {pair}". Scenarios: "swiss franc 2015", "pound brexit vote fall", "euro dollar parity 2022", and the rest by event. Calculators: position size calculator, pip value calculator, forex margin calculator, risk reward calculator. Guides: the questions in section 5.
- **Structured data.** Home: `WebSite`, `Organization`, `WebApplication`, `FAQPage`. Pair and scenario pages: `BreadcrumbList`, `WebApplication`; scenarios also `Article`. Calculators: `WebApplication`, `BreadcrumbList`, `FAQPage` where questions are on the page. Guides: `Article`, `BreadcrumbList`, `FAQPage` where questions are on the page. Hubs: `ItemList`, `BreadcrumbList`. No ratings or review markup.
- **Redirects from the domain's old URLs:** none. The domain never had content.

## 7. Monetization

- **Affiliate programs.** Forex Tester, FX Replay and TradingView appear as affiliate links in two places only: guide 3 and the methodology section on intraday replay. The Player's report does not carry affiliate links; it links to guide 3, which has the disclosure above its first link (changed during the build, so that no commercial link sits inside the tool). All through the registry and `AffiliateLink`; tracking parameters are added only when an ID is set.
- **Ad slots.** `below-report` under the Player's results area on the home, pair and scenario pages; `guide-mid` after the first section of a guide; `guide-end` and `page-end` at the end of guides, calculators and hubs. Nothing above a tool.
- **Sponsorship.** `/advertise` offers a labelled "Supported by" line in the footer of the Player panel and sponsored guides marked as such. A sponsor is added through data.
- **Newsletter.** Component prepared and off.
- **Brokers.** No broker links at launch. `MONETIZATION.md` explains the option and its regulatory risk.
- **Everything is off at launch** and switches on from `src/site.config.ts`.

## 8. Technical

- **Stack:** Next.js (App Router, TypeScript, Tailwind) on Vercel, as scaffolded by `create-next-app`. Version-specific rules come from `node_modules/next/dist/docs/`.
- **Dependencies beyond the scaffold:** `@vercel/analytics` (visits), `vitest` (tests); for the agent API, `mcp-handler`, `@modelcontextprotocol/server` and `zod`. Guides are typed TSX modules, so no Markdown toolchain is needed. The chart is hand-written SVG.
- **Rendering and caching:** every page is static. The Player and calculators run in the browser. The Player fetches one static JSON file per pair (about 80 KB before compression). No server work per visit.
- **Tests:** rate generation (cross rates, rounding, `q2u`), the simulation engine against the four worked examples and the edge cases, the calculators against their worked examples, statistics for pair pages, date snapping.
- **No database, no login, no paid services.** One secret since the agent API: `AGENT_TOKEN_SECRET` on Vercel (section 3c).

## 9. Out of scope for launch

- Intraday data and candlesticks: needs a licensed price feed.
- Weekly candles built from daily rates: a possible later view; the line is the honest picture of one rate a day.
- Accounts, saved sessions across devices, leaderboards (including one for agents): need a database.
- More than one open position, pending orders, trailing stops, financing charges: each adds rules a beginner has to learn before the first trade.
- Account currencies other than USD in the Player (the calculators support eight).
- An AI review of a session: billed per use; the owner has not asked for it.
- A scheduled data refresh: the script ships, the schedule is a task in `LAUNCH.md`.
- Broker comparisons and broker affiliate links: see section 7.

## 10. Done means

- [ ] The Player works and matches every worked example in section 3
- [ ] The calculators match every worked example in section 3b
- [ ] Every page in section 2 exists and every guide and scenario in section 5 is written or moved to the roadmap with the reason
- [ ] `lint`, tests and `build` pass
- [ ] `site_check.py` reports no errors locally and on the live site
- [ ] The site has been looked at on desktop and phone widths
- [ ] Live on Vercel, repository connected, domain attached
- [ ] `MONETIZATION.md` and `LAUNCH.md` written

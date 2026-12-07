# Research notes

Facts read from each source's own page on 2026-12-07, kept so a later session does not have to repeat the lookups. Confirm again before publishing.

## Affiliate programs

| Program | Terms as stated | Page |
|---|---|---|
| Forex Tester | "25% recurrent commission", "180-day cookie lifespan", PayPal payouts; minimum payout not stated | https://forextester.com/affiliates/ |
| FX Replay | "20% recurring", 60-day cookie, 15% discount for referred users; the page gives both $50 and $100 as the payout threshold | https://fxreplay.com/affiliate |
| TradingView | Fixed one-time commission per eligible first subscription (monthly/annual: Essential $10/$60, Plus $25/$100, Premium $50/$120, Ultimate $200/$400); 90-day cookie; monthly PayPal payouts. The 30% recurring rate is only for partners who joined before 10 May 2023 | https://www.tradingview.com/partner-rules/ |
| LuxAlgo | "30% recurring", 90-day cookie, $50 minimum | https://www.luxalgo.com/affiliates/ |
| TradesViz, MetaTrader 5 | No affiliate program found | |

## Replay tools (for the comparison guide)

- **FX Replay** (https://fxreplay.com/): browser; sign-up required; free plan "2 backtesting sessions", "1 indicator", 50 trades per session (https://fxreplay.com/pricing).
- **Forex Tester Online** (https://forextester.com/): web app; free plan needs sign-up, "No credit card. No trial clock.", 100 days and 100 trades per project, 3 active projects (https://forextester.com/free-plan/). The desktop version is Windows, one-time licence.
- **TradingView** (link to https://www.tradingview.com/features/): Basic plan has "Historical data by the minute: Not included", daily and higher: all; "Trading in bar replay: Included" on all plans (https://www.tradingview.com/pricing/).
- **TradesViz** (https://www.tradesviz.com/tradingsimulator-features/): guest demo "No signup required" on S&P futures or one Indian stock; the free Daily Drill needs a free account; any symbol on any date needs the Platinum plan.
- **MetaTrader 5 Strategy Tester** (https://www.metatrader5.com/en/automated-trading/strategy-tester): built for testing robots; its own pages do not describe manual trading in visual mode.
- **LuxAlgo Vela replay** (https://www.luxalgo.com/features/replay/): needs a free account; free charts capped at 5,000 historical bars.

## AI crawler names (for `src/data/crawlers.ts`)

- OpenAI: `GPTBot` (training), `OAI-SearchBot` (search), `ChatGPT-User` (user fetch). https://developers.openai.com/api/docs/bots
- Anthropic: `ClaudeBot` (training), `Claude-SearchBot` (search), `Claude-User` (user fetch). https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- Perplexity: `PerplexityBot` (search), `Perplexity-User` (user fetch). https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- Google: `Googlebot` (search), `Google-Extended` (training control token). https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- Microsoft: `bingbot`. https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0
- Apple: `Applebot` (search), `Applebot-Extended` (training control token). https://support.apple.com/en-us/119829
- Meta: `meta-externalagent` (training), `Meta-WebIndexer` (search), `Meta-ExternalFetcher` (user fetch). https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- Common Crawl: `CCBot`. https://commoncrawl.org/ccbot

## Regulation (for the leverage guide and /methodology)

- **ESMA, 2018.** "30:1 for major currency pairs; 20:1 for non-major currency pairs, gold and major indices"; "A margin close out rule on a per account basis... (at 50% of minimum required margin)"; "Negative balance protection on a per account basis"; a standardised risk warning with the provider's percentage of losing retail accounts. https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors
- Applied "from 1 August 2018 for CFDs" (https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options) and expired on 31 July 2019 because "most national competent authorities (NCAs) have taken permanent national product intervention measures... at least as stringent as ESMA's measures" (https://www.esma.europa.eu/press-news/esma-news/esma-ceases-renewal-product-intervention-measures-relating-contracts).
- **FCA, PS19/18**, in force "1 August 2019 for CFDs": "Limit leverage to between 30:1 and 2:1"; "Close out a customer's position when their funds fall to 50% of the margin needed to maintain their open positions on their CFD account"; "guarantee a client cannot lose more than the total funds in their trading account". https://www.fca.org.uk/publications/policy-statements/ps19-18-restricting-contract-difference-products-sold-retail-clients
- **US, 17 CFR 5.9**: security deposit of "2% of the notional value of the retail forex transaction for major currency pairs and 5%... for all other currency pairs" (50:1 and 20:1 by arithmetic). https://www.law.cornell.edu/cfr/text/17/5.9
- **NFA** lists the 2% currencies: "the British pound, the Swiss franc, the Canadian dollar, the Japanese yen, the Euro, the Australian dollar, the New Zealand dollar, the Swedish krona, the Norwegian krone, and the Danish krone". https://www.nfa.futures.org/rulebooksql/rules.aspx?Section=7&RuleID=SECTION%2012
- **US disclosure, 17 CFR 5.5**: dealers disclose, "for each of the most recent four calendar quarters", "The percentage of such accounts that were profitable during the quarter". The mandated risk statement says "YOU MAY LOSE MORE THAN YOU DEPOSIT", so there is no negative balance protection rule (inferred from that text, not stated as such). https://www.law.cornell.edu/cfr/text/17/5.5

## How many retail traders lose (for guide 10)

- ESMA: "74-89% of retail accounts typically lose money on their investments, with average losses per client ranging from €1,600 to €29,000" (from national regulators' analyses). Same ESMA 2018 URL as above.
- AMF France, 13 October 2014: 14,799 active clients over four years; "Un taux de clients perdants de plus de 89%" (table: 89.4%); average result −€10,887 per client. https://www.amf-france.org/sites/institutionnel/files/contenu_simple/rapport_etude_analyse/epargne_prestataire/Etude%20des%20resultats%20des%20investisseurs%20particuliers%20sur%20le%20trading%20de%20CFD%20et%20de%20Forex%20en%20France.pdf
- CFTC, 2 August 2022: "about one-third of customers at registered OTC forex dealers made a profit, while two-thirds lost money", disclosures "from Q2 2021 through Q1 2022". https://www.cftc.gov/PressRoom/PressReleases/8566-22
- FCA, 2016: "82% of clients lost money on these products". https://www.fca.org.uk/news/press-releases/fca-proposes-stricter-rules-contract-difference-products
- FCA, December 2025: "In 2022, we found that approximately 80% of customers lose money when investing in CFDs." https://www.fca.org.uk/publication/discussion/dp25-3.pdf
- ASIC, FY2023-24: "68% of retail clients lost money, with net losses of $458 million (including $73 million in fees)". https://download.asic.gov.au/media/tq0he35c/rep828-published-20-january-2026.pdf

## BIS Triennial Survey 2025 (for guide 9)

- Preliminary (30 September 2025): "$9.6 trillion per day in April 2025... up 28% from $7.5 trillion". https://www.bis.org/statistics/rpfx25_fx.htm
- Revised: "$9.5 trillion per day in April 2025, a 27% increase". https://www.bis.org/publications/qr-202512/global-fx-markets-when-hedging-takes-centre-stage . Final results were released in June 2026 (https://www.bis.org/statistics/rpfx25.htm); the final annex total is $9,510,240 million.
- Preliminary shares: spot "$3 trillion... 31%", outright forwards "$1.8 trillion, or 19%", FX swaps "$4 trillion", 42%, options 7%, currency swaps about 2%. Dollar "on one side of 89.2% of all trades"; euro 28.9%; yen 16.8%; sterling 10.2%; renminbi 8.5%. Pairs: USD/EUR 21.2%, USD/JPY 14.3%, USD/CNY 8.1%, USD/GBP 7.6%, USD/CAD 5.3%. "Inter-dealer trading accounted for 46%"; other financial institutions 50%; non-financial customers 5%. Top four centres "accounted for 75%"; UK and US "approximately 38% and 19%"; Singapore 11.8%; Hong Kong 7.0%.
- Retail: the 2025 table shows "Retail-driven 242" ($ billions; BIS states no share). The 2013 survey: "retail trading accounted for 3.5% and 3.8% of total and spot turnover, respectively". https://www.bis.org/publications/qr-201312/anatomy-global-fx-market-through-lens-2013-triennial-survey

## Conventions

- CFTC glossary: "Pip: The smallest price unit of a commodity or currency." https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CFTCGlossary/index.htm
- Pip sizes (fourth decimal; second for yen pairs), lot sizes and market hours could not be read at a regulator or exchange page. Present them as market conventions, not as sourced facts.

## Event facts for the scenarios

1. **Swiss franc.** SNB, 15 January 2015: "The Swiss National Bank (SNB) is discontinuing the minimum exchange rate of CHF 1.20 per euro."; sight deposit rate lowered "by 0.5 percentage points, to −0.75%". https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2015/pre_20150115/publications0_en/pre_20150115.en.pdf . Introduced 6 September 2011: "With immediate effect, it will no longer tolerate a EUR/CHF exchange rate below the minimum rate of CHF 1.20"; "prepared to buy foreign currency in unlimited quantities." https://www.snb.ch/public/asset/en/www-snb-ch/publications/communication/press-releases/2011/pre_20110906/publications0_en/pre_20110906.en.pdf
2. **Brexit vote.** 23 June 2016 (https://www.gov.uk/government/topical-events/eu-referendum). Leave 17,410,742, Remain 16,141,241, turnout 72.2% (Electoral Commission, archived copy). BBC: Leave 51.9%, Remain 48.1% (https://www.bbc.co.uk/news/politics/eu_referendum/results). Bank of England, 24 June 2016: "stands ready to provide more than £250bn of additional funds through its normal facilities" (https://www.bankofengland.co.uk/news/2016/june/statement-from-the-governor-of-the-boe-following-the-eu-referendum-result).
3. **Euro parity.** 12 July 2022: "the euro was at a low of $1, its weakest in more than 20 years" (https://www.aljazeera.com/economy/2022/7/12/euro-hits-us-dollar-parity-for-first-time-in-20-years). Fed, 15 June 2022: range raised "to 1‑1/2 to 1-3/4 percent"; 27 July 2022: "to 2-1/4 to 2-1/2 percent" (https://www.federalreserve.gov/newsevents/pressreleases/monetary20220615a.htm, .../monetary20220727a.htm). ECB, 21 July 2022: "decided to raise the three key ECB interest rates by 50 basis points" (https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220721~53e5bdd317.en.html); the previous rise took effect in July 2011 (ECB rate table).
4. **Yen 2024.** Bank of Japan, 31 July 2024: "encourage the uncollateralized overnight call rate to remain at around 0.25 percent" (https://www.boj.or.jp/en/mopo/mpmdeci/mpr_2024/k240731a.pdf). Ministry of Finance: intervention of ¥3,167.8 billion on 11 July and ¥2,367.0 billion on 12 July 2024, dollars sold and yen bought (https://www.mof.go.jp/english/policy/international_policy/reference/feio/quarter/2024_3Qe.html). 5 August: Nikkei 225 fell 12.4%, "the worst day for the index since the "Black Monday" of 1987" (https://www.cnbc.com/2024/08/05/asia-markets.html).
5. **2008.** Lehman Brothers filed under Chapter 11 on 15 September 2008 (https://www.sec.gov/Archives/edgar/data/806085/000110465908059632/a08-22764_4ex99d2.htm). 8 October 2008: "the Bank of Canada, the Bank of England, the European Central Bank, the Federal Reserve, Sveriges Riksbank, and the Swiss National Bank are today announcing reductions in policy interest rates"; Fed cut "50 basis points to 1-1/2 percent" (https://www.federalreserve.gov/newsevents/pressreleases/monetary20081008a.htm); ECB "reduced by 50 basis points to 3.75 %" (https://www.ecb.europa.eu/press/pr/date/2008/html/pr081008.en.html).
6. **Euro 2000.** ECB, 22 September 2000: "On the initiative of the European Central Bank, the monetary authorities of the United States and Japan joined with the European Central Bank in concerted intervention in exchange markets" (https://www.ecb.europa.eu/press/pr/date/2000/html/pr000922.en.html); Canada and the United Kingdom also joined, and it was the ECB's first intervention since the euro's introduction (ECB Annual Report 2000, https://www.ecb.europa.eu/pub/pdf/annrep/ar2000en.pdf). ECB, 3 November 2000: "The ECB has intervened today in the foreign exchange market" (https://www.ecb.europa.eu/press/pr/date/2000/html/pr001103.en.html); further on 6 and 9 November per the Annual Report.
7. **March 2020.** WHO, 11 March 2020: "COVID-19 can be characterized as a pandemic" (https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020). Fed, 15 March: coordinated action with five central banks, swap pricing lowered "by 25 basis points" (https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315c.htm). Fed, 19 March: temporary swap lines with nine more central banks, including the Reserve Bank of Australia, "up to $60 billion each" or "$30 billion each" (https://www.federalreserve.gov/newsevents/pressreleases/monetary20200319b.htm).
8. **Mini-budget.** Growth Plan delivered 23 September 2022 (https://www.gov.uk/government/publications/the-growth-plan-2022-documents). Reuters, 26 September: sterling fell "as much as 4.9% to an all-time nadir of $1.0327" (https://finance.yahoo.com/news/forex-sterling-crumbles-record-low-055245681.html). Bank of England, 28 September 2022: "the Bank will carry out temporary purchases of long-dated UK government bonds from 28 September" (https://www.bankofengland.co.uk/news/2022/september/bank-of-england-announces-gilt-market-operation).

Not verified: the clock time of the SNB announcement, the time the referendum result was declared, and the month the euro was last below parity before 2022.

## Read later on 2026-12-07 (for the scenarios and the home page)

- ECB reference rates page: "The reference rates are usually updated at around 16:00 CET every working day, except on TARGET closing days. They are based on the daily concertation procedure between central banks across Europe, which normally takes place around 14:10 CET. The reference rates are published for information purposes only. Using the rates for transaction purposes is strongly discouraged." https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
- ECB key interest rates table: the rise effective 27 July 2022 was the first since 13 July 2011. https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html
- Fed, 16 December 2008: "decided today to establish a target range for the federal funds rate of 0 to 1/4 percent". https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm
- Fed, 19 March 2020: the new swap lines "are designed to help lessen strains in global U.S. dollar funding markets". Same URL as in scenario 7.
- BIS Bulletin 90: "The market turbulence and carry trade unwind of August 2024". https://www.bis.org/publ/bisbull90.htm
- BBC referendum results page also carries the vote counts (Leave 17,410,742, Remain 16,141,241) and turnout 72.2%.
- From the dataset: EUR/USD was last below 1.0000 before 2022 on 2002-12-05; in 2022 it was below 1.0000 on 47 published days, from 2022-08-23 to 2022-11-10.

## Basics, for /forex-101 (read on 2026-12-07)

- **SEC investor bulletin, 20 July 2011**, "Foreign Currency Exchange (Forex) Trading For Individual Investors". https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/foreign
  - "A foreign currency exchange rate is a price that represents how much it costs to buy the currency of one country using the currency of another country."
  - "Currencies are identified by three-letter abbreviations." "Forex transactions are quoted in pairs of currencies (e.g., GBP/USD) because you are purchasing one currency with another currency."
  - "When the value of one currency rises relative to another, traders will earn profits if they purchased the appreciating currency, or suffer losses if they sold the appreciating currency."
  - Quoting is not uniform: a rising yen quote in dollars-per-yen terms and a rising USD/JPY mean opposite things; "there are no required uniform quoting conventions in the forex market".
  - "the "ask" is a price that represents how much you will need to spend in order to purchase a currency, and the "bid" is a price that represents the (lower) amount that you will receive if you sell the currency. The difference between the bid and ask prices is known as the "bid-ask spread," and it represents an inherent cost of trading".
  - "Some dealers charge a per-trade commission, while others charge a mark-up by widening the spread between the bid and ask prices that they quote to investors. When a dealer advertises a transaction as "commission-free," you should not assume that the transaction will be executed without cost to you."
  - "Leverage entails using a relatively small amount of capital to buy currency worth many times the value of that capital." "With leverage, even a small move against your position could wipe out your entire investment. You may also be liable for additional losses beyond your initial deposit, depending on your agreement with the dealer."
  - Three ways to trade: a CFTC-regulated exchange (currency futures), an SEC-regulated exchange (currency options), or the off-exchange market, where "an individual investor trades directly with a counterparty, such as a forex broker or dealer; there is no exchange or central clearinghouse."
  - "Unlike the regulated futures and options exchanges, there is no central marketplace in the retail off-exchange forex market." Dealers known as "market makers" "take the opposite side of any transaction".
  - "Banks, insurance companies, and other financial institutions, as well as large corporations use the forex markets to manage the risks associated with fluctuations in currency rates."
  - "The only funds that you should put at risk when speculating in foreign currency are those funds that you can afford to lose entirely".
  - Automated systems: "The use of any such system requires specialized knowledge and comes with its own risks, including a misunderstanding of the system parameters, incorrect data that can lead to unintended trades, and the ability to trade at speeds greater than what can be monitored manually and checked."
  - "Beware of get-rich-quick investment schemes that promise significant returns with minimal risk through forex trading."
- **CFTC customer advisory**, "Eight Things You Should Know Before Trading Forex". https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html
  - "You are trading against the dealer." "When you buy, your dealer is the seller; when you sell, your dealer is the buyer."
  - "Most OTC forex customers lose money when all credits, financing charges, fees, and other expenses are factored in."
  - "The dealer controls the trading platform."
  - "a 2 percent margin requirement means you could open a $100,000 position with only $2,000 in your account."
  - "Registration alone may not protect you from fraud, but most frauds are conducted by unregistered dealers and individuals."
  - Warning signs listed: being approached on social media or dating apps, "Promising outsized and often guaranteed returns in a short amount of time", leverage "higher than legally allowed in the United States", "Accepting only bitcoin, ethereum, or other digital assets as payment".
  - "You should never have to pay more money to get your money back."
- **Checking a firm.** CFTC: "Visit the NFA BASIC database to check: Registration, Disciplinary or regulatory history, Financial information" (https://www.cftc.gov/check; the database is at https://www.nfa.futures.org/basicnet/). FCA Firm Checker: "In the UK, almost all financial firms must be authorised or registered by us. While it won't remove all risk, using an authorised firm with the correct permissions will greatly reduce your risk of harm." (https://www.fca.org.uk/consumers/fca-firm-checker)
- **FCA on CFDs**: "contract for differences (CFD) products, which include spread betting and rolling spot foreign exchange (FX)"; "CFDs are high-risk products, which are not suitable for all retail consumers." https://www.fca.org.uk/firms/contract-for-differences
- **Bank of England explainer**, "Who sets exchange rates?". https://www.bankofengland.co.uk/explainers/who-sets-exchange-rates
  - "An exchange rate is just a price: the price of one country's currency in terms of another country's currency."
  - "The exchange rate for the pound is decided by supply and demand".
  - "These markets are a complex network of computers, rather than a physical market, allowing traders to buy and sell currencies 24 hours a day."
  - "Typically, if Bank Rate goes up, so does the strength of the pound. This is because higher interest rates in the UK lead investors to demand more pounds relative to other currencies."
- **New York Fed, Foreign Exchange Committee**: "The FX market, which operates 24 hours a day, is the largest and most liquid marketplace in the global economy." https://www.newyorkfed.org/fxc/about
- Not used because they refused automated requests (403): the Reserve Bank of Australia's explainers and ASIC's Moneysmart page on CFDs. Not verified at a source read directly: the days and hours of the trading week, lot names, and the terms "long", "short", "base currency" and "quote currency"; the page presents them as market vocabulary.
- CFTC advisory, footnote: "Registered OTC forex dealers must provide the percentage of profitable and not-profitable accounts upon request to any customer or prospective customer." Also: "Your ability to close or offset positions is limited to your dealer." CFTC check page: "Verify the registration status and disciplinary history of the person or firm selling a product or strategy before researching the risks or potential returns of the trade itself."
- SEC bulletin: "check with several different firms and compare their charges as well as their services"; "consult a financial adviser knowledgeable in forex trading, and investigate any firms offering to trade forex for you before making any investment decisions"; margin is deposited "in order to purchase or sell an off-exchange forex contract".

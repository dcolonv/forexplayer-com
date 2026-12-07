# Forex Player: execution plan

Built from [SPEC.md](SPEC.md). Each milestone ends with the site building, a commit, and a push. Tick items as they are finished; this file is how an interrupted run knows where to pick up.

## M0 · Scaffold
- [x] Scaffold with `npx create-next-app@latest` into the repository; untouched scaffold builds
- [x] Install the companion skills (`install_skills.py`); `skills-lock.json` present
- [x] Read the bundled framework docs listed in the build guide, then the React companion skills
- [x] `agent-browser` CLI available; `next dev` running and `next-dev-loop` preflight passes
- [x] `src/site.config.ts` with name, `https://forexplayer.com`, language, nav, empty monetization IDs
- [ ] Remove scaffold leftovers; `CLAUDE.md` with project conventions
- [x] Commit: scaffold

## M1 · Data
- [x] `data/ecb/eurofxref-hist.csv` committed with its source and date
- [x] `scripts/build-data.mjs`: parse the CSV, build the 14 pairs with `q2u`, write `public/data/rates/<PAIR>.json` and `src/data/generated/latest.json`
- [x] `pnpm data:update` downloads the current file and regenerates
- [x] `src/data/pairs.ts` (pair list, pip sizes, default spreads) and `src/lib/rates.ts` (server-side loading)
- [x] Tests: cross rates, rounding, `q2u`, the rates used in the spec's worked examples
- [x] Commit: data pipeline

## M2 · Identity and layout
- [x] Theme tokens (palette, type, spacing) and fonts (Archivo, IBM Plex Sans, IBM Plex Mono)
- [x] Header with wordmark and nav, footer with attribution and risk statement, page container, prose layout
- [ ] Favicon, app icon, Open Graph image
- [ ] Commit: layout and identity

## M3 · The Player
- [x] `src/lib/engine.ts`: sizing, fills, levels, daily evaluation, close-out, zero floor, session statistics
- [x] Tests covering the four worked examples and the edge cases in the spec
- [x] Chart (SVG, server-drawn for the default state), transport controls, keyboard shortcuts
- [x] Order ticket with validation messages; account strip
- [x] Session report, equity curve, trade table, share link, blind mode reveal
- [x] URL state; sessions kept in local storage
- [ ] Home page around the Player: how it works, rules in brief, FAQ
- [x] Verified in the running app with `next-dev-loop`, and by hand against worked example 3
- [ ] Commit: the Player works

## M4 · Pairs and scenarios
- [x] `src/lib/stats.ts`: range, largest daily moves, yearly table; tests
- [ ] `/pairs` hub and `/pairs/[pair]` for the 14 pairs
- [ ] `src/data/scenarios.ts` with sourced facts; `/scenarios` hub and `/scenarios/[slug]`
- [ ] Scenario: Swiss franc 2015
- [ ] Scenario: Brexit vote 2016
- [ ] Scenario: euro parity 2022
- [ ] Scenario: yen carry unwind 2024
- [ ] Scenario: financial crisis 2008
- [ ] Scenario: euro low 2000
- [ ] Scenario: dash for dollars 2020
- [ ] Scenario: pound and the mini-budget 2022
- [ ] Commit: pairs and scenarios

## M5 · Calculators
- [x] `src/lib/calc.ts` with tests against the spec's worked examples
- [ ] Position size, pip value, margin, risk-reward pages with formula, examples and FAQ
- [ ] `/calculators` hub
- [ ] Commit: calculators

## M6 · Guides and monetization plumbing
- [x] Affiliate registry and `AffiliateLink`; disclosure component on pages with links
- [ ] `AdSlot` in the agreed positions, rendering nothing while unconfigured; `ads.txt` route
- [x] Guide template, `/guides` hub
- [ ] Guide 1: How to practise forex trading without risking money
- [ ] Guide 2: What bar replay is and how to practise with it
- [ ] Guide 3: Forex replay and backtesting tools compared
- [ ] Guide 4: The 1% rule worked out
- [ ] Guide 5: What a pip is and what it is worth
- [x] Guide 6: Leverage and margin
- [ ] Guide 7: Risk-reward and win rate
- [ ] Guide 8: Drawdown and recovery
- [ ] Guide 9: Who trades forex
- [ ] Guide 10: How many retail forex traders lose money
- [ ] Guide 11: How to read a replay session report
- [ ] `/advertise`; newsletter component prepared and off
- [ ] Internal links between guides, calculators, scenarios and the Player
- [ ] Commit: guides, monetization ready and switched off

## M7 · Trust and search
- [ ] Methodology, About, Editorial policy, Contact, Privacy, Terms, Disclosure
- [ ] `seo` and `seo-geo` companion skills read; per-page titles, descriptions, canonicals and share image; sitemap, robots, RSS, JSON-LD, `llms.txt`
- [ ] Unknown addresses return 404, including an unknown slug under each dynamic route
- [ ] Analytics component
- [ ] Verified in the running app with `next-dev-loop`
- [ ] Commit: trust pages and search plumbing

## M8 · Verify
- [ ] `lint`, tests, `build` pass; route table has no unintended dynamic pages
- [ ] `site_check.py` against the local production server: no errors, warnings resolved or explained
- [ ] Lighthouse `seo` and `agentic-browsing` run on home, a calculator, a hub and a guide; `seo-audit` worked through; defects fixed, not-measured items moved to LAUNCH.md
- [ ] AI crawlers get status 200 and the main content in the HTML; `/llms.txt` answers and lists real pages
- [ ] Interface code reviewed with `web-design-guidelines`; findings fixed
- [ ] Site opened with `agent-browser`: the Player used with real input, desktop and phone sizes, screenshots reviewed, no console errors
- [ ] README rewritten for this project
- [ ] Commit and push: ready to deploy

## M9 · Publish
- [ ] Vercel project created and linked; repository connected
- [ ] Production deployment succeeded
- [ ] `site_check.py` against the production alias: no errors
- [ ] Domain and `www` attached; DNS records obtained
- [ ] Web Analytics enabled

## M10 · Hand off
- [ ] `docs/MONETIZATION.md`
- [ ] `docs/LAUNCH.md` with live URL, DNS records, what to do next, content roadmap
- [ ] Final commit pushed; Git-triggered deployment confirmed

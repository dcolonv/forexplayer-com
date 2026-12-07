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
- [x] Home page around the Player: how it works, rules in brief, FAQ
- [x] Verified in the running app with `next-dev-loop`, and by hand against worked example 3
- [x] Commit: the Player works

## M4 · Pairs and scenarios
- [x] `src/lib/stats.ts`: range, largest daily moves, yearly table; tests
- [x] `/pairs` hub and `/pairs/[pair]` for the 14 pairs
- [x] `src/data/scenarios.ts` with sourced facts; `/scenarios` hub and `/scenarios/[slug]`
- [x] Scenario: Swiss franc 2015
- [x] Scenario: Brexit vote 2016
- [x] Scenario: euro parity 2022
- [x] Scenario: yen carry unwind 2024
- [x] Scenario: financial crisis 2008
- [x] Scenario: euro low 2000
- [x] Scenario: dash for dollars 2020
- [x] Scenario: pound and the mini-budget 2022
- [x] Commit: pairs and scenarios

## M5 · Calculators
- [x] `src/lib/calc.ts` with tests against the spec's worked examples
- [x] Position size, pip value, margin, risk-reward pages with formula, examples and FAQ
- [x] `/calculators` hub
- [x] Commit: calculators

## M6 · Guides and monetization plumbing
- [x] Affiliate registry and `AffiliateLink`; disclosure component on pages with links
- [x] `AdSlot` in the agreed positions, rendering nothing while unconfigured; `ads.txt` route
- [x] Guide template, `/guides` hub
- [x] Guide 1: How to practise forex trading without risking money
- [x] Guide 2: What bar replay is and how to practise with it
- [x] Guide 3: Forex replay and backtesting tools compared
- [x] Guide 4: The 1% rule worked out
- [x] Guide 5: What a pip is and what it is worth
- [x] Guide 6: Leverage and margin
- [x] Guide 7: Risk-reward and win rate
- [x] Guide 8: Drawdown and recovery
- [x] Guide 9: Who trades forex
- [x] Guide 10: How many retail forex traders lose money
- [x] Guide 11: How to read a replay session report
- [x] `/advertise`; newsletter component prepared and off
- [ ] Internal links between guides, calculators, scenarios and the Player
- [ ] Commit: guides, monetization ready and switched off

## M7 · Trust and search
- [x] Methodology, About, Editorial policy, Contact, Privacy, Terms, Disclosure
- [ ] `seo` and `seo-geo` companion skills read; per-page titles, descriptions, canonicals and share image; sitemap, robots, RSS, JSON-LD, `llms.txt`
- [x] Unknown addresses return 404, including an unknown slug under each dynamic route
- [x] Analytics component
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

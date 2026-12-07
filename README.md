# Forex Player

A free forex replay simulator: play back real daily exchange rates one day at a time, place paper trades sized by risk, and read a report of how the decisions held up. No account, nothing to install.

Site: https://forexplayer.com

## What is in it

- **The Player.** Replay of 14 currency pairs on the European Central Bank's euro reference rates, from 4 January 1999 onwards. Risk-based position sizing, leverage and margin close-out, a stop and an optional target, a session report with expectancy, drawdown and an equity curve, and a link that reloads the same days.
- **Scenarios.** Eight episodes from currency history (the Swiss franc in 2015, the Brexit vote, the euro at parity and others), each loaded in the Player and written up from primary sources.
- **Pair histories.** One page per pair: largest daily moves, a year-by-year table and the Player.
- **Calculators.** Position size, pip value, margin and risk-reward, each with its formula and worked examples.
- **Guides.** Eleven guides on practising, risk and the market, with sources.
- **Forex 101.** A beginner's course in twelve chapters, from what an exchange rate is to a first replay, with a glossary.
- **Agent API and MCP server.** A free JSON API at `/api/v1` and an MCP server at `/mcp` that let an AI agent trade the same replays one day at a time, with blind mode and a shareable report. Documentation at `/agents`. Stateless: the session travels in an encrypted token.
- **Trust pages.** How the Player works, about, editorial policy, disclosure, privacy, terms, contact.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Vitest. Every page is prerendered; the Player and the calculators run in the browser. The agent API and MCP server (`mcp-handler`, `zod`) are route handlers. Hosted on Vercel.

## Commands

```bash
pnpm install
pnpm dev            # development server
pnpm lint           # ESLint
pnpm test           # unit tests for the engine, the calculators and the data
pnpm build          # production build
pnpm data:update    # download the ECB file again and regenerate every pair
```

## Layout

| Path | What it holds |
|---|---|
| `src/site.config.ts` | Name, address, contact mailbox and every revenue setting |
| `src/lib/engine.ts`, `src/lib/calc.ts` | The simulation rules and the calculators' arithmetic, with tests |
| `src/components/player/` | The Player |
| `src/content/guides/` | The guides and their registry |
| `src/lib/agent/` | The agent API: the encrypted token, sessions replayed through the engine, the shared schemas |
| `src/app/api/v1/`, `src/app/mcp/` | The API's route handlers and the MCP server |
| `src/content/forex-101.tsx` | The Forex 101 course: chapters, glossary, questions and sources |
| `src/data/` | Pairs, scenarios, the page list, affiliate and crawler registries |
| `scripts/build-data.mjs` | Turns the ECB's file into the per-pair files in `public/data/rates/` |
| `docs/` | The idea, the spec, the plan, research notes, and the monetization and launch notes |

The agent API needs `AGENT_TOKEN_SECRET` (32 characters or more) on Vercel; locally it runs without one.

`CLAUDE.md` has the conventions for working on the project, including the rule that no rate or result is typed into prose by hand.

## Data

Exchange rates are the [euro foreign exchange reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) published by the European Central Bank, which allows reuse with attribution. Rates for pairs without the euro are calculated from two reference rates. They are published for information and are not tradable prices.

## Fonts

`src/assets/fonts/` holds Archivo and IBM Plex Mono, used to draw the share image, with their SIL Open Font Licences alongside.

## Not advice

Forex Player is an educational simulator. Nothing in it is investment advice, and results in a simulator say nothing about results with real money.

@AGENTS.md

# Forex Player

A free forex replay simulator on the ECB's daily euro reference rates, with pair histories, sourced scenarios, calculators and guides. Site: https://forexplayer.com. Read `docs/SPEC.md` before changing behaviour and `docs/LAUNCH.md` for what is planned next.

## Commands

| | |
|---|---|
| `pnpm dev` | Development server. Use a port of your own (`-p 4317`); never stop a process you did not start. |
| `pnpm lint` · `pnpm test` · `pnpm build` | All three must pass before a commit. |
| `pnpm typegen` | Regenerates the `PageProps<"/route">` types after adding a route. |
| `pnpm data:update` | Downloads the ECB file again and regenerates every pair in `public/data/rates/` and `src/data/`. |
| `python3 scripts/make-favicon.py` | Redraws `src/app/favicon.ico` from the play mark. |

## Where things are

- `src/site.config.ts`: the name, address, contact mailbox and every revenue setting. All absolute URLs are built from `site.url`.
- `src/lib/engine.ts`: the simulation rules (pure functions, tested in `engine.test.ts` against the worked examples in the spec). `src/lib/calc.ts`: the calculators' arithmetic.
- `src/lib/figures.server.ts`, `src/lib/examples.server.ts`: numbers for prose, computed from the data at build time.
- `src/components/player/`: the Player (reducer in `state.ts`, chart in `RateChart.tsx`).
- `src/content/guides/*.tsx` and `src/content/guides/index.ts`: the guides and their registry. `src/data/scenarios.tsx`: the scenarios. `src/data/pairs.ts`: the pairs.
- `src/content/forex-101.tsx`: the beginner's course at `/forex-101` (chapters, glossary, questions, sources); the page is `src/app/forex-101/page.tsx` and its exercise is `src/components/forex101/QuoteLab.tsx`.
- `src/lib/agent/`: the agent API. `token.ts` packs and encrypts a session; `run.ts` replays it through the engine and builds responses; `api.ts` holds the request schemas shared by `src/app/api/v1/` and the MCP server `src/app/mcp/route.ts`. Docs page `src/app/agents/page.tsx` (its examples come from `examples.server.ts` at build time), run page `src/app/agents/run/page.tsx`. Spec section 3c.
- `src/data/pages.ts`: every indexable page; the sitemap and `llms.txt` are generated from it.
- `src/data/affiliates.ts`: the registry of commercial links. `src/data/crawlers.ts`: crawler names for `robots.ts`.

## Rules for this project

**Framework.** Next.js 16 with Cache Components. No `dynamic` or `revalidate` exports, `params` is a Promise, no `Date.now()` or `Math.random()` in server components. The docs in `node_modules/next/dist/docs/` are the authority.

**Numbers.** Never type a rate, a percentage change, a pip count or a trade result into prose. Compute it with `figures.server.ts`, `examples.server.ts`, the engine or `calc.ts`, so that it changes when the data does. A "largest" or "lowest" claim is written conditionally on the helper that checks it.

**Facts.** Event facts, rules and statistics come from `docs/RESEARCH.md`, with the source linked on the page. If it is not in the research notes, verify it at the primary source and add it there first, or leave it out. Products are described only from their vendors' own pages. No prices.

**Never publish** advice, signals, forecasts, promises of profit, claims of having tested a product, broker recommendations, or invented people, quotations, reviews or numbers. Every page that touches trading with real money says most retail accounts lose and links `/guides/how-many-forex-traders-lose-money`.

**Writing.** British spelling ("practise" as the verb). Plain sentences, no em dashes. One `<h1>` per page, a unique description of 50 to 160 characters, and one page per search query.

**Adding a page.** A guide: a file in `src/content/guides/`, an import in `index.ts`, and its slug in `src/data/slugs.json` (the build fails if they disagree). A scenario: an entry in `scenarios.tsx` and its slug in `slugs.json`. Anything else: add it to `src/data/pages.ts` and use `pageMetadata()` from `src/lib/seo.ts` so it gets its own canonical.

**Commercial links** go through `<AffiliateLink id>` and the registry, with `<Disclosure />` above the first one on the page. Ads go through `<AdSlot name>`. Nothing commercial is hard-coded in a page, and everything stays off until its value is set in `site.config.ts`.

**Navigation.** `site.nav` has seven links; the last, "Try Agents", has `accent: true` and shows as a pill. On a phone the other six are two rows of three and the pill has its own row; from 640 px all seven are one row; from 1024 px they sit beside the wordmark (`SiteHeader.tsx`). An eighth link needs the layout reworked and measured from 320 px to 1280 px.

**Agent API.** It must stay stateless and use the engine's own functions, so its results always match the Player. A change to the token format needs a new `FORMAT` number in `token.ts`; a change that breaks clients needs a new `/api/v2`. Never print or commit `AGENT_TOKEN_SECRET`.

**Unknown addresses** must answer 404. `next.config.ts` rewrites unknown slugs under `/guides`, `/scenarios` and `/pairs` to `/not-found-page`; keep that when adding a dynamic route.

## Companion skills

Third-party agent skills used to build and check the site live in `.claude/skills/` (not committed) and are pinned in `skills-lock.json`. After a fresh clone, restore them with `npx skills experimental_install`.

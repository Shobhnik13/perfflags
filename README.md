# PerfFlags

Prove a performance fix helps real users before you ship it, using Flagsmith Experimentation.

Teams ship "speed fixes" (new image formats, eager loading, preloads) on the strength of a Lighthouse score. Nobody checks whether real page loads got faster for the people who would buy, or whether the fix changed what they did. PerfFlags closes that loop:

1. **Scan.** Lighthouse 13 runs on the page and its insights become plain findings (heavy image format, lazy-loaded hero, missing priority hint).
2. **Plan.** An agent (Claude Opus 5.5, structured output) turns the findings into a hypothesis and up to two variants. Code rejects any variant the findings do not justify.
3. **Approve and provision.** A person approves. PerfFlags then creates, through the Flagsmith CLI and API, a multivariate flag with keyed variants, the `lcp` (mean, lower is better) and `add_to_cart` (occurrence, higher is better) metrics, and the experiment.
4. **Approve and start.** A second approval starts the experiment.
5. **Measure.** Real Chromium visitors on a throttled network (slow 4G, 4× CPU) load the page. Flagsmith assigns each identity a variant on the server with `getExperimentFlag`, and the browser reports its real Largest Contentful Paint as an `lcp` event.
6. **Decide and ship.** Flagsmith's Bayesian engine reads exposures and conversions per identity. A person picks the winner, and PerfFlags completes the experiment so the winner rolls out on the same flag.

Every change to Flagsmith waits for a named person, and every decision lands in a decision log.

## How Flagsmith is used

| Flagsmith feature                                                                                         | Where                                                       |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Multivariate flag with keyed variants (`flagsmith feature create`, `flagsmith feature variant add --key`) | `apps/server/src/services/flagsmithService.ts`              |
| Experiment metrics (`POST /experiment-metrics/`, mean and occurrence)                                     | `flagsmithService.ts`, `experimentService.ts`               |
| Experiments: create, start, results refresh, results, complete with a rollout decision                    | `flagsmithService.ts`                                       |
| Server-side evaluation with exposure tracking (`getExperimentFlag` in `@flagsmith/nodejs` 9.5)            | `apps/web/src/app/shop/product/page.tsx`                    |
| Conversion events (`trackEvent('lcp', {value})`, `trackEvent('add_to_cart')`)                             | `apps/web/src/app/api/shop/events/route.ts`                 |
| Managed warehouse and the Bayesian results engine                                                         | read back in `verdictService.ts` and shown on the plan page |

## What is real and what is simulated

- **Real:** Lighthouse findings, the Flagsmith flag, variants, metrics and experiment, variant assignment per identity, every page load in a real Chromium, every LCP value, and Flagsmith's statistics.
- **Simulated:** the visitors are browsers driven by Playwright, and whether a visitor adds to cart is a rule: each visitor gets a random patience between 2 and 20 seconds (`VISITOR_MIN_PATIENCE_MS`, `VISITOR_MAX_PATIENCE_MS`) and adds to cart only if the hero appeared in time. Simulated traffic is allowed by the hackathon rules; the load times it measures are not simulated.

## Project layout

```
apps/server     Express + TypeScript API: routes -> controllers -> services -> models, Postgres
apps/web        Next.js 16: the dashboard (/), and the demo shop under test (/shop/product)
packages/experiment-contract   Types and names shared by both apps
```

## Setup

Requirements: Node 22.19+, pnpm, the Flagsmith CLI v2 (`brew install Flagsmith/tap/flagsmith`), a Postgres database (Neon works), an Anthropic API key, and a Flagsmith Cloud account with Experimentation.

```bash
pnpm install
pnpm --filter @perfflags/server exec playwright install chromium
pnpm --filter @perfflags/web images:generate

flagsmith login
flagsmith project create perfflags
flagsmith environment create Development --project perfflags
flagsmith init --project perfflags --environment <client-side environment key>
flagsmith environment key create Development --name perfflags-shop

cp .env.example .env
ln -s ../../.env apps/web/.env.local
pnpm db:migrate
```

Fill `.env`: `DATABASE_URL`, `FLAGSMITH_ENVIRONMENT_KEY` (client-side key), `FLAGSMITH_SERVER_ENVIRONMENT_KEY` (the `ser.` key), `FLAGSMITH_PROJECT_ID`, `FLAGSMITH_PROJECT_DIRECTORY` (this folder, where `flagsmith.json` lives) and `ANTHROPIC_API_KEY`. Check that the environment has a warehouse: `flagsmith api api/v1/environments/<key>/warehouse-connections/`.

Run both apps:

```bash
pnpm dev:server   # http://localhost:4000
pnpm dev:web      # http://localhost:3000
```

Open http://localhost:3000, scan `http://localhost:3000/shop/product`, ask the agent for a plan, approve, start, send traffic, refresh the Flagsmith results after a minute, and ship the winner.

## API

| Method | Path                                 | Does                                                           |
| ------ | ------------------------------------ | -------------------------------------------------------------- |
| POST   | `/api/scans`                         | Run Lighthouse on `targetUrl` and store findings               |
| POST   | `/api/scans/:scanId/plans`           | Ask the agent for a plan                                       |
| POST   | `/api/plans/:planId/approve`         | Record approval, create flag, variants, metrics and experiment |
| POST   | `/api/plans/:planId/start`           | Record approval, start the experiment                          |
| POST   | `/api/plans/:planId/traffic-runs`    | Send `visitors` real browser visits                            |
| POST   | `/api/plans/:planId/results/refresh` | Ask Flagsmith to recompute (once per 5 minutes)                |
| GET    | `/api/plans/:planId/results`         | Flagsmith verdict plus PerfFlags' own measurements             |
| POST   | `/api/plans/:planId/ship`            | Record approval, complete the experiment with the winner       |

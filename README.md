# PerfFlags

Developers and coding agents push fixes behind feature flags every day. But do we actually know which ones help users?

PerfFlags turns the fixes waiting behind a flag into a **Flagsmith experiment**. Lighthouse shows what users get today, an agent designs the experiment from the findings, real browsers measure real load times, Flagsmith's Bayesian engine picks the winner, and a person turns on only that fix.

## How PerfFlags uses Flagsmith

Flagsmith is the core of the product: it decides who sees which fix, collects the evidence, judges the winner and ships it.

| Flagsmith feature            | What PerfFlags does with it                                                                                                                                                                                        | Code                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| Feature flags (multivariate) | One flag per experiment with a keyed variant per fix, created with `flagsmith feature create` and `flagsmith feature variant add --key`                                                                            | `apps/server/src/services/flagsmithService.ts`  |
| Experimentation (A/B tests)  | Creates the `lcp` (mean, lower is better) and `add_to_cart` (occurrence, higher is better) metrics, then the experiment with a 34/33/33 split; starts, refreshes results and completes it with the winning variant | `apps/server/src/services/experimentService.ts` |
| Identity-based evaluation    | The shop calls `getExperimentFlag(flag, visitorId)` from `@flagsmith/nodejs`, so each visitor always gets the same variant and the exposure is recorded                                                            | `apps/web/src/app/shop/product/page.tsx`        |
| Events                       | Each browser reports its real Largest Contentful Paint as `trackEvent('lcp', {value})` and add to cart as `trackEvent('add_to_cart')`                                                                              | `apps/web/src/app/api/shop/events/route.ts`     |
| Bayesian results             | Reads lift, credible interval and chance to win per variant and metric, and shows them on the plan page                                                                                                            | `apps/server/src/services/verdictService.ts`    |
| Flagsmith CLI and Admin API  | The agent provisions everything through the CLI (`flagsmith api` for experiments and metrics), only after a person approves each step                                                                              | `apps/server/src/services/flagsmithService.ts`  |
| Same-flag rollout            | Shipping completes the experiment with `rollout_decision: variant`, so the winner is served to everyone on the flag that ran the test                                                                              | `apps/server/src/services/experimentService.ts` |

## Keys you need

Put these in `.env` at the repo root (copy `.env.example`):

| Variable                           | Where to get it                                                           |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`                     | Any Postgres, e.g. Neon                                                   |
| `ANTHROPIC_API_KEY`                | console.anthropic.com                                                     |
| `FLAGSMITH_ENVIRONMENT_KEY`        | Flagsmith environment's client-side key                                   |
| `FLAGSMITH_SERVER_ENVIRONMENT_KEY` | `flagsmith environment key create <env> --name shop` (starts with `ser.`) |
| `FLAGSMITH_PROJECT_ID`             | Flagsmith project ID                                                      |
| `FLAGSMITH_PROJECT_DIRECTORY`      | Absolute path to this repo (where `flagsmith.json` lives)                 |

The Flagsmith environment must have Experimentation and a warehouse connected.

## Run locally

Needs Node 22.19+, pnpm and the Flagsmith CLI v2 (`brew install Flagsmith/tap/flagsmith`).

```bash
pnpm install
pnpm --filter @perfflags/server exec playwright install chromium
pnpm --filter @perfflags/web images:generate

flagsmith login
flagsmith init --project <project> --environment <client-side key>

cp .env.example .env        # fill in the keys above
ln -s ../../.env apps/web/.env.local
pnpm db:migrate

pnpm dev:server             # API on http://localhost:4000
pnpm dev:web                # app on http://localhost:3000
```

## Test the full flow

1. Open http://localhost:3000/dashboard and scan `http://localhost:3000/shop/product`. Lighthouse lists the findings.
2. Click **Ask the agent for a plan**. Claude proposes a hypothesis and variants.
3. Enter your name and click **Approve and provision**. The flag, variants, metrics and experiment appear in Flagsmith.
4. Click **Approve and start**. The experiment goes live.
5. Click **Send traffic** with 150 visitors. Real Chromium visits load the shop on throttled 4G and report their load time.
6. Wait about a minute, then click **Refresh results**. Flagsmith shows lift and chance to win for each variant.
7. Click **Ship** on the winner. Flagsmith serves it to everyone on the same flag.

Load times are real browser measurements. Whether a visitor adds to cart is simulated: each one waits a random 2 to 20 seconds for the page.

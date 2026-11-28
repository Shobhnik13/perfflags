# PerfFlags

Developers and coding agents push fixes behind feature flags every day. But do we actually know which ones help users?

PerfFlags turns the fixes waiting behind a flag into a **Flagsmith experiment**. Lighthouse shows what users get today, an agent designs the experiment from the findings, real browsers measure real load times, Flagsmith's Bayesian engine picks the winner, and a person turns on only that fix.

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

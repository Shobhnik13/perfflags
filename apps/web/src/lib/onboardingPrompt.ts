export type CodingAgent = 'claude-code' | 'codex';

export const repositoryUrl = 'https://github.com/Shobhnik13/perfflags';

const runStepByAgent: Record<CodingAgent, string> = {
  'claude-code':
    'Start both apps as background shells in this session and keep them running: `pnpm dev:server` (API on http://localhost:4000) and `pnpm dev:web` (app on http://localhost:3000).',
  codex:
    'Start both apps in two long-running processes: `pnpm dev:server` (API on http://localhost:4000) and `pnpm dev:web` (app on http://localhost:3000). If you cannot keep processes running, tell me to run each command in its own terminal.',
};

export function buildOnboardingPrompt(codingAgent: CodingAgent): string {
  return `Set up PerfFlags on this machine and get it running locally. Work step by step and verify each step. If a step fails, stop and show me the exact error instead of working around it.

PerfFlags turns fixes behind a feature flag into Flagsmith experiments, measures real load times in real browsers, and turns on only the fix that wins.

Repository: ${repositoryUrl}

1. Check prerequisites: Node 22.19 or newer (\`node --version\`), pnpm (\`pnpm --version\`, install with \`npm install -g pnpm\` if missing), git, and the Flagsmith CLI v2 (\`flagsmith --version\`; install with \`brew install Flagsmith/tap/flagsmith\` or \`curl -fsSL https://get.flagsmith.com | sh\` if missing).
2. Clone the repository into ./perfflags and work inside it.
3. Install dependencies with \`pnpm install\`. If pnpm reports ignored build scripts, run \`pnpm approve-builds esbuild sharp\` and install again.
4. Install the browser the traffic runner uses: \`pnpm --filter @perfflags/server exec playwright install chromium\`.
5. Generate the demo shop images: \`pnpm --filter @perfflags/web images:generate\`.
6. Create the env file with \`cp .env.example .env\`, set FLAGSMITH_PROJECT_DIRECTORY to the absolute path of the repository, and link it for the web app with \`ln -s ../../.env apps/web/.env.local\`.
7. Connect Flagsmith:
   - Ask me to run \`flagsmith login\` myself (it opens a browser) and wait for me.
   - Run \`flagsmith project list\` and ask me which project and environment to use, or offer to create a project named perfflags with an environment named Development.
   - Bind the repository with \`flagsmith init --project <project> --environment <client-side environment key>\`.
   - Create a server-side key with \`flagsmith environment key create <environment> --name perfflags-shop\`. Its value is shown once: write it straight into .env as FLAGSMITH_SERVER_ENVIRONMENT_KEY without printing it.
   - Check that the environment has a warehouse: \`flagsmith api api/v1/environments/<client-side key>/warehouse-connections/\` must return at least one connection. If it returns none, send me to https://docs.flagsmith.com/experimentation/connect-a-warehouse and stop.
   - Write FLAGSMITH_ENVIRONMENT_KEY (the client-side key) and FLAGSMITH_PROJECT_ID into .env.
8. Now ask me, one at a time, for the keys you cannot create yourself, and write each into .env:
   - DATABASE_URL: a Postgres connection string (a free Neon database works).
   - ANTHROPIC_API_KEY: from https://console.anthropic.com.
   Never print a key back to me and never commit .env.
9. Create the database tables with \`pnpm db:migrate\`.
10. ${runStepByAgent[codingAgent]} Wait until \`curl http://localhost:4000/api/health\` returns ok and http://localhost:3000 loads.
11. Finish by telling me to open http://localhost:3000/dashboard, and walk me through the full test: scan http://localhost:3000/shop/product, ask the agent for a plan, enter my name and approve, approve the start, send 150 visitors, refresh the Flagsmith results about a minute after the traffic finishes, and ship the winner.`;
}

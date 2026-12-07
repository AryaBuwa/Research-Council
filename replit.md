# Research Council

Research Council turns one question into sourced findings, independent judge verdicts, and a concise chair conclusion.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `GROQ_API_KEY`, `TAVILY_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/research-council` — React/Vite research workspace
- `artifacts/api-server/src/routes/research.ts` — resilient Director, Researchers, Council, and Chair pipeline
- `lib/api-spec/openapi.yaml` — source of truth for the research endpoint

## Architecture decisions

- The pipeline is intentionally stateless and does not use a database, auth, RAG, or memory.
- Researchers run in parallel, and each researcher/judge/chair returns a visible partial/error state instead of failing the whole request.
- Prompts request concise JSON outputs and explicitly prohibit chain-of-thought exposure.

## Product

- Submit a research question and monitor the four-stage pipeline.
- Review three focused evidence reports, three independent verdicts, a final conclusion, disagreements, and clickable source links.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

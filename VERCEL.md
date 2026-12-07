# Deploying Research Council on Vercel

One Vercel project serves both parts:

- Frontend: static build of `artifacts/research-council` (set in `vercel.json`)
- API: `api/research.js`, a pre-bundled copy of `artifacts/api-server/src/routes/research.ts`

## Deploy

1. Push this folder to a GitHub repo (the root of the repo is the folder containing `vercel.json`).
2. In Vercel: Add New > Project > import the repo. Leave Framework Preset as "Other". Do not change the build settings; they come from `vercel.json`.
3. Before deploying, add Environment Variables (Production, Preview and Development):
   - `GROQ_API_KEY`
   - `TAVILY_API_KEY`
4. Deploy, open the URL, run one question.

Use fresh API keys here, never commit keys to the repo.

## After editing the backend

`api/research.js` is generated. After changing anything in `artifacts/api-server/src`, run:

```
pnpm install
pnpm --filter @workspace/api-server run build:vercel
```

then commit `api/research.js` along with your source changes.

## Notes

- Function timeout is set to 60 seconds in `vercel.json`. A normal run takes well under that.
- The rate limit in `routes/research.ts` (5 runs per minute per IP) is in memory, so on Vercel it applies per server instance, not globally. It is a light guard, not a hard cap.

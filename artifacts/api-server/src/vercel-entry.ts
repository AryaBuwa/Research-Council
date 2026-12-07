// Vercel entry point. Reuses the existing research router unchanged.
// Bundled into /api/research.js by `pnpm --filter @workspace/api-server run build:vercel`.
import express from "express";
import researchRouter from "./routes/research";

const app = express();

// Vercel sits behind a proxy; trust it so req.ip is the visitor's IP
// (used by the per-IP rate limit in routes/research.ts).
app.set("trust proxy", true);
app.use(express.json({ limit: "16kb" }));
app.use("/api", researchRouter);

export default app;

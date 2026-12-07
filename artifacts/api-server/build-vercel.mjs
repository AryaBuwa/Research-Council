// Bundles the research API into one self-contained CommonJS file that Vercel
// runs as a serverless function: <repo root>/api/research.js
// Re-run this after editing anything under artifacts/api-server/src, then commit api/research.js.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";

const artifactDir = path.dirname(fileURLToPath(import.meta.url));
const outfile = path.resolve(artifactDir, "../../api/research.js");

await esbuild({
  entryPoints: [path.resolve(artifactDir, "src/vercel-entry.ts")],
  platform: "node",
  target: "node22",
  bundle: true,
  format: "cjs",
  outfile,
  logLevel: "info",
  // `export default app` compiles to module.exports.default; expose the app itself.
  footer: { js: "module.exports = module.exports.default || module.exports;" },
});

console.log(`Wrote ${outfile}`);

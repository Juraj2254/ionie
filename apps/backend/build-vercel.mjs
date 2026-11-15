// Bundles the backend into one server-only file for the Vercel function (ADR 0006).
// Secrets are read from the environment at runtime and are never inlined.
import { build } from 'esbuild';

await build({ entryPoints: ['src/vercel.ts'], bundle: true, platform: 'node', target: 'node22', format: 'cjs', outfile: '../mobile/.server/api.cjs' });
console.info('backend bundle built: apps/mobile/.server/api.cjs');

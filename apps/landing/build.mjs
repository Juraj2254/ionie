// Bundles the glass logo island (used by design/brand/logo/render.mjs) and the full landing page
// islands into public/assets (committed, so Vercel still serves public/ without a build).
//   corepack pnpm --filter @ionie/landing build
import { build } from 'esbuild';

const shared = {
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  legalComments: 'linked',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
};

await Promise.all([
  build({
    ...shared,
    entryPoints: ['src/logo.tsx'],
    outfile: 'public/assets/logo.js',
  }),
  build({
    ...shared,
    entryPoints: ['src/page.tsx'],
    outfile: 'public/assets/page.js',
  }),
]);

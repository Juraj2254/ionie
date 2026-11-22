// Bundles the glass logo island into public/assets (committed, so Vercel still serves public/ without a build).
//   corepack pnpm --filter @ionie/landing build
import { build } from 'esbuild';

await build({
  entryPoints: ['src/logo.tsx'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  outfile: 'public/assets/logo.js',
  legalComments: 'linked',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});

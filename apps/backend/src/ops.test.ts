import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Release safety. The Vercel project builds from apps/mobile and bundles this
 * backend into its /api function, so a change in apps/mobile, apps/backend or
 * any shared package must trigger a deploy (ADR 0006). The ignoreCommand skips
 * a build only when `git diff --quiet` finds no change in the listed paths.
 */
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const vercel = JSON.parse(read('../../mobile/vercel.json')) as {
  ignoreCommand: string; buildCommand: string; rewrites: { source: string; destination: string }[]; regions: string[];
};

describe('apps/mobile/vercel.json', () => {
  const diffPaths = vercel.ignoreCommand.match(/git diff --quiet "\$VERCEL_GIT_PREVIOUS_SHA" HEAD -- (.+)$/)?.[1]?.split(/\s+/) ?? [];

  it('watches the app, the backend and every shared package', () => {
    // Paths are relative to apps/mobile, where Vercel runs the command.
    expect(diffPaths).toContain('.');
    expect(diffPaths).toContain('../backend');
    expect(diffPaths).toContain('../../packages');
  });

  it('watches the workspace manifests and lockfile, so a dependency change deploys', () => {
    for (const path of ['../../package.json', '../../pnpm-lock.yaml', '../../pnpm-workspace.yaml']) expect(diffPaths).toContain(path);
  });

  it('builds when the previous deploy is unknown instead of skipping', () => {
    expect(vercel.ignoreCommand.startsWith('[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git cat-file -e "$VERCEL_GIT_PREVIOUS_SHA" && ')).toBe(true);
  });

  it('bundles the backend and routes /api to it in the EU region', () => {
    expect(vercel.buildCommand).toContain('pnpm --filter @ionie/backend build:vercel');
    expect(vercel.rewrites[0]).toEqual({ source: '/api/:path*', destination: '/api' });
    expect(vercel.regions).toEqual(['fra1']);
  });
});

describe('.env.example', () => {
  const example = read('../../../.env.example');
  const names = [...example.matchAll(/^([A-Z][A-Z0-9_]*)=(.*)$/gm)].map((m) => ({ name: m[1]!, value: m[2]! }));

  it('lists every server-only variable the backend reads', () => {
    const listed = names.map((n) => n.name);
    for (const name of ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'ALLOWED_ORIGINS', 'CRON_SECRET', 'BREVO_API_KEY', 'VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'VAPID_SUBJECT', 'APP_URL']) {
      expect(listed).toContain(name);
    }
  });

  it('holds no secret values', () => {
    for (const { name, value } of names) {
      if (/KEY|SECRET/.test(name)) expect(value, name).toBe('');
    }
  });
});

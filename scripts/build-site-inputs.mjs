#!/usr/bin/env node
// What `pnpm docs:site:build` stages, each part built once: the packages, the content packs, then
// the examples. A plain `pnpm -r build` would also build the site itself, which the command does
// next, and would run the content pack build again for each example that serves the packs.
//
// The packs are gigabytes and are written here once: the examples' builds hard-link them into their
// dists (examples/shared/link-public.mjs), and staging the site writes the core packs only
// (docs-site/scripts/stage-content-packs.mjs). Five copies of them once filled the CI runner.
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const steps = [
  { args: ['scripts/workspace-run.mjs', '--filter', './packages/**', 'build'] },
  { args: ['examples/world-explorer/scripts/build-content-packs.mjs'] },
  {
    args: ['scripts/workspace-run.mjs', '--filter', './examples/**', 'build'],
    // The examples' prebuild hooks are the step above (build-content-packs.mjs).
    env: { MOLEN_SKIP_PACK_BUILD: '1' },
  },
];

for (const { args, env } of steps) {
  const { status, error } = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
  if (error) throw error;
  if (status !== 0) process.exit(status ?? 1);
}

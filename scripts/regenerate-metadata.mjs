#!/usr/bin/env node
/**
 * Regenerate committed metadata that the asset build kept as committed when it reported that
 * "Generators would change N committed metadata files": rerun the generators that wrote those
 * files, as the build runs them, and leave what they write for review.
 *
 *   node scripts/regenerate-metadata.mjs content/worldgen/source/places/sw/swb/<id>/spec.json …
 *
 * The build restores such files because they are committed source. But a build that reruns their
 * generator (CI's, seeded from an older bundle) derives the runtime sidecars from what it writes,
 * so the committed sidecars would not match (`pnpm assets:check --committed` fails). The owners
 * come from the job records of the last local build (.artifacts/asset-build/jobs/), which list the
 * committed files each job wrote. What they write is an asset input: build the bundle again
 * afterwards (`pnpm assets:fetch`). `pnpm content` does all of this for what its build reports.
 *
 * Deliberately not part of scripts/build-assets.mjs: every import record depends on that file's
 * bytes, so editing it re-imports every model, here and in CI's next build.
 */
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = 'asset-build.json';
const JOBS = '.artifacts/asset-build/jobs';
// As scripts/build-assets.mjs runs a generator: the same Math on any CPU, and room to work.
const DETERMINISTIC_MATH = 'packages/worldgen/scripts/install-deterministic-math.mjs';

/** The asset jobs (asset-build.json) whose recorded run wrote one of `paths`. */
export async function metadataOwners(root, paths) {
  const plan = JSON.parse(await readFile(join(root, PLAN), 'utf8'));
  const wanted = new Set(paths);
  const owners = [];
  const owned = new Set();
  for (const job of [...plan.generators, ...(plan.afterImport ?? [])]) {
    let record;
    try {
      record = JSON.parse(await readFile(join(root, JOBS, `${job.id}.json`), 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT' || error instanceof SyntaxError) continue;
      throw error;
    }
    const wrote = (Array.isArray(record?.products) ? record.products : [])
      .map(({ path }) => path)
      .filter((path) => wanted.has(path));
    if (!wrote.length) continue;
    owners.push(job);
    for (const path of wrote) owned.add(path);
  }
  const unowned = [...wanted].filter((path) => !owned.has(path));
  if (unowned.length)
    throw new Error(
      `No recorded asset job wrote ${unowned.join(', ')}. Run its generator's own command (content/ASSET-PACKS.md "Change a model").`,
    );
  return owners;
}

/** Rerun the generators that wrote `paths`; returns their job ids. */
export async function regenerateMetadata(root, paths, { log = console.log } = {}) {
  const owners = await metadataOwners(root, paths);
  const heap = /--max-old-space-size/.test(process.env.NODE_OPTIONS ?? '')
    ? ''
    : ' --max-old-space-size=12288';
  const math = ` --import=${pathToFileURL(join(root, DETERMINISTIC_MATH)).href}`;
  for (const job of owners) {
    const [program, ...args] = job.command;
    if (program !== 'node')
      throw new Error(`${job.id} is not a Node generator; run it as asset-build.json says.`);
    log(`regenerate: running ${job.id}`);
    const result = spawnSync(process.execPath, args, {
      cwd: root,
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''}${heap}${math}`.trim(),
      },
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${job.id} failed with status ${result.status}.`);
  }
  return owners.map((job) => job.id);
}

async function main() {
  const { positionals } = parseArgs({ allowPositionals: true });
  const paths = positionals.flatMap((list) => list.split(',')).filter(Boolean);
  if (!paths.length)
    throw new Error('Name the committed metadata files to regenerate (repository-relative).');
  await regenerateMetadata(ROOT, paths);
  console.log('regenerate: done; build the bundle again (pnpm assets:fetch) and review the diff.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

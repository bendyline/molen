/**
 * The review worklist: every structure bundle whose model review or placement review is missing,
 * not passed, or no longer bound to the bundle's current inputs. "Review all the unreviewed models"
 * means working through this list (content/worldgen/source/AGENTS.md).
 *
 *   node packages/worldgen-earth/scripts/build-review-queue.mjs
 *
 * Run it after pnpm assets:fetch or assets:build: each entry's `geometry` compares the review's
 * source GLB hash with the local build output.
 *
 * The checks mirror the binding rules of build-structure-readiness.mjs (inputHash and
 * placementHash), and add one condition: the review must have passed. Readiness for catalog
 * entries still needs the full ledger: an empty queue entry is necessary, not sufficient.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acceptedInputHashes } from '../../worldgen/scripts/review-inputs.mjs';
import { modelInputHash } from '../../worldgen/scripts/structure-model-files.mjs';
import { readStructurePlacements } from './placement-sources.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const output = resolve(root, 'content/worldgen/source/structure-catalog/REVIEW-QUEUE.json');
const hash = (text) => `sha256:${createHash('sha256').update(text).digest('hex')}`;
const readJson = async (path) =>
  existsSync(path) ? JSON.parse(await readFile(path, 'utf8')) : undefined;

const index = JSON.parse(
  await readFile(resolve(root, 'content/worldgen/source/authoring-index.json'), 'utf8'),
);
const placements = await readStructurePlacements();
const placementsByAsset = new Map();
for (const entry of placements.entries) {
  if (!placementsByAsset.has(entry.asset)) placementsByAsset.set(entry.asset, entry);
}

const entries = [];
for (const item of index.entries) {
  const dir = dirname(item.sourceBundle);
  const directory = resolve(root, dir);
  if (!existsSync(resolve(directory, 'source.json'))) continue;
  const qa = await readJson(resolve(directory, 'qa.json'));
  const inputHash = await modelInputHash(directory, item.assetId);
  const reasons = [];
  if (!qa) reasons.push('model: no qa.json review record');
  else {
    if (!acceptedInputHashes(qa, inputHash).has(qa.inputHash))
      reasons.push('model: review is bound to older inputs');
    if (qa.visualReview && qa.visualReview.status !== 'passed')
      reasons.push(`model: visual review ${qa.visualReview.status ?? 'missing a status'}`);
    if (qa.fidelityReview && qa.fidelityReview.status !== 'passed')
      reasons.push(`model: fidelity review ${qa.fidelityReview.status ?? 'missing a status'}`);
  }
  const placement = placementsByAsset.get(item.assetId);
  if (placement) {
    const placementHash = hash(JSON.stringify(placement));
    const review = qa?.geographicReview;
    if (!review) reasons.push('placement: no geographic review');
    else {
      if (review.placementHash !== placementHash)
        reasons.push('placement: review is bound to an older placement');
      if (review.status !== 'passed')
        reasons.push(`placement: geographic review ${review.status ?? 'missing a status'}`);
    }
    if (placement.status === 'draft')
      reasons.push('placement: draft, needs an open-source position');
  }
  if (!reasons.length) continue;
  // Whether the reviewed geometry is still what ships: compares the review's source GLB hash with
  // the local build output. "unknown" when the GLB is not restored (pnpm assets:fetch).
  const glbPath = resolve(directory, 'models/source.glb');
  const geometry = !qa?.sourceHash
    ? 'unreviewed'
    : !existsSync(glbPath)
      ? 'unknown'
      : hash(await readFile(glbPath)) === qa.sourceHash
        ? 'same-as-reviewed'
        : 'changed-since-review';
  entries.push({
    id: item.candidateId,
    title: item.title,
    source: dir,
    geometry,
    placement: placement ? { id: placement.id, status: placement.status } : null,
    reasons,
  });
}
entries.sort((a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : 0));

const counts = { bundles: index.entries.length, queued: entries.length };
for (const entry of entries)
  counts[`geometry ${entry.geometry}`] = (counts[`geometry ${entry.geometry}`] ?? 0) + 1;
for (const entry of entries)
  for (const reason of entry.reasons) {
    const kind = reason.split(':')[0];
    counts[kind] = (counts[kind] ?? 0) + 1;
  }
const text = `${JSON.stringify(
  {
    format: 'molen/structure-review-queue@1',
    generatedBy: 'node packages/worldgen-earth/scripts/build-review-queue.mjs',
    policy:
      'Every entry needs a review made from current captures that were actually inspected, using only sources whose licence allows commercial reuse. See content/worldgen/source/AGENTS.md and content/ASSET-PACKS.md#source-licences.',
    counts,
    entries,
  },
  null,
  2,
)}\n`;

await writeFile(output, text);
console.log(JSON.stringify(counts));

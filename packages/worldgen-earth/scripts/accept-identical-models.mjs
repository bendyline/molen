// Let a review stand when only its paperwork moved: the shipped model is the one that was reviewed,
// and today's sources are what built it (packages/worldgen/scripts/review-inputs.mjs has the rule).
//
//   node packages/worldgen-earth/scripts/accept-identical-models.mjs           what would be accepted
//   node packages/worldgen-earth/scripts/accept-identical-models.mjs --write   record it in each qa.json
//   ... --ids=<candidate,candidate>                                            only these
//
// Accepted only when all of these hold:
// - the review names its input, source and runtime hashes, and only the input hash is out of date;
// - the source and runtime GLBs on disk hash to exactly those two;
// - the installed asset stamp (the last `pnpm assets:build`) lists both files with the same bytes;
// - that build read the same sources as the checkout has now, for this model's bundle and recipes.
// Nothing is looked at again, so this says nothing about a placement or an unfinished review: those
// keep their own checks.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assetInputs, changedInputs } from '../../../scripts/asset-inputs.mjs';
import { readStamp } from '../../../scripts/asset-packs.mjs';
import { acceptedInputHashes } from '../../worldgen/scripts/review-inputs.mjs';
import { modelInputHash } from '../../worldgen/scripts/structure-model-files.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const json = async (path) =>
  existsSync(path) ? JSON.parse(await readFile(path, 'utf8')) : undefined;

/** Why a review cannot stand on an identical model; empty when it can. Pure, for the tests. */
export function identicalModelProblems({ qa, disk, stamped, changed }) {
  const problems = [];
  if (!qa.sourceHash || !qa.runtimeHash) problems.push('the review names no model hashes');
  if (disk.source !== qa.sourceHash || disk.runtime !== qa.runtimeHash)
    problems.push('the model changed');
  if (stamped.source !== disk.source || stamped.runtime !== disk.runtime)
    problems.push('the last asset build did not make this model');
  if (changed.length > 0) problems.push(`sources changed since that build: ${changed[0]}`);
  return problems;
}

async function main() {
  const write = process.argv.includes('--write');
  const ids = process.argv
    .find((arg) => arg.startsWith('--ids='))
    ?.slice(6)
    .split(',');
  const stamp = await readStamp(root);
  if (!stamp) throw new Error('No asset stamp: run pnpm assets:build first.');
  const files = new Map(stamp.files.map((file) => [file.path, `sha256:${file.sha256}`]));
  const changed = changedInputs(stamp.inputs, (await assetInputs(root)).inputs);
  const index = await json(resolve(root, 'content/worldgen/source/authoring-index.json'));
  const today = new Date().toISOString().slice(0, 10);
  const accepted = [];
  const refused = new Map();
  for (const entry of index.entries) {
    if (ids && !ids.includes(entry.candidateId)) continue;
    const bundle = dirname(entry.sourceBundle);
    const qaPath = resolve(root, bundle, 'qa.json');
    const text = existsSync(qaPath) ? await readFile(qaPath, 'utf8') : undefined;
    const qa = text && JSON.parse(text);
    if (!qa?.inputHash) continue;
    const inputHash = await modelInputHash(resolve(root, bundle), entry.assetId);
    if (acceptedInputHashes(qa, inputHash).has(qa.inputHash)) continue;
    const model = entry.models.find((item) => item.assetId === entry.assetId) ?? entry.models[0];
    const sidecarPath = `content/worldgen/${model.output}`;
    const sidecar = await json(resolve(root, sidecarPath));
    const paths = {
      source: `${bundle}/${model.path}`,
      runtime: sidecar && `${dirname(sidecarPath)}/${sidecar.files.main}`,
    };
    const hashOf = async (path) =>
      path && existsSync(resolve(root, path))
        ? `sha256:${sha(await readFile(resolve(root, path)))}`
        : undefined;
    const problems = identicalModelProblems({
      qa,
      disk: { source: await hashOf(paths.source), runtime: await hashOf(paths.runtime) },
      stamped: { source: files.get(paths.source), runtime: files.get(paths.runtime) },
      changed: changed.filter(
        (path) => path.startsWith(`${bundle}/`) || (entry.recipes ?? []).includes(path),
      ),
    });
    if (problems.length > 0) {
      refused.set(entry.candidateId, problems);
      continue;
    }
    accepted.push(entry.candidateId);
    if (!write) continue;
    qa.identicalModel = [
      ...(qa.identicalModel ?? []).filter((record) => record.reviewedInputHash !== qa.inputHash),
      {
        acceptedOn: today,
        reviewedInputHash: qa.inputHash,
        inputHash,
        sourceHash: qa.sourceHash,
        runtimeHash: qa.runtimeHash,
        assets: stamp.release,
        basis:
          'The shipped model is byte for byte the one reviewed, and the asset build made it from these inputs. Not looked at again.',
      },
    ];
    await writeFile(qaPath, `${JSON.stringify(qa, null, 2)}${text.endsWith('\n') ? '\n' : ''}`);
  }
  const reasons = {};
  for (const problems of refused.values())
    for (const problem of problems) {
      const reason = problem.replace(/:.*/, '');
      reasons[reason] = (reasons[reason] ?? 0) + 1;
    }
  console.log(
    `${accepted.length} reviews ${write ? 'accepted' : 'can be accepted'} on an identical model; ${refused.size} cannot.`,
  );
  for (const [reason, count] of Object.entries(reasons)) console.log(`  ${count}: ${reason}`);
  for (const [id, problems] of [...refused].slice(0, 20))
    console.log(`  ${id}: ${problems.join('; ')}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

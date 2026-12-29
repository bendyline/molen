/**
 * Which structure models have passed check-structure-models.mjs, and the gate that asks.
 *
 * A model is checked once, when it is first made (the owner's rule, 2026-12-20): the gate asks only for
 * models `MODEL-CHECKS.json` has never named, so a rebuild, a shared helper's edit or new detail levels
 * never reopen one. It needs no GLBs and runs in CI with `pnpm source:check`. `known` holds the models
 * that had faults when the check was introduced; they stand too. Each entry's stamp, of the GLB hashes
 * in the sidecar, records which bytes were checked and decides nothing.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

export const LEDGER = 'content/worldgen/source/structure-catalog/MODEL-CHECKS.json';
export const CHECK_COMMAND = 'node packages/tooling/scripts/check-structure-models.mjs';
const PREFIX = 'molen.worldgen.structure.';
const FORMAT = 'molen/structure-model-checks@1';

/** The bytes a check saw: the master and every detail level, as the sidecar names them. */
export const modelStamp = (sidecar) =>
  createHash('sha256')
    .update([sidecar.hash, ...sidecar.runtimeLods.levels.map(({ hash }) => hash)].join('\n'))
    .digest('hex')
    .slice(0, 16);

export async function readModelChecks(root) {
  try {
    const ledger = JSON.parse(await readFile(resolve(root, LEDGER), 'utf8'));
    if (ledger.format !== FORMAT) throw new Error(`${LEDGER}: unknown format ${ledger.format}`);
    return { passed: {}, known: {}, allowed: {}, ...ledger };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { format: FORMAT, passed: {}, known: {}, allowed: {} };
  }
}

/** Writes the ledger with one model a line, sorted, so that branches merge. */
export async function writeModelChecks(root, ledger) {
  const sorted = (entries) =>
    Object.fromEntries(Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  const { passed, known, allowed } = ledger;
  const out = {
    format: FORMAT,
    about: `Written by ${CHECK_COMMAND}; never edit a stamp by hand.`,
    allowed: sorted(allowed),
    known: sorted(known),
    passed: sorted(passed),
  };
  await writeFile(resolve(root, LEDGER), `${JSON.stringify(out, null, 2)}\n`);
}

/** Every structure with detail levels: its id, its sidecar's folder and its stamp. */
export async function structureModels(root) {
  const content = resolve(root, 'content/worldgen');
  const pack = JSON.parse(await readFile(resolve(content, 'stylepack.json'), 'utf8'));
  // Opening the whole library at once exhausts Windows file handles above 8,192 assets.
  const entries = Object.entries(pack.assets).filter(([assetId]) => assetId.startsWith(PREFIX));
  const models = [];
  const batchSize = 128;
  for (let start = 0; start < entries.length; start += batchSize) {
    const batch = await Promise.all(
      entries.slice(start, start + batchSize).map(async ([assetId, path]) => {
        const sidecar = JSON.parse(await readFile(resolve(content, path), 'utf8'));
        if (!sidecar.runtimeLods?.levels?.length) return undefined;
        return {
          id: assetId.slice(PREFIX.length),
          assetId,
          directory: dirname(resolve(content, path)),
          levels: sidecar.runtimeLods.levels.map(({ name, file }) => ({ name, file })),
          stamp: modelStamp(sidecar),
        };
      }),
    );
    models.push(...batch);
  }
  return models.filter(Boolean);
}

/** The models that have never been checked: neither passed nor listed with known faults. */
export const uncheckedModels = (models, { passed, known }) =>
  models.filter(({ id }) => !Object.hasOwn(passed, id) && !Object.hasOwn(known, id));

/** What to say about them; undefined when there are none. */
export function uncheckedProblem(unchecked) {
  if (unchecked.length === 0) return undefined;
  const ids = unchecked.map(({ id }) => id);
  const few = ids.slice(0, 12).join(',');
  return `${ids.length} structure model${ids.length === 1 ? ' has' : 's have'} never passed the model check: ${few}${ids.length > 12 ? ', …' : ''}\nRun ${CHECK_COMMAND} ${ids.length > 12 ? '--unchecked' : `--ids=${few}`}, mend what it finds, and keep ${LEDGER}.`;
}

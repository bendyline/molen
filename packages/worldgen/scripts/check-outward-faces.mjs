/**
 * Holes in a model: faces a visitor sees from behind, which the runtime does not draw.
 *
 *   node packages/worldgen/scripts/check-outward-faces.mjs --ids=tehri_dam,miraflores_palace
 *
 * Runs each recipe's detail-level builders (spec.json's `runtimeLodOverlay`) and lists, for each
 * level, how many faces look the wrong way, how many sheets want a back, and their area. Wrapping the
 * builders in `outward()` (outward-faces.mjs) mends both. Exits 1 when a level has more than a
 * square meter of them; a cliff or a cave set into the ground may have some by design.
 */
import './install-deterministic-math.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { area, facesToMend } from './outward-faces.mjs';
import { readOptionalJson, root } from './structure-model-files.mjs';

const NOTICEABLE_M2 = 1;
const ids = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
if (!ids) throw new Error('Usage: check-outward-faces.mjs --ids=<id,id>');
const index = JSON.parse(
  await readFile(resolve(root, 'content/worldgen/source/authoring-index.json'), 'utf8'),
);
let holes = 0;
for (const id of ids) {
  const entry = index.entries.find((item) => item.candidateId === id);
  if (!entry) throw new Error(`No authored model ${id}`);
  const spec = await readOptionalJson(resolve(root, entry.sourceBundle, '../spec.json'));
  const overlay = spec?.runtimeLodOverlay;
  if (!overlay) {
    console.log(`${id}: no detail-level builders to check`);
    continue;
  }
  const module = await import(resolve(root, overlay.module));
  const levels = { skyline: overlay, ...overlay.authoredLevels };
  for (const [level, { export: name, surfaces }] of Object.entries(levels)) {
    const faces = [];
    const record = (slot, _ref, points, normal) => faces.push({ slot, points, normal });
    module[name]({ addQuad: record, addTriangle: record, addConvexPolygon: record });
    const open = Object.entries(surfaces ?? {})
      .filter(([, s]) => s.doubleSided || ['BLEND', 'MASK'].includes(s.alphaMode))
      .map(([slot]) => slot);
    const { turned, backs } = facesToMend(faces, { open });
    const size = (list) => [...list].reduce((sum, { points }) => sum + area(points), 0);
    const [wrong, bare] = [size(turned), size(backs.map(({ face }) => face))];
    if (wrong + bare > NOTICEABLE_M2) holes++;
    console.log(
      `${id} ${level}: ${turned.size} faces the wrong way (${wrong.toFixed(1)} m\u00b2), ${backs.length} sheets without a back (${bare.toFixed(1)} m\u00b2)`,
    );
  }
}
process.exitCode = holes ? 1 : 0;

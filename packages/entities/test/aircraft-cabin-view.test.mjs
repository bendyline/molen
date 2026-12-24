/** What each pilot sees all round from the seat: their own cabin and glass, never the livery's
 * paint on the inside of the skin nor the ground through a wall. `cabin-shell.mjs` lines what the
 * builders leave open; this holds every aircraft to it, on the models that ship.
 */
import { readdir, readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { cabinCoverage } from '../scripts/aircraft/cabin-shell.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
/** An open sleigh and a glider's harness: the sky is meant to show. */
const OPEN = new Set(['santas-sleigh', 'hang-glider']);
const slugs = (await readdir(new URL('source/aircraft/', base), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !OPEN.has(entry.name))
  .map((entry) => entry.name)
  .sort();

it.each(slugs)('%s shows its pilot no outside paint and no holes', async (slug) => {
  const authored = JSON.parse(
    await readFile(new URL(`source/aircraft/${slug}/entity.types.json`, base), 'utf8'),
  ).types;
  const [id, type] = Object.entries(authored)[0];
  const { spec } = type.components.aircraft;
  const model = id.split('.').pop();
  const bytes = await readFile(new URL(`assets/molen/entities/aircraft/${model}/model.glb`, base));
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const { paint, hole, by } = cabinCoverage(scene, spec.pilotEye, {
    interior: [
      ...(spec.visual.interior?.nodes ?? []),
      'flight-controls',
      /interior|cockpit|seat|rotor|blade|propeller/i,
    ],
    n: 40,
  });
  const seen = by.slice(0, 4).map(([name, share]) => `${share.toFixed(2)}% ${name}`);
  // Percent of the whole sphere of view: half a percent is a patch about 16 degrees across.
  expect(paint, seen.join('\n')).toBeLessThan(0.5);
  expect(hole, seen.join('\n')).toBeLessThan(0.05);
});

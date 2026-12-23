/**
 * A gauge or lever is driven by the name of its node, and the first node of that name wins. A
 * cockpit nozzle gauge once named its needles `F15-nozzle-1` and `-2`, like the exhausts outside:
 * the gauge then turned and hid the exhausts, and its own needles stood still.
 */
import { readdir, readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { sharedPartNames } from './helpers/part-names.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
const slugs = (await readdir(new URL('source/aircraft/', base), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** The JSON chunk of a GLB: a loader would rename the second node of a name. */
const glbJson = (bytes) =>
  JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));

it('finds separate parts that share a name, not a group and what it holds', () => {
  const nodes = [
    { name: 'exhaust', children: [1] },
    { name: 'nozzle-1' },
    { name: 'gauge', children: [3] },
    { name: 'nozzle-1' },
    { name: 'flap', children: [5] },
    { name: 'flap' },
  ];
  expect(sharedPartNames(nodes, ['nozzle-1', 'flap', 'gauge'])).toEqual(['nozzle-1']);
});

it.each(slugs)('%s drives no two separate parts by one name', async (slug) => {
  const authored = JSON.parse(
    await readFile(new URL(`source/aircraft/${slug}/entity.types.json`, base), 'utf8'),
  ).types;
  const [id, type] = Object.entries(authored)[0];
  const { animation, interior } = type.components.aircraft.spec.visual;
  const driven = [animation, interior].flatMap((part) => part?.bindings ?? []).map((b) => b.node);
  const file = new URL(`assets/molen/entities/aircraft/${id.split('.').pop()}/model.glb`, base);
  expect(sharedPartNames(glbJson(await readFile(file)).nodes, driven)).toEqual([]);
});

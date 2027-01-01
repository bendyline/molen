// A placement's `replaceRoads` names the mapped roads its model stands in for by the ids the map
// tiles carry. Protomaps tiles pack an OpenStreetMap way's number (id = number + 2^45), so a list
// of plain OSM numbers matches nothing: the model and the mapped bridge are then both drawn, the
// second on stilts beneath the first. Every plain number must therefore stand beside its packed id.
// Ids copied with their last digit cut to 0 match nothing either (three ids in four, until
// December 2026). One id in ten ends in 0 by chance, so whole lists that do have been cut.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const PACKED_NODE = 2 ** 44; // the smallest packed id
const WAY = 2 ** 45;
const root = join(import.meta.dirname, '../../../content/earth/source/placements');

it('lists the roads a bridge model replaces by their packed tile ids', () => {
  const unmatched = [];
  const cut = [];
  const packed = new Set();
  let lists = 0;
  for (const file of readdirSync(root, { recursive: true })) {
    if (!file.endsWith('.json')) continue;
    const text = readFileSync(join(root, file), 'utf8');
    if (!text.includes('"replaceRoads"')) continue;
    const roads = JSON.parse(text).replaceRoads;
    const own = new Set();
    for (const deck of roads ? [roads, ...(roads.additionalDecks ?? [])] : []) {
      for (const field of ['bridgeFeatureIds', 'approachFeatureIds']) {
        const ids = deck[field] ?? [];
        if (ids.length) lists++;
        for (const id of ids)
          if (typeof id === 'number' && id < PACKED_NODE && !ids.includes(id + WAY))
            unmatched.push(`${file} ${field}: add ${id + WAY} beside ${id}`);
        for (const id of ids) if (id >= PACKED_NODE) own.add(id);
      }
    }
    for (const id of own) packed.add(id);
    if (own.size > 3 && [...own].every((id) => id % 10 === 0)) cut.push(file);
  }
  expect(lists).toBeGreaterThan(200);
  expect(unmatched).toEqual([]);
  expect(cut).toEqual([]);
  expect([...packed].filter((id) => id % 10 === 0).length / packed.size).toBeLessThan(0.25);
}, 120_000); // Reads every placement, over 14,000 files: 9 s alone, 68 s in a full run on Windows.

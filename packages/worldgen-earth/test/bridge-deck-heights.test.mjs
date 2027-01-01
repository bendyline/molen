// A bridge placement's `replaceRoads` deck heights are the model's own Y, above its origin: molen
// adds the placement's `elevation` itself. Written as heights above the sea instead, the elevation
// counts twice, and the mapped road that meets the bridge climbs past its deck: Baliqiao's old stone
// arches stood between two blank towers, and the road along the bank ran on ten-metre walls. Six
// records had it until December 2026. A deck therefore lies within its model's own height.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const content = join(import.meta.dirname, '../../../content');
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

it('gives bridge decks in the heights of their own model, not above the sea', () => {
  const placements = join(content, 'earth/source/placements');
  const { entries } = read(join(content, 'worldgen/source/structure-index.json'));
  const source = new Map(entries.map((entry) => [entry.assetId, entry.sourcePath]));
  const outside = [];
  let checked = 0;
  for (const file of readdirSync(placements, { recursive: true })) {
    if (!file.endsWith('.json')) continue;
    const text = readFileSync(join(placements, file), 'utf8');
    if (!text.includes('"replaceRoads"')) continue;
    const { asset, replaceRoads } = JSON.parse(text);
    const spec = join(content, '..', source.get(asset) ?? 'none', 'spec.json');
    const bounds = existsSync(spec) ? read(spec).actualBounds : undefined;
    if (!replaceRoads || !bounds) continue;
    for (const deck of [replaceRoads, ...(replaceRoads.additionalDecks ?? [])]) {
      const heights = [
        ...(deck.deckHeight === undefined ? [] : [deck.deckHeight]),
        ...(deck.deckHeights ?? []),
        ...(deck.deckProfile ?? []).map(([, y]) => y),
      ];
      if (heights.length) checked++;
      if (heights.some((y) => y > bounds.max[1] + 1 || y < bounds.min[1] - 1))
        outside.push(
          `${file}: deck at ${heights.join(', ')}, model ${bounds.min[1]} to ${bounds.max[1]}`,
        );
    }
  }
  expect(checked).toBeGreaterThan(300);
  expect(outside).toEqual([]);
}, 30_000); // Reads every placement, some 8,000 files, under full-suite load.

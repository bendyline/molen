import type { TerrainBuildingFeature, TerrainSemanticTile } from '@bendyline/molen-terrain/kernel';
import { createEmptyTerrainSemanticTile } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { buildingPieces } from '../src/kernel/building-parts';
import { associateBuildingUses } from '../src/kernel/building-use';
import { buildingLabels } from '../src/kernel/labels';
import { buildsTemples, templePrecincts } from '../src/kernel/temple-precincts';
import { worshipLabels, worshipReligion } from '../src/kernel/worship';

const SIZE = 800;
const hall = (
  id: string,
  x: number,
  z: number,
  extra: Partial<TerrainBuildingFeature> = {},
  half = 6,
): TerrainBuildingFeature => ({
  id,
  class: 'building',
  polygons: [
    {
      outer: [
        [(x - half) / SIZE, (z - half) / SIZE],
        [(x + half) / SIZE, (z - half) / SIZE],
        [(x + half) / SIZE, (z + half) / SIZE],
        [(x - half) / SIZE, (z + half) / SIZE],
      ],
    },
  ],
  ...extra,
});
const joined = (
  buildings: TerrainBuildingFeature[],
  extra: Partial<TerrainSemanticTile> = {},
  context?: string,
  attached = false,
): string[] => {
  const tile: TerrainSemanticTile = { ...createEmptyTerrainSemanticTile(), buildings, ...extra };
  const pieces = buildingPieces(tile.buildings);
  const uses = associateBuildingUses(tile, pieces, SIZE, () => context);
  return [
    ...templePrecincts(
      tile,
      pieces,
      uses,
      SIZE,
      () => context,
      () => attached,
    ),
  ]
    .map((piece) => String(piece.feature.id))
    .sort();
};

describe('temple precincts', () => {
  const main = hall('main', 400, 400, { subclass: 'temple' }, 10);

  it('takes the untyped halls round a named one, court by court', () => {
    const halls = [
      main,
      hall('bell', 440, 400),
      // Out of reach of the main hall, but one court on from the bell pavilion's.
      hall('kitchen', 485, 400),
      hall('far', 560, 400),
      hall('village', 700, 700),
    ];
    expect(joined(halls)).toEqual(['bell', 'kitchen']);
    // The temple may be a point in its grounds instead of an outline.
    const point = {
      class: 'place_of_worship',
      subclass: 'buddhist',
      point: [0.5, 0.5] as [number, number],
    };
    expect(joined(halls.slice(1), { pois: [point] })).toEqual(['bell', 'kitchen']);
    expect(joined(halls.slice(1), { pois: [{ ...point, subclass: 'christian' }] })).toEqual([]);
    expect(joined(halls.slice(1))).toEqual([]);
  });

  it('leaves houses on a street, flats, sheds, rows and land with another use alone', () => {
    const road = {
      class: 'residential',
      lines: [
        [
          [0.55, 0],
          [0.55, 1],
        ],
      ],
    } as unknown as TerrainSemanticTile['transportation'][number];
    const near = [main, hall('a', 430, 400)];
    expect(joined(near)).toEqual(['a']);
    expect(joined(near, { transportation: [road] })).toEqual([]);
    expect(joined(near, { transportation: [{ ...road, class: 'path' }] })).toEqual(['a']);
    expect(joined(near, {}, 'residential')).toEqual([]);
    expect(joined(near, {}, undefined, true)).toEqual([]);
    expect(joined([main, hall('a', 430, 400, { height: 30 })])).toEqual([]);
    expect(joined([main, hall('a', 430, 400, { subclass: 'house' })])).toEqual([]);
    expect(joined([main, hall('a', 430, 400, {}, 1.5)])).toEqual([]);
  });

  it('is asked only where a region builds temples a way of its own', () => {
    const rule = (words: string[]) => ({ when: { class: words }, style: 's' }) as never;
    expect(buildsTemples([rule(['temple', 'shrine'])])).toBe(true);
    expect(buildsTemples([rule(['church', 'temple'])])).toBe(false);
    expect(buildsTemples(undefined)).toBe(false);
  });
});

describe('building classes', () => {
  const labels = (subclass: string, cls = 'building') =>
    buildingLabels({ class: cls, subclass, polygons: [] });
  it('reads the words of other maps as the ones rules are written in', () => {
    expect(labels('religious')).toEqual(['place_of_worship']);
    expect(labels('education')).toEqual(['school']);
    expect(labels('carport')).toEqual(['shed']);
    expect(labels('farm')).toEqual(['farmhouse']);
    expect(labels('house')).toEqual(['house']);
    // Words that name no use leave it to be argued.
    expect(labels('transportation')).toEqual(['building']);
    expect(labels('yes')).toEqual(['building']);
  });

  it('knows the faith a class names, and that a temple in India is not one in Japan', () => {
    expect(worshipReligion(['mosque'], 'library.anatolia')).toBe('muslim');
    expect(worshipReligion(['cathedral'], undefined)).toBe('christian');
    expect(worshipReligion(['temple'], 'library.south_asia')).toBe('hindu');
    expect(worshipReligion(['temple'], 'jp')).toBeUndefined();
    expect(worshipLabels(['building'], 'buddhist')).toEqual([
      'place_of_worship',
      'temple',
      'building',
    ]);
    expect(worshipLabels(['church'], 'christian')).toEqual(['place_of_worship', 'church']);
  });
});

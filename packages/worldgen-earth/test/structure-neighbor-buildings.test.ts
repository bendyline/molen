import { getSchema } from '@bendyline/molen-schema';
import { createEmptyTerrainSemanticTile, worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  structureNeighborBuildings,
  withNeighborBuildings,
} from '../src/client/structure-neighbor-buildings';
import { createStructureIndex, type StructurePlacement } from '../src/kernel/structure-index';
import { registerStructurePlacementsSchema } from '../src/kernel/structure-index-schema';

const rect = (a: number, b: number, c: number, d: number): [number, number][] => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
// A 200 m tile with a cathedral at (100, 100) in a close of chapter houses.
const context = { origin: [0, 0] as [number, number], tileSize: 200 };
const entry: StructurePlacement = {
  id: 'cathedral',
  title: 'Cathedral',
  asset: 'test.cathedral',
  anchor: worldToWgs84(1, 100, 100),
  datum: 'sea-level',
  bounds: [-0.01, -0.01, 0.01, 0.01],
  minLevel: 0,
  status: 'preview',
  source: 'https://example.com',
  neighborBuildings: [{ outline: rect(-60, -60, 60, 60), levels: 2, basis: 'Mapped storeys' }],
};
const building = (id: string, ring: [number, number][], extra = {}) => ({
  id,
  polygons: [{ outer: ring }],
  ...extra,
});
const tile = () => ({
  ...createEmptyTerrainSemanticTile(),
  buildings: [
    building('chapter-house', rect(0.3, 0.3, 0.4, 0.7)),
    building('measured', rect(0.6, 0.3, 0.7, 0.4), { height: 20 }),
    building('counted', rect(0.6, 0.6, 0.7, 0.7), { levels: 5 }),
    building('edge', rect(0.75, 0.4, 0.95, 0.5)),
    building('street', rect(0.9, 0.9, 1, 1)),
  ],
});
const facts = (placement = entry) => structureNeighborBuildings(placement, 1);

describe('neighbor buildings', () => {
  it('fills in the storeys of unmeasured buildings mostly inside the area, and no others', () => {
    const source = tile();
    const result = withNeighborBuildings(source, context, facts());
    expect(result.buildings.map((b) => [b.id, b.levels, b.height])).toEqual([
      ['chapter-house', 2, undefined],
      ['measured', undefined, 20],
      ['counted', 5, undefined],
      ['edge', undefined, undefined],
      ['street', undefined, undefined],
    ]);
    // The map's own feature is untouched, so eviction restores it.
    expect(source.buildings[0]?.levels).toBeUndefined();
    expect(result.buildings[1]).toBe(source.buildings[1]);
  });

  it('returns the same tile when nothing applies', () => {
    const source = { ...tile(), buildings: tile().buildings.slice(1, 3) };
    expect(withNeighborBuildings(source, context, facts())).toBe(source);
    expect(withNeighborBuildings(source, context, [])).toBe(source);
  });

  it('gives a use only to a building the map leaves without one', () => {
    const hall = { outline: rect(-60, -60, 60, 60), use: 'temple', basis: 'Temple halls' };
    const source = tile();
    source.buildings[1] = building('measured', rect(0.6, 0.3, 0.7, 0.4), {
      height: 20,
      subclass: 'school',
    });
    const result = withNeighborBuildings(
      source,
      context,
      facts({ ...entry, neighborBuildings: [hall] }),
    );
    expect(result.buildings.map((b) => b.subclass)).toEqual([
      'temple',
      'school',
      'temple',
      undefined,
      undefined,
    ]);
    expect(result.buildings[0]?.levels).toBeUndefined();
  });

  it('takes the first area a building is mostly in, turned with the model', () => {
    const turned: StructurePlacement = {
      ...entry,
      heading: Math.PI / 2,
      neighborBuildings: [
        { outline: rect(-60, 10, 60, 60), levels: 3, basis: 'Front range' },
        { outline: rect(-60, -60, 60, 60), levels: 1, basis: 'Everything else' },
      ],
    };
    const source = {
      ...createEmptyTerrainSemanticTile(),
      buildings: [
        building('east', rect(0.6, 0.45, 0.75, 0.55)),
        building('west', rect(0.25, 0.45, 0.4, 0.55)),
      ],
    };
    // Heading turns the model's +Z to world +X.
    expect(
      withNeighborBuildings(source, context, facts(turned)).buildings.map((b) => b.levels),
    ).toEqual([3, 1]);
  });

  it('is validated by the index and the published schema', () => {
    registerStructurePlacementsSchema();
    const parse = (extra: object) =>
      getSchema('structure-placements').zod.safeParse({
        format: 'molen/structure-placements@1',
        title: 'Test',
        entries: [{ ...entry, ...extra }],
      }).success;
    expect(parse({})).toBe(true);
    expect(parse({ bounds: undefined })).toBe(false);
    const area = entry.neighborBuildings?.[0];
    expect(parse({ neighborBuildings: [{ ...area, levels: 0 }] })).toBe(false);
    expect(parse({ neighborBuildings: [{ ...area, levels: undefined }] })).toBe(false);
    expect(parse({ neighborBuildings: [{ ...area, basis: ' ' }] })).toBe(false);
    const index = (placement: StructurePlacement) =>
      createStructureIndex({
        format: 'molen/structure-placements@1',
        title: 'Test',
        entries: [placement],
      });
    expect(() => index(entry)).not.toThrow();
    expect(() => index({ ...entry, bounds: undefined })).toThrow(/neighbor buildings/);
  });
});

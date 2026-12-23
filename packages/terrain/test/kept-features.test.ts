import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { keepTerrainFeatures, TerrainPackedLines } from '../src/kept-features';
import { pointInPolygon } from '../src/polygon';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticLine,
  TerrainTransportationFeature,
  TerrainWaterFeature,
} from '../src/semantic-types';

setFlagsFromString('--expose_gc');
const gc = runInNewContext('gc') as () => void;
/** Weak references hold what was read in this turn: collect in the next one. */
const collected = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  gc();
};

const roads = (): TerrainTransportationFeature[] => [
  {
    id: 7,
    class: 'primary',
    name: 'Midosuji',
    lines: [
      [
        [0.1, -0],
        [1 / 3, 0.2],
      ],
      [],
      [[0.5, 0.5]],
    ],
    bridgeConnections: [{ point: [0.1, 0.2], elevation: 4, radius: 9 }],
    bridgeApproachProfile: [
      { point: [0.1, 0], elevation: 3.25, flatness: 1, ground: 0, anchor: 0.5 },
      {
        point: [0.15, 0],
        elevation: 3,
        flatness: 1,
        ground: 0,
        anchor: 0.5,
        bankX: 0.05,
        bankZ: -0.02,
        anchorX: -12,
        anchorZ: 1 / 3,
      },
      { point: [0.2, 0.1], elevation: 1 / 7, flatness: 0 },
    ],
  },
  { class: 'path', lines: [] },
  { class: 'service', lines: [[[0.9, 0.9]]], bridgeApproachProfile: [] },
];

describe('kept features', () => {
  it('answers the list it was given while that lives, and the same one again after', async () => {
    let source: TerrainTransportationFeature[] | undefined = roads();
    const kept = keepTerrainFeatures(source);
    expect(kept.features()).toBe(source);
    const gone = new WeakRef(source);
    source = undefined;
    await collected();
    expect(gone.deref()).toBeUndefined();
    const again = kept.features();
    expect(again).toStrictEqual(roads());
    expect(Object.is(again[0]?.lines[0]?.[0]?.[1], -0)).toBe(true);
    // Whoever keeps the list as made again shares what is kept of it.
    expect(keepTerrainFeatures(again)).toBe(kept);
  });

  it('keeps a list once, and no point of it in its records', () => {
    const source = roads();
    const kept = keepTerrainFeatures(source);
    expect(keepTerrainFeatures(source)).toBe(kept);
    expect(keepTerrainFeatures([...source])).not.toBe(kept);
    expect(kept.records.map((record) => record.lines.length)).toEqual([0, 0, 0]);
    expect(kept.records[0]?.bridgeApproachProfile).toEqual([]);
    expect(kept.records[0]).toMatchObject({ id: 7, class: 'primary', name: 'Midosuji' });
    expect([...kept.lineEnds]).toEqual([3, 3, 4]);
    // The features themselves are left as they were.
    expect(source).toStrictEqual(roads());
  });

  it('makes polygons again with their holes, and lines beside them', async () => {
    const make = (): TerrainWaterFeature[] => [
      {
        class: 'lake',
        polygons: [
          {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ],
            holes: [
              [
                [0.4, 0.4],
                [0.6, 0.4],
                [0.6, 0.6],
              ],
              [
                [0.1, 0.1],
                [0.2, 0.1],
                [0.2, 0.2],
              ],
            ],
          },
          {
            outer: [
              [2, 2],
              [3, 2],
              [3, 3],
            ],
          },
        ],
      },
      {
        class: 'river',
        width: 12,
        lines: [
          [
            [0, 0.5],
            [1, 0.5],
          ],
        ],
      },
    ];
    const kept = keepTerrainFeatures(make());
    await collected();
    expect(kept.features()).toStrictEqual(make());
    expect([...kept.polygonEnds]).toEqual([2, 2]);
    expect([...kept.ringEnds]).toEqual([3, 4]);
    expect([...kept.lineEnds]).toEqual([0, 1]);
  });

  it('measures rings and lines where they are kept', () => {
    // A ring that doubles back, asked about over a grid that meets its corners and edges.
    const outer: TerrainSemanticLine = [
      [0.1, 0.1],
      [0.9, 0.2],
      [0.5, 0.5],
      [0.8, 0.9],
      [0.2, 0.7],
      [0.4, 0.4],
    ];
    const land: TerrainLandcoverFeature[] = [{ class: 'wood', polygons: [{ outer }] }];
    const { rings } = keepTerrainFeatures(land);
    for (let i = 0; i <= 20; i++)
      for (let j = 0; j <= 20; j++)
        expect(rings.encloses(0, i / 20, j / 20), `${i},${j}`).toBe(
          pointInPolygon([i / 20, j / 20], { outer }),
        );
    expect([...rings.bounds()]).toEqual([0.1, 0.1, 0.9, 0.9]);
    expect(rings.boundsDistance(0, 0.5, 0.5)).toBe(0);
    expect(rings.boundsDistance(0, 1.2, 1.3)).toBeCloseTo(0.5, 12);
    const lines = new TerrainPackedLines([[], outer]);
    expect(lines.count).toBe(2);
    expect(lines.boundsDistance(0, 0, 0)).toBe(Infinity);
    expect(lines.line(1)).toStrictEqual(outer);
    expect(lines.start(1)).toBe(0);
  });
});

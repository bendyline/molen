import { describe, expect, it } from 'vitest';
import { roadSettingRuns, taperedSpans, terrainBuiltShare } from '../src/road-setting';
import type { TerrainBuiltUpCoverage } from '../src/semantic-types';
import type { TerrainRoadSettingRow } from '../src/street-widths';

const SIZE = 1000;
const ROWS: readonly TerrainRoadSettingRow[] = [
  [0.15, 7],
  [0.25, 9],
];
const evidence = (size: number, values: number[]): TerrainBuiltUpCoverage => ({
  source: 'fixture',
  year: 2020,
  columns: 1,
  rows: 1,
  box: [0, 0, 1, 1],
  values: [0],
  surroundings: { size, values },
});

/** The runs of a straight road `length` long whose surroundings are `share` at each distance. */
const runs = (length: number, share: (distance: number) => number) =>
  roadSettingRuns(
    length,
    (distance) => [distance, 0],
    (x) => share(x),
    ROWS,
    SIZE,
  );

describe('the country round a road', () => {
  it('is read between the points of the lattice, and nearest past the tile', () => {
    const share = terrainBuiltShare(evidence(1, [0, 0.2, 0.4, 0.6]), SIZE);
    expect(share?.(0, 0)).toBe(0);
    expect(share?.(SIZE, 0)).toBeCloseTo(0.2);
    expect(share?.(0, SIZE)).toBeCloseTo(0.4);
    expect(share?.(SIZE / 2, SIZE / 2)).toBeCloseTo(0.3);
    expect(share?.(SIZE * 2, SIZE * 2)).toBeCloseTo(0.6);
    expect(terrainBuiltShare(undefined, SIZE)).toBeUndefined();
  });

  it('cuts a road where its width changes', () => {
    const cut = runs(900, (d) => (d < 300 ? 0.1 : d < 600 ? 0.2 : 0.3));
    expect(cut.map((run) => run.width)).toEqual([7, 9, Number.POSITIVE_INFINITY]);
    expect(cut[0]).toMatchObject({ from: 0, to: 300 });
    expect(cut[2]).toMatchObject({ from: 600, to: 900 });
  });

  it('gives a short stretch between two others the narrower one of them', () => {
    // 90 units of town on a country road, and as much country on a town road.
    expect(runs(900, (d) => (d > 300 && d < 390 ? 0.2 : 0.1))).toEqual([
      { from: 0, to: 900, width: 7 },
    ]);
    const step = runs(900, (d) => (d < 300 ? 0.1 : d < 390 ? 0.2 : 0.4));
    expect(step.map((run) => run.width)).toEqual([7, Number.POSITIVE_INFINITY]);
    expect(step[0]?.to).toBe(390);
    // A short end is kept: the road goes on in the next tile.
    expect(runs(900, (d) => (d < 90 ? 0.2 : 0.1))).toHaveLength(2);
  });
});

describe('a road opening out', () => {
  const always = () => true;
  it('widens by whole meters out of the wider stretch', () => {
    const tapered = taperedSpans(
      [
        { from: 0, to: 300, width: 7 },
        { from: 300, to: 600, width: 10 },
      ],
      always,
    );
    expect(tapered).toEqual([
      { from: 0, to: 300, width: 7 },
      { from: 300, to: 309, width: 8 },
      { from: 309, to: 318, width: 9 },
      { from: 318, to: 600, width: 10 },
    ]);
  });

  it('takes no more than half of a short stretch, and leaves what does not open out', () => {
    const spans = [
      { from: 0, to: 300, width: 7 },
      { from: 300, to: 340, width: 12 },
      { from: 340, to: 600, width: 7 },
    ];
    const tapered = taperedSpans(spans, always);
    expect(tapered.map((span) => span.width)).toEqual([7, 9, 11, 12, 11, 9, 7]);
    for (const [i, span] of tapered.entries())
      if (i > 0) expect(span.from).toBe(tapered[i - 1]?.to);
    expect(taperedSpans(spans, () => false)).toEqual(spans);
  });
});

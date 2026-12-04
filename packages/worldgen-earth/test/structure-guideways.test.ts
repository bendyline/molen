import { describe, expect, it } from 'vitest';
import {
  guidewayContains,
  structureGuidewayIssues,
  structureGuidewayProblems,
} from '../src/kernel/structure-guideways';
import {
  createStructureIndex,
  type StructureCatalogDoc,
  type StructurePlacement,
} from '../src/kernel/structure-index';

const station = (patch: Partial<StructurePlacement> = {}): StructurePlacement => ({
  id: 'test.monorail-station',
  title: 'Test monorail station',
  asset: 'test.structure.station',
  anchor: [-122.35, 47.62],
  datum: 'sea-level',
  elevation: 39.7,
  status: 'preview',
  source: 'https://example.com/station',
  guideways: [
    {
      top: 6.1,
      outline: [
        [-5, -10],
        [50, -10],
        [50, 10],
        [-5, 10],
      ],
    },
  ],
  ...patch,
});
const catalog = (entries: StructurePlacement[]): StructureCatalogDoc => ({
  format: 'molen/structure-placements@1',
  title: 'Test',
  entries,
});

describe('structure guideways', () => {
  it('accepts a station pinning its beams and finds points inside its outline', () => {
    const entry = station();
    expect(structureGuidewayProblems(entry.guideways)).toEqual([]);
    expect(createStructureIndex(catalog([entry])).entries).toHaveLength(1);
    const [guideway] = entry.guideways ?? [];
    if (!guideway) throw new Error('no guideway');
    expect(guidewayContains(guideway, 20, 0)).toBe(true);
    expect(guidewayContains(guideway, 60, 0)).toBe(false);
  });

  it('refuses bad outlines and heights, and a station on the terrain datum', () => {
    expect(
      structureGuidewayIssues([
        {
          top: Number.NaN,
          outline: [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
        },
        {
          top: 5,
          outline: [
            [0, 0],
            [10, 10],
            [10, 0],
            [0, 10],
          ],
        },
      ]),
    ).toEqual([
      'guideways.0.top: top must be a native model Y in metres',
      expect.stringMatching(/^guideways\.1\.outline: outline must be a simple polygon/),
    ]);
    expect(structureGuidewayProblems([])).toHaveLength(1);
    expect(() => createStructureIndex(catalog([station({ datum: 'terrain' })]))).toThrow(
      /guideways need the sea-level datum/,
    );
  });
});

import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticTile,
  webMercatorScaleAtLatitude,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import type { ResolvedStylePack } from '@bendyline/molen-worldgen/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  AIRPORT_BUILDING_TAG,
  AIRPORT_HALL_CLASS,
  AIRPORT_HALL_TAG,
} from '../src/kernel/airport-tags';
import { createRegionResolver } from '../src/kernel/region';
import { semanticTileToBatch } from '../src/kernel/semantic-adapter';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

let pack: ResolvedStylePack;
let atlas: Awaited<ReturnType<typeof loadDefaultAtlas>>;
beforeAll(async () => {
  [pack, atlas] = await Promise.all([loadDefaultPack(), loadDefaultAtlas()]);
});

const SIZE = 800;
function build(patch: Partial<TerrainSemanticTile>) {
  const scale = webMercatorScaleAtLatitude(49.19);
  const [x, z] = wgs84ToWebMercator(-123.18, 49.19);
  return semanticTileToBatch(
    { ...createEmptyTerrainSemanticTile(), ...patch },
    {
      level: 15,
      x: 0,
      z: 0,
      originX: x * scale,
      originZ: z * scale,
      size: SIZE,
      metersPerUnit: scale,
      levelBelowMax: 0,
    },
    { pack, atlas, regions: createRegionResolver(atlas, { metersPerUnit: scale }) },
  );
}
const outline = (half: number) => ({
  outer: [
    [0.5 - half, 0.5 - half],
    [0.5 + half, 0.5 - half],
    [0.5 + half, 0.5 + half],
    [0.5 - half, 0.5 + half],
  ] as [number, number][],
});
const tagged = (kind: string, height = 18) => ({
  id: 1,
  class: 'terminal',
  height,
  tags: { [AIRPORT_BUILDING_TAG]: kind },
  polygons: [outline(0.1)],
});

describe('airport buildings', () => {
  it('gives each kind a style of its own that the pack has', () => {
    const styles = {
      terminal: 'terminal',
      pier: 'pier',
      'terminal-regional': 'terminal_regional',
      'terminal-small': 'terminal_small',
      cargo: 'cargo',
      hangar: 'hangar',
      shed: 'shed',
    };
    for (const [kind, style] of Object.entries(styles)) {
      const [request] = build({ buildings: [tagged(kind)] }).buildings;
      expect(request?.style).toBe(`molen.worldgen.airport.${style}`);
      expect(pack.archstyles[request?.style ?? '']).toBeDefined();
    }
  });

  it('is a terminal inside, and stands ahead of what is around it', () => {
    const [request] = build({ buildings: [tagged('pier')] }).buildings;
    expect(request?.interiorLabels?.[0]).toBe('terminal');
    expect(request?.priority).toBe(1);
  });

  it('raises a hall out of the terminal roof', () => {
    const { buildings } = build({
      buildings: [tagged('terminal')],
      pois: [
        {
          id: 'airport:TEST:hall:0',
          class: AIRPORT_HALL_CLASS,
          point: [0.5, 0.5],
          heading: 0,
          tags: { [AIRPORT_HALL_TAG]: '90,40,18,9' },
        },
      ],
    });
    const hall = buildings.find((b) => b.style === 'molen.worldgen.airport.hall');
    expect(hall).toBeDefined();
    // It starts a little below the roof it stands on.
    expect(hall?.minHeight).toBeGreaterThan(16);
    expect(hall?.minHeight).toBeLessThan(18);
    expect(hall?.height).toBeCloseTo(27, 0);
  });
});

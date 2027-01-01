/**
 * The ground people live and work on: worn yards round houses (`TERRAIN_YARD_GROUND`), the open
 * land inside works and campuses (`TERRAIN_WORKING_GROUND`), and mapped classes a palette names.
 */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  TERRAIN_WORKING_GROUND,
  TERRAIN_YARD_GROUND,
  terrainWorkingGround,
} from '../src/building-coverage';
import { Heightfield } from '../src/heightfield';
import { landcoverColorLabel } from '../src/landcover-appearance';
import { terrainBareShare, terrainPavedShare } from '../src/paving-tone';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverRasterData } from '../src/semantic-client';
import {
  createEmptyTerrainSemanticTile,
  type TerrainLandcoverFeature,
} from '../src/semantic-types';

const context = {
  address: { level: 3, x: 2, z: 4 },
  pyramid: { maxLevel: 3 } as TerrainPyramidTileLayerContext['pyramid'],
  origin: [200, 400] as [number, number],
  tileSize: 100,
  heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
    origin: [200, 400],
    worldSize: [100, 100],
    height: { min: 0, max: 20 },
  }),
} satisfies Partial<TerrainPyramidTileLayerContext>;

const SIZE = 16;

/** The class over the whole tile. */
const land = (cls: string, subclass?: string): TerrainLandcoverFeature => ({
  id: 'fixture',
  class: cls,
  ...(subclass !== undefined ? { subclass } : {}),
  polygons: [
    {
      outer: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  ],
});

/** What a tile of `feature` is painted at `built` building coverage, sRGB 0-255. */
function painted(
  feature: TerrainLandcoverFeature,
  colors: Record<string, string>,
  built?: number,
  urban: object = {},
): number[] {
  const raster = createLandcoverRasterData(
    { ...createEmptyTerrainSemanticTile(), landcover: [feature] },
    context,
    {
      landcoverColors: colors,
      urbanGround: {
        color: '#808080',
        ...(built !== undefined
          ? { coverage: { size: 2, cells: new Float32Array(4).fill(built) } }
          : {}),
        ...urban,
      },
    },
    SIZE,
  );
  if (raster === undefined) throw new Error('expected a raster');
  const at = (SIZE / 2) * (SIZE + 1) * 4;
  return [...raster.pixels.slice(at, at + 3)];
}
const hex = (color: string): number[] => {
  const { r, g, b } = new THREE.Color(color).getRGB(
    { r: 0, g: 0, b: 0 } as THREE.RGB,
    THREE.SRGBColorSpace,
  );
  return [r, g, b].map((v) => Math.round(v * 255));
};

describe('worn ground round houses', () => {
  const colors = { residential: '#5c624e', open_ground: '#5c624e', yard: '#7a766a' };

  it('comes with the houses, on residential and unmapped ground alike', () => {
    const lawn = painted(land('residential'), colors, 0);
    const suburb = painted(land('residential'), colors, 0.12);
    const street = painted(land('residential'), colors, 0.25);
    expect(suburb[0]).toBeGreaterThan(lawn[0] as number);
    expect(street[0]).toBeGreaterThan(suburb[0] as number);
    expect(painted(land('open_ground'), colors, 0.12)[0]).toBeGreaterThan(lawn[0] as number);
    // Gardens stay the larger part of it.
    const yard = hex(colors.yard)[0] as number;
    expect(TERRAIN_YARD_GROUND.share).toBeLessThan(0.5);
    expect(street[0]).toBeLessThan((yard + (lawn[0] as number)) / 2 + 1);
  });

  it('is left to a palette that names it, and out where a host says so', () => {
    const { yard: _yard, ...plain } = colors;
    const lawn = painted(land('residential'), plain, 0);
    expect(painted(land('residential'), plain, 0.12)).toEqual(lawn);
    expect(painted(land('residential'), colors, 0.12, { yards: false })).toEqual(lawn);
  });
});

describe('open land inside a works or a campus', () => {
  const colors = { residential: '#5c624e', industrial: '#94979a', school: '#c2b799' };

  it('is mostly lawn with nothing built near, and all yard among its buildings', () => {
    const empty = painted(land('industrial'), colors, 0);
    const dense = painted(land('industrial'), colors, 0.3);
    expect(dense).toEqual(painted(land('industrial'), colors, 0.3, { working: false }));
    expect(empty[1]).toBeLessThan((hex(colors.industrial)[1] as number) - 25);
    expect(empty[1]).toBeGreaterThan(hex(colors.residential)[1] as number);
    // Without any coverage to read the land is as empty as the map says.
    expect(painted(land('industrial'), colors)).toEqual(empty);
  });

  it('reaches a palette of sand or stone, not only of grey paving, and leaves grown colors', () => {
    const sand = painted(land('school'), colors, 0);
    expect(sand[0]).toBeLessThan((hex(colors.school)[0] as number) - 60);
    const green = { ...colors, school: '#5d7046' };
    expect(painted(land('school'), green, 0)).toEqual(hex(green.school));
    expect(painted(land('school'), colors, 0, { working: false })).toEqual(hex(colors.school));
  });

  it('tells bare ground by its color', () => {
    const share = (color: string) => {
      const { r, g, b } = new THREE.Color(color);
      return [terrainBareShare(r, g, b), terrainPavedShare(r, g, b)];
    };
    expect(share('#94979a')[0]).toBe(1);
    expect(share('#c2b799')[0]).toBe(1);
    expect(share('#c2b799')[1]).toBeLessThan(0.5);
    expect(share('#8e6c55')[0]).toBe(1);
    expect(share('#5d7046')[0]).toBe(0);
  });

  it('rises from its least with the buildings', () => {
    for (const [label, { least, full }] of Object.entries(TERRAIN_WORKING_GROUND)) {
      expect(terrainWorkingGround(label, 0)).toBeCloseTo(least, 6);
      expect(terrainWorkingGround(label, full)).toBe(1);
      expect(terrainWorkingGround(label, full / 2)).toBeGreaterThan(least);
    }
    expect(terrainWorkingGround('forest', 0)).toBe(1);
  });
});

describe('a palette label for a mapped class', () => {
  it('is the class itself where the palette names it, else its appearance', () => {
    const golf = land('landuse', 'golf_course');
    expect(landcoverColorLabel(golf, { golf_course: '#607249', grass: '#8d8a63' })).toBe(
      'golf_course',
    );
    expect(landcoverColorLabel(golf, { grass: '#8d8a63' })).toBe('grass');
    expect(landcoverColorLabel(golf, undefined)).toBe('grass');
    const colors = { golf_course: '#607249', grass: '#8d8a63' };
    expect(painted(golf, colors, 0)).toEqual(hex(colors.golf_course));
  });
});

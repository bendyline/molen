import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { agricultureFarColor, agricultureRasterColor } from '../src/agriculture-surface';
import {
  landcoverCanopyTint,
  landcoverRoofPick,
  paintLandcoverFeatures,
  paintLandcoverRaster,
  rasterCover,
  TERRAIN_FAR_ROOF_COLORS,
} from '../src/landcover-raster';
import type { TerrainBuildingFeature } from '../src/semantic-types';
import { TERRAIN_SURFACE_STYLES } from '../src/surface-styles';

const SIZE = 16;

it('mixes natural cover in linear light across buffered tile edges but protects managed ground', () => {
  const test = (x: number, kind: string) => {
    const a = 0.5 - x / 64;
    const features = ['grass', kind].map((name, i) => ({
      class: name,
      polygons: [
        {
          outer: [
            [i ? a : -1, -1],
            [i ? 2 : a, -1],
            [i ? 2 : a, 2],
            [i ? a : -1, 2],
          ] as [number, number][],
        },
      ],
    }));
    return paintLandcoverRaster(
      features,
      32,
      [new THREE.Color(0, 1, 0), new THREE.Color(1, 0, 0)],
      { origin: [x, 0], tileSize: 64 },
    ).pixels;
  };
  const pixels = test(0, 'barren');
  expect(pixels[15 * 4]).toBeGreaterThan(0);
  expect(pixels[3 * 4]).toBe(0);
  expect(pixels[16 * 4 + 1]).toBeGreaterThan(0);
  expect(test(0, 'farmland')[15 * 4]).toBe(0);
  expect(test(-32, 'barren').slice(31 * 4, 32 * 4)).toEqual(pixels.slice(15 * 4, 16 * 4));
});

it('keeps crop passes in phase at tile seams and retires to the mean from high above', () => {
  const field = {
    fieldId: 'corn',
    crop: 'corn',
    evidence: 'mapped',
    source: 'map',
    stage: 'ripe',
    color: '#b7a655',
    soil: '#776644',
    rowAngle: 0,
    spacing: 1,
    pattern: 'rows',
  } as const;
  const mean = agricultureFarColor(field, new THREE.Color());
  const a = agricultureRasterColor(field, [40, -64], 80, 2);
  const b = agricultureRasterColor(field, [40, 16], 80, 2);
  if (typeof a !== 'function' || typeof b !== 'function') throw new Error('passes not visible');
  expect(a(0.5, 1).r).toBeCloseTo(b(0.5, 0).r);
  expect(a(0, 0).r).toBeGreaterThan(a(0, 0.2).r);
  expect((a(0, 0).r + a(0, 0.2).r) / 2).toBeCloseTo(mean.r);
  expect(agricultureRasterColor(field, [40, -64], 80, 8)).toEqual(mean);
  expect(agricultureRasterColor({ ...field, pattern: 'plain' }, [40, -64], 80, 2)).toEqual(
    new THREE.Color(field.color),
  );
});

function ground(): Uint8Array {
  const pixels = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) pixels.set([0x33, 0x66, 0x33, 255], i * 4);
  return pixels;
}

function house(id: number, col: number, row: number): TerrainBuildingFeature {
  // One texel square.
  const u = col / SIZE,
    v = row / SIZE,
    w = 1 / SIZE;
  return {
    id,
    class: 'building',
    polygons: [
      {
        outer: [
          [u, v],
          [u + w, v],
          [u + w, v + w],
          [u, v + w],
        ],
      },
    ],
  };
}

const pixel = (pixels: Uint8Array, col: number, row: number): number[] => [
  ...pixels.slice((row * SIZE + col) * 4, (row * SIZE + col) * 4 + 3),
];

describe('far land cover features', () => {
  it('paints each footprint in its own roof color, the same wherever it is drawn', () => {
    const buildings = Array.from({ length: 12 }, (_, i) => house(i, 1 + i, 4));
    const pixels = ground();
    paintLandcoverFeatures(pixels, SIZE, 100, [], buildings);
    const roofs = new Set(buildings.map((_, i) => pixel(pixels, 1 + i, 4).join(',')));
    expect(roofs.size).toBeGreaterThan(3);
    // A roof takes 0.8 of a texel it covers, over the ground.
    const first = buildings[0] as TerrainBuildingFeature;
    const pick = TERRAIN_FAR_ROOF_COLORS[
      landcoverRoofPick(first, TERRAIN_FAR_ROOF_COLORS.length)
    ] as string;
    const expected = 0x33 * 0.2 + Number.parseInt(pick.slice(1, 3), 16) * 0.8;
    expect(Math.abs((pixel(pixels, 1, 4)[0] as number) - expected)).toBeLessThanOrEqual(1);
    // By id: the same building in another tile picks the same color.
    expect(landcoverRoofPick(house(7, 9, 9), 10)).toBe(landcoverRoofPick(house(7, 2, 2), 10));
    // One color for all, when a host asks for it.
    const plain = ground();
    paintLandcoverFeatures(plain, SIZE, 100, [], buildings, { roofColor: '#808080' });
    expect(new Set(buildings.map((_, i) => pixel(plain, 1 + i, 4).join(','))).size).toBe(1);
  });

  it('paints roads in the street style asphalt', () => {
    const pixels = ground();
    paintLandcoverFeatures(
      pixels,
      SIZE,
      16,
      [
        {
          class: 'primary',
          width: 4,
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
        },
      ],
      [],
    );
    const asphalt = Number.parseInt(TERRAIN_SURFACE_STYLES.modern.road.slice(1, 3), 16);
    const [r] = pixel(pixels, 8, 7);
    expect(Math.abs((r as number) - (0x33 * 0.1 + asphalt * 0.9))).toBeLessThanOrEqual(2);
  });
});

describe('far canopy', () => {
  it('blends measured crowns across coarse grid cells with no residual tint at zero cover', () => {
    const coverage = {
      source: 'test',
      year: 2026,
      columns: 2,
      rows: 2,
      box: [0, 0, 1, 1] as [number, number, number, number],
      values: [0, 0.25, 0.75, 1],
    };
    expect(rasterCover(coverage, 0.5, 0.5)).toBeCloseTo(0.5);
    expect(rasterCover(coverage, -1, 0)).toBe(0);
    expect(rasterCover(coverage, 1, 1)).toBe(1);
    const tint = landcoverCanopyTint({ canopy: { minDepth: 3, color: '#000000' } }, 3, 200);
    expect(tint?.(new THREE.Color(1, 1, 1), 0, 0, 0).r).toBe(1);
    expect(tint?.(new THREE.Color(1, 1, 1), 0, 0, 0.7).r).toBeCloseTo(0.3);
  });

  it('keeps the mean crown cover when even broad clumps become subpixel', () => {
    const tint = landcoverCanopyTint(
      { canopy: { minDepth: 3, cover: 0.6, color: '#000000' } },
      5,
      150,
    );
    for (const x of [0, 200, 570]) {
      expect(tint?.(new THREE.Color('#ffffff'), x, 40).g).toBeCloseTo(0.4);
    }
  });

  it('shades clumps of crowns with relief, fading the fine clumps on coarse texels', () => {
    const tint = landcoverCanopyTint({ canopy: { minDepth: 3 } }, 3, 10);
    if (tint === undefined) throw new Error('expected a tint');
    const greens: number[] = [];
    for (let x = 0; x < 600; x += 10) greens.push(tint(new THREE.Color('#556b44'), x, 0).g);
    expect(Math.max(...greens) - Math.min(...greens)).toBeGreaterThan(0.01);
    // Darker than the class color on average: crowns over the ground.
    expect(greens.reduce((a, b) => a + b, 0) / greens.length).toBeLessThan(
      new THREE.Color('#556b44').g,
    );
    expect(landcoverCanopyTint({ canopy: { minDepth: 3 } }, 2)).toBeUndefined();
  });
});

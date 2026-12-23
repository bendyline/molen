import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createTerrainGroundMaterial } from '../src/ground-material';
import { Heightfield } from '../src/heightfield';
import {
  appendTerrainLineBand,
  TERRAIN_ROAD_WEAR_STEP,
  TERRAIN_SURFACE_KIND,
  TerrainSurfaceMeshBuilder,
  terrainLinePath,
  terrainPaintBeneath,
} from '../src/linear-features';
import {
  TERRAIN_CONCRETE_DECK,
  TERRAIN_PAVING_CLASSES,
  TERRAIN_PAVING_FRESH,
  TERRAIN_PAVING_STRETCH,
  TERRAIN_PAVING_TONE,
  terrainPavingAreaTone,
  terrainPavingFactor,
  terrainPavingTone,
  terrainRoadPavingTone,
} from '../src/paving-tone';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { resolveTerrainSurfaceStyle, TERRAIN_SURFACE_STYLES } from '../src/surface-styles';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 2, z: 4 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [200, 400],
      chunkSize: 1000,
      tileResolution: 9,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
      origin: [200, 400],
      worldSize: [1000, 1000],
      height: { min: 0, max: 20 },
    }),
    origin: [200, 400],
    tileSize: 1000,
    signal: new AbortController().signal,
  };
}

describe('paving tone', () => {
  it('is deterministic, bounded by its stops and flat at zero stops', () => {
    const stops = TERRAIN_PAVING_TONE;
    for (let i = 0; i < 200; i++) {
      const x = 5_000_000 + i * 37.3,
        z = -1_200_000 + i * 53.1;
      const tone = terrainPavingTone(x, z, stops);
      expect(tone).toBe(terrainPavingTone(x, z, stops));
      expect(tone).toBeGreaterThanOrEqual(2 ** -stops);
      expect(tone).toBeLessThanOrEqual(2 ** stops);
      expect(terrainPavingTone(x, z, 0)).toBe(1);
    }
    expect(terrainPavingTone(Number.NaN, 0, stops)).toBe(1);
    expect(terrainPavingFactor(0.5, 1)).toBe(1);
    expect(terrainPavingFactor(0, 1)).toBe(0.5);
  });

  it('keeps the median at the style color and reaches both ends of its spread', () => {
    const logs: number[] = [];
    for (let i = 0; i < 60; i++)
      for (let j = 0; j < 60; j++)
        logs.push(
          Math.log2(
            terrainPavingTone(
              i * TERRAIN_PAVING_STRETCH * 1.3,
              j * TERRAIN_PAVING_STRETCH * 1.3,
              1,
            ),
          ),
        );
    logs.sort((a, b) => a - b);
    const median = logs[logs.length >> 1] ?? 0;
    const mean = logs.reduce((sum, v) => sum + v, 0) / logs.length;
    // Uniform in stops: median and mean of the log near 0, quartiles near ±0.5.
    expect(Math.abs(median)).toBeLessThan(0.06);
    expect(Math.abs(mean)).toBeLessThan(0.04);
    expect(logs[Math.floor(logs.length * 0.25)]).toBeCloseTo(-0.5, 1);
    expect(logs[Math.floor(logs.length * 0.75)]).toBeCloseTo(0.5, 1);
    expect(logs[0]).toBeLessThan(-0.95);
    expect(logs.at(-1)).toBeGreaterThan(0.95);
  });

  /** Mean length of one tone along a straight road of class `importance`, meters. */
  const meanRun = (importance: number, heading: number, key?: string): number => {
    const dx = Math.cos(heading),
      dz = Math.sin(heading);
    let changes = 0;
    let last = terrainRoadPavingTone(1000, 2000, 1, importance, key);
    for (let d = 1; d <= 60_000; d += 1) {
      const tone = terrainRoadPavingTone(1000 + dx * d, 2000 + dz * d, 1, importance, key);
      if (tone !== last) changes++;
      last = tone;
    }
    return 60_000 / Math.max(1, changes);
  };

  it('changes tone by road class: a freeway every kilometre or so, a street every block', () => {
    for (const heading of [0, Math.PI / 2, 0.9]) {
      // An arterial keeps one tone for blocks: a single 80 m lattice for every road made each
      // major road change tone every 60–110 m, patchy (Mike, 2026-12-12).
      expect(meanRun(0, heading), `freeway ${heading}`).toBeGreaterThan(1000);
      expect(meanRun(2, heading, 'Rainier Ave S'), `primary ${heading}`).toBeGreaterThan(550);
      const street = meanRun(5, heading, 'S Main St');
      expect(street, `street ${heading}`).toBeGreaterThan(150);
      expect(street, `street ${heading}`).toBeLessThan(340);
    }
    // The class rows run from long and even to short and varied.
    TERRAIN_PAVING_CLASSES.forEach((row, i) => {
      const before = TERRAIN_PAVING_CLASSES[i - 1];
      if (!before) return;
      expect(row.stretch).toBeLessThanOrEqual(before.stretch);
      expect(row.spread).toBeGreaterThanOrEqual(before.spread);
      expect(row.lift).toBeLessThanOrEqual(before.lift);
    });
  });

  it('varies an arterial less than a side street, and gives each named road its own tones', () => {
    const [freeway] = TERRAIN_PAVING_CLASSES;
    if (!freeway) throw new Error('expected a freeway row');
    let freewayMin = Infinity,
      freewayMax = 0;
    for (let i = 0; i < 400; i++) {
      const tone = terrainRoadPavingTone(i * 1700, i * 900, 1, 0, 'I-5');
      freewayMin = Math.min(freewayMin, tone);
      freewayMax = Math.max(freewayMax, tone);
    }
    // About a freeway's own color, paler than a street's.
    expect(freewayMin).toBeGreaterThanOrEqual(2 ** (freeway.lift - freeway.spread) - 1e-9);
    expect(freewayMax).toBeLessThanOrEqual(2 ** (freeway.lift + freeway.spread) + 1e-9);
    // Two streets crossing in the same cells take different tones, each its own along its length.
    let differ = 0;
    for (let i = 0; i < 200; i++) {
      const x = i * 333,
        z = i * 777;
      if (
        terrainRoadPavingTone(x, z, 1, 5, '5th Ave') !==
        terrainRoadPavingTone(x, z, 1, 5, 'Pike St')
      )
        differ++;
    }
    expect(differ).toBeGreaterThan(180);
    expect(terrainRoadPavingTone(10, 20, 1, 5, 'Pike St')).toBe(
      terrainRoadPavingTone(10, 20, 1, 5, 'Pike St'),
    );
    expect(terrainRoadPavingTone(10, 20, 0, 5, 'Pike St')).toBe(1);
    // A style of one tone (1910's dirt) draws every class in it.
    expect(terrainRoadPavingTone(10, 20, 0, 0, 'I-5')).toBe(1);
  });

  it('leaves a bridge deck bare concrete where the country does, and tones it as its road elsewhere', () => {
    const { lift, spread } = TERRAIN_CONCRETE_DECK;
    for (let i = 0; i < 200; i++) {
      const [x, z] = [i * 911, i * 577];
      const deck = terrainRoadPavingTone(x, z, 1, 1, 'US 1', true);
      expect(deck).toBeGreaterThanOrEqual(2 ** (lift - spread) - 1e-9);
      expect(deck).toBeLessThanOrEqual(2 ** (lift + spread) + 1e-9);
    }
    // The palest arterial is still darker than an ordinary deck.
    expect(2 ** (TERRAIN_PAVING_CLASSES[1]?.lift ?? 1)).toBeLessThan(2 ** (lift - spread));
    expect(terrainRoadPavingTone(1, 2, 0, 1, 'US 1', true)).toBe(1);
  });

  it('gives lots their own tone, apart from the road lattice', () => {
    let same = 0;
    for (let i = 0; i < 100; i++) {
      const x = i * 211.7,
        z = i * 97.3;
      if (terrainPavingAreaTone(x, z, 1) === terrainPavingTone(x, z, 1)) same++;
    }
    expect(same).toBeLessThan(10);
  });

  it('tones each road quad by the stretch its middle lies in, and wears fresh stretches less', () => {
    const ctx = context();
    const builder = new TerrainSurfaceMeshBuilder(ctx);
    builder.ensureAttribute('surfaceDetail', 4);
    const path = terrainLinePath(
      [
        [0.05, 0.5],
        [0.95, 0.5],
      ],
      ctx.tileSize,
    );
    // A service road's short stretches, so 900 m of it crosses several.
    const tone = (x: number, z: number): number =>
      terrainRoadPavingTone(ctx.origin[0] + x, ctx.origin[1] + z, TERRAIN_PAVING_TONE, 6);
    appendTerrainLineBand(
      builder,
      path,
      { width: 7, color: '#646766', surface: TERRAIN_SURFACE_KIND.road, lanes: 2, wear: 2 },
      { spacing: 6, tone },
    );
    const mesh = builder.mesh('road');
    if (!mesh) throw new Error('expected a road mesh');
    const colors = mesh.geometry.getAttribute('color');
    const positions = mesh.geometry.getAttribute('position');
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    const base = new THREE.Color('#646766');
    const seen = new Set<number>();
    let fresh = 0;
    for (let i = 0; i < colors.count; i++) {
      const factor = colors.getX(i) / base.r;
      seen.add(Math.round(factor * 1000));
      expect(colors.getY(i) / base.g).toBeCloseTo(factor, 4);
      expect(factor).toBeGreaterThanOrEqual(2 ** -TERRAIN_PAVING_TONE - 1e-4);
      expect(factor).toBeLessThanOrEqual(2 ** TERRAIN_PAVING_TONE + 1e-4);
      // The vertex is a corner of a 6 m quad whose middle lies in a stretch of that tone.
      const x = positions.getX(i);
      expect(positions.getZ(i)).toBeCloseTo(ctx.tileSize * 0.5, -1);
      const near = [-3, 0, 3].some(
        (d) => Math.abs(tone(x + d, ctx.tileSize * 0.5) - factor) < 1e-4,
      );
      expect(near).toBe(true);
      const wear = Math.floor(detail.getW(i) / TERRAIN_ROAD_WEAR_STEP);
      expect(wear === 2 || wear === 1).toBe(true);
      if (wear === 1) {
        fresh++;
        expect(factor).toBeLessThanOrEqual(TERRAIN_PAVING_FRESH + 1e-4);
      }
    }
    // 900 m of service road crosses several stretches.
    expect(seen.size).toBeGreaterThan(3);
    expect(fresh).toBeGreaterThan(0);
  });

  it('fades paint into the stretch it lies on, at that stretch’s tone', () => {
    const ctx = context();
    const builder = new TerrainSurfaceMeshBuilder(ctx);
    builder.ensureAttribute('surfaceDetail', 4);
    const path = terrainLinePath(
      [
        [0.05, 0.5],
        [0.95, 0.5],
      ],
      ctx.tileSize,
    );
    const beneath = { color: '#646766' };
    const tone = (x: number, z: number): number =>
      terrainRoadPavingTone(ctx.origin[0] + x, ctx.origin[1] + z, TERRAIN_PAVING_TONE, 6);
    appendTerrainLineBand(
      builder,
      path,
      {
        width: 0.12,
        color: '#ffffff',
        surface: TERRAIN_SURFACE_KIND.paint,
        beneath,
        dash: [3, 6],
      },
      { tone },
    );
    const mesh = builder.mesh('paint');
    if (!mesh) throw new Error('expected a paint mesh');
    const colors = mesh.geometry.getAttribute('color');
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    const codes = new Set<number>();
    for (let i = 0; i < detail.count; i++) {
      // The paint itself keeps its color.
      expect(colors.getX(i)).toBeCloseTo(1, 4);
      codes.add(Math.round(detail.getW(i)));
    }
    expect(codes.size).toBeGreaterThan(2);
    const tones = new Set<number>();
    for (let x = 50; x <= 950; x += 3) tones.add(terrainPaintBeneath(beneath, tone(x, 500)));
    for (const code of codes) expect(tones.has(code)).toBe(true);
    expect(terrainPaintBeneath(beneath, 1)).toBe(terrainPaintBeneath(beneath));
    expect(terrainPaintBeneath(undefined, 1)).toBe(terrainPaintBeneath());
    expect(terrainPaintBeneath(beneath, 0.5)).not.toBe(terrainPaintBeneath(beneath));
  });

  it('is a style setting: on for modern streets, off for 1910 dirt, range-checked', () => {
    expect(TERRAIN_SURFACE_STYLES.modern.pavingTone ?? TERRAIN_PAVING_TONE).toBe(
      TERRAIN_PAVING_TONE,
    );
    expect(TERRAIN_SURFACE_STYLES['1910'].pavingTone).toBe(0);
    expect(() =>
      resolveTerrainSurfaceStyle({ ...TERRAIN_SURFACE_STYLES.modern, pavingTone: 3 }),
    ).toThrow(/pavingTone/);
    expect(resolveTerrainSurfaceStyle({ ...TERRAIN_SURFACE_STYLES.modern, pavingTone: 0 })).toEqual(
      expect.objectContaining({ pavingTone: 0 }),
    );
  });

  it('leaves paved ground even in the ground material: mapped areas are toned whole', () => {
    // The shader once cut near-neutral ground into 32 m cells of a warped grid, each its own
    // tone: wavy, diagonal patches no lot was paved in. Paved areas are toned whole where land
    // cover is painted (paved-area-tone.test.ts).
    const material = createTerrainGroundMaterial();
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>\n#include <normal_fragment_maps>',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.fragmentShader).not.toContain('terrainPavedLot');
    expect(shader.fragmentShader).not.toContain('float paved =');
    expect(shader.fragmentShader).toContain('return lum * tint;');
    material.dispose();
  });
});

/** Reefs under the sea: a share of reef at each vertex of its surface, and nothing standing in it. */
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createTerrainSemanticObject,
  createTerrainWaterMaterial,
  createTerrainWaterMaterialAsync,
  createTerrainWaterStages,
  setTerrainWaterTime,
  terrainWaterSurfaceHeight,
} from '../src/client';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidDescriptor } from '../src/pyramid-types';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
} from '../src/semantic-types';
import { WATER_REEF_ATTRIBUTE, WaterReefs } from '../src/water-reef';

const SIZE = 640;
const pyramid: TerrainPyramidDescriptor = {
  name: 'water-reef-test',
  origin: [-SIZE, -SIZE],
  rootSize: SIZE * 4,
  minLevel: 0,
  maxLevel: 2,
  tileResolution: 65,
  height: { min: 0, max: 24 },
  layers: [],
  skirts: false,
};
const ring = (west: number, north: number, east: number, south: number): TerrainSemanticPoint[] => [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];

/** A tile of sea with a strip of land at its east side, and a reef out in it over ground at 12 m. */
async function reefTile() {
  const heightfield = new Heightfield(new Float32Array(65 * 65).fill(0.5), 65, 65, {
    origin: [0, 0],
    worldSize: [SIZE, SIZE],
    height: { min: 0, max: 24 },
  });
  const address = { level: 2, x: 1, z: 1 };
  const bare = (water: TerrainSemanticTile['water']): TerrainSemanticTile =>
    ({
      ...createEmptyTerrainSemanticTile(address),
      water,
    }) as TerrainSemanticTile;
  const source = {
    load: async () =>
      bare([
        { id: 1, class: 'ocean', polygons: [{ outer: ring(0, 0, 0.8, 1) }] },
        { id: 2, class: 'reef', polygons: [{ outer: ring(0.2, 0.3, 0.45, 0.7) }] },
      ]),
  };
  const stages = createTerrainWaterStages({
    tiles: source as never,
    native: source as never,
    pyramid,
    sourceMinLevel: 0,
    sourceMaxLevel: 2,
    seaLevel: 0,
    heights: { load: async () => heightfield } as never,
  });
  const tile = (await stages.source.load(address, new AbortController().signal)) as never;
  const context = {
    address,
    origin: [0, 0] as [number, number],
    tileSize: SIZE,
    pyramid,
    heightfield,
    signal: new AbortController().signal,
  };
  return { tile: tile as TerrainSemanticTile, context };
}

describe('reefs under the sea', () => {
  it('come up across a soft rim, whole inside and nothing outside', () => {
    const reefs = new WaterReefs([{ outer: ring(0.25, 0.25, 0.75, 0.75) }], SIZE, 40);
    expect(reefs.at(320, 320)).toBe(1);
    expect(reefs.at(100, 100)).toBe(0);
    expect(reefs.at(160, 320)).toBeCloseTo(0.5, 5);
    // Both ways from the rim, and no jump along the way.
    let before = 0;
    for (let x = 140; x <= 180; x += 2) {
      const share = reefs.at(x, 320);
      expect(share).toBeGreaterThanOrEqual(before);
      expect(share - before).toBeLessThan(0.12);
      before = share;
    }
    expect(before).toBe(1);
    // Only the cells its rim crosses need corners of their own.
    expect(reefs.isNear(10, 20)).toBe(true);
    expect(reefs.isNear(20, 20)).toBe(false);
    expect(reefs.isNear(2, 2)).toBe(false);
  });

  it('go on across the side of a tile, and round a hole in them', () => {
    const reefs = new WaterReefs(
      [{ outer: ring(0, 0.2, 0.6, 0.8), holes: [[...ring(0.2, 0.4, 0.4, 0.6)].reverse()] }],
      SIZE,
      40,
    );
    // The west side is where the tile cut the reef, not its rim.
    expect(reefs.at(0, 320)).toBe(1);
    expect(reefs.at(192, 320)).toBe(0);
    expect(reefs.at(320, 320)).toBe(1);
  });

  it('are color in the sea and never water of their own', async () => {
    const { tile, context } = await reefTile();
    const object = createTerrainSemanticObject(tile, context as never, { seaLevel: 0 });
    let water: THREE.Mesh | undefined;
    object.traverse((child) => {
      if (child.name === 'semantic:water') water = child as THREE.Mesh;
    });
    const geometry = (water as THREE.Mesh).geometry;
    const positions = geometry.getAttribute('position');
    const reef = geometry.getAttribute(WATER_REEF_ATTRIBUTE);
    const sea = terrainWaterSurfaceHeight(
      tile.water[0]?.polygons?.[0] as never,
      context as never,
      0.65,
      0,
      undefined,
      'ocean',
    );
    let over = 0;
    for (let i = 0; i < positions.count; i++) {
      // The ground under the reef reads 12 m, and the sea lies level over it.
      expect(positions.getY(i)).toBeLessThanOrEqual(sea + 1e-4);
      const x = positions.getX(i) / SIZE,
        z = positions.getZ(i) / SIZE;
      const share = reef.getX(i);
      if (x < 0.1 || x > 0.55 || z < 0.2 || z > 0.8) expect(share).toBe(0);
      if (share > 0.9) over++;
    }
    expect(over).toBeGreaterThan(0);
    // The sea is drawn once: no triangle of the reef's own over it.
    let area = 0;
    for (let i = 0; i + 2 < positions.count; i += 3) {
      const [a, b, c] = [i, i + 1, i + 2].map((k) => [positions.getX(k), positions.getZ(k)]) as [
        number,
        number,
      ][];
      area += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
    }
    expect(area / (SIZE * SIZE)).toBeCloseTo(0.8, 2);
    geometry.dispose();
  });

  it('are read by both backends, and stay where they are as the water moves', async () => {
    const material = createTerrainWaterMaterial();
    const shader = {
      uniforms: {} as Record<string, THREE.IUniform>,
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.vertexShader).toContain(`vTerrainWaterReef = ${WATER_REEF_ATTRIBUTE}`);
    // Under the shallows and foam.
    expect(shader.fragmentShader.lastIndexOf('terrainWaterReefColor(')).toBeLessThan(
      shader.fragmentShader.lastIndexOf('terrainWaterShoreColor('),
    );
    const offset = shader.uniforms.terrainWaterReefOffset?.value as THREE.Vector4;
    setTerrainWaterTime(material, 0, [500, -300]);
    const at = offset.toArray();
    setTerrainWaterTime(material, 90, [500, -300]);
    expect(offset.toArray()).toEqual(at);
    setTerrainWaterTime(material, 90, [560, -300]);
    expect(offset.toArray()).not.toEqual(at);
    const node = await createTerrainWaterMaterialAsync({}, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in node)) throw new Error('Expected node water');
    const names: unknown[] = [];
    node.colorNode?.traverse((child: { name?: unknown }) => names.push(child.name));
    expect(names).toContain('terrainWaterReefOffset');
    for (const each of [material, node]) each.dispose();
  });
});

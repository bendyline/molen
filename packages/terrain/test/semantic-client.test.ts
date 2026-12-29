import { isInstanceBatch } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { setTerrainGroundCutout, TerrainGroundCutoutController } from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { renderedGroundSampler } from '../src/rendered-ground';
import {
  createDefaultTerrainSemanticRenderer,
  createTerrainSemanticObject,
  createTerrainSemanticObjectSliced,
  createTerrainSemanticPyramidLayer,
  createTerrainWaterMaterial,
  disposeTerrainSemanticObject,
  setTerrainWaterTime,
  type TerrainBuildingWalls,
  terrainLandcoverColor,
} from '../src/semantic-client';
import type { TerrainSemanticTile } from '../src/semantic-types';
import { WATERWAY_SURFACE_LIFT } from '../src/transport-features';
import { WATER_CALM_ATTRIBUTE, WATER_CALM_LINE } from '../src/water-shore';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 2, z: 4 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 2,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [200, 400],
      chunkSize: 100,
      tileResolution: 2,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: {
        loadRadius: 1,
        unloadRadius: 2,
        maxConcurrentLoads: 1,
        maxResidentTiles: 4,
      },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(4).fill(0.5), 2, 2, {
      origin: [200, 400],
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
    origin: [200, 400],
    tileSize: 100,
    signal: new AbortController().signal,
  };
}

function semanticTile(): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [
      {
        class: 'temperate_forest',
        density: 1,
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
      },
    ],
    water: [
      {
        polygons: [
          {
            outer: [
              [0.05, 0.05],
              [0.2, 0.05],
              [0.2, 0.2],
              [0.05, 0.2],
            ],
          },
        ],
      },
      {
        class: 'stream',
        width: 2,
        lines: [
          [
            [0, 0.2],
            [1, 0.25],
          ],
        ],
      },
    ],
    transportation: [
      {
        class: 'primary',
        width: 8,
        lines: [
          [
            [0, 0.5],
            [0.5, 0.55],
            [1, 0.5],
          ],
        ],
      },
    ],
    buildings: [
      {
        height: 12,
        polygons: [
          {
            outer: [
              [0.35, 0.35],
              [0.5, 0.35],
              [0.5, 0.5],
              [0.35, 0.5],
            ],
          },
        ],
      },
    ],
  };
}

describe('normalized semantic mesh adapter', () => {
  it('keeps a mapped water feature level across tiles and drops only the selected ribbon', () => {
    const tile = semanticTile();
    const [pool, stream] = tile.water;
    if (!pool || !stream) throw new Error('Expected pond and stream fixtures');
    tile.water = [
      { ...pool, id: 11 },
      { ...stream, id: 12 },
      {
        id: 13,
        lines: [
          [
            [0.8, 0.8],
            [0.9, 0.8],
          ],
        ],
      },
    ];
    for (const base of [4, 20]) {
      const ctx = context();
      ctx.heightfield = new Heightfield(new Float32Array(4).fill(base / 20), 2, 2, {
        origin: ctx.origin,
        worldSize: [100, 100],
        height: { min: 0, max: 20 },
      });
      const object = createTerrainSemanticObject(tile, ctx, {
        renderLandcover: false,
        renderTransportation: false,
        renderBuildings: false,
        waterFeatureStyle: ({ id }) =>
          id === 11 ? { elevation: 8.5 } : id === 12 ? { hideLines: true } : undefined,
      });
      const water = object.getObjectByName('semantic:water') as THREE.Mesh;
      const ribbon = object.getObjectByName('semantic:waterways') as THREE.Mesh;
      water.geometry.computeBoundingBox();
      ribbon.geometry.computeBoundingBox();
      expect(water.geometry.boundingBox?.min.y).toBe(8.5);
      expect(water.geometry.boundingBox?.max.y).toBe(8.5);
      expect(ribbon.geometry.boundingBox?.min.z).toBeGreaterThan(75);
      expect(ribbon.geometry.boundingBox?.min.y).toBeCloseTo(base + WATERWAY_SURFACE_LIFT);
      // Marked as a line, which the water's vertex shader lifts with distance; the pond is not.
      expect(new Set(ribbon.geometry.getAttribute(WATER_CALM_ATTRIBUTE).array)).toEqual(
        new Set([WATER_CALM_LINE]),
      );
      expect(Math.max(...water.geometry.getAttribute(WATER_CALM_ATTRIBUTE).array)).toBeLessThan(
        WATER_CALM_LINE,
      );
      disposeTerrainSemanticObject(object);
    }
  });

  it('draws no river course through water mapped as an area', () => {
    const tile = semanticTile();
    const [pool] = tile.water;
    if (!pool) throw new Error('Expected a pond fixture');
    // A lake across the middle of the course, with an island in it that the course crosses.
    const box = (from: number, to: number): [number, number][] => [
      [from, 0.3],
      [to, 0.3],
      [to, 0.7],
      [from, 0.7],
    ];
    const course: [number, number][] = [
      [0, 0.5],
      [1, 0.5],
    ];
    const lake = { ...pool, polygons: [{ outer: box(0.25, 0.75), holes: [box(0.45, 0.55)] }] };
    const river = { class: 'river', width: 2, lines: [course] };
    const drawn = (water: typeof tile.water, options = {}): number[] => {
      const ctx = context();
      ctx.tileSize = 1000;
      ctx.surfaceResolution = 101;
      const object = createTerrainSemanticObject({ ...tile, water }, ctx, {
        renderLandcover: false,
        renderTransportation: false,
        renderBuildings: false,
        ...options,
      });
      const ribbon = object.getObjectByName('semantic:waterways') as THREE.Mesh | undefined;
      const index = ribbon?.geometry.getIndex();
      const at = ribbon?.geometry.getAttribute('position');
      const middles: number[] = [];
      for (let i = 0; index && at && i < index.count; i += 3)
        middles.push(
          (at.getX(index.getX(i)) + at.getX(index.getX(i + 1)) + at.getX(index.getX(i + 2))) / 3000,
        );
      disposeTerrainSemanticObject(object);
      return middles.sort((a, b) => a - b);
    };
    const alone = drawn([river]);
    const past = drawn([lake, river]);
    expect(alone.length).toBeGreaterThan(30);
    expect(alone.some((u) => u > 0.3 && u < 0.4)).toBe(true);
    // Only the banks and the island keep theirs, each a stretch past the shore at most.
    for (const u of past)
      expect(u < 0.28 || u > 0.72 || (u > 0.42 && u < 0.58), String(u)).toBe(true);
    expect(past.some((u) => u > 0.46 && u < 0.54)).toBe(true);
    // A lake a host hides draws no water of its own.
    expect(
      drawn([{ ...lake, id: 5 }, river], {
        waterFeatureStyle: ({ id }: { id?: number }) =>
          id === 5 ? { hidePolygons: true } : undefined,
      }),
    ).toEqual(alone);
  });

  it('keeps underground footprints out of the surface building mesh', () => {
    const tile = semanticTile();
    const surface = tile.buildings[0];
    if (!surface) throw new Error('Expected a surface building fixture');
    tile.buildings = [surface, { ...surface, layer: -1, height: 120 }];
    const object = createTerrainSemanticObject(tile, context());
    const buildings = object.getObjectByName('semantic:buildings') as THREE.Mesh;
    buildings.geometry.computeBoundingBox();
    expect(buildings.geometry.boundingBox?.max.y).toBeCloseTo(22);
    disposeTerrainSemanticObject(object);
  });

  it('builds instanced trees and combined water, road, and building meshes', () => {
    const object = createTerrainSemanticObject(semanticTile(), context(), {
      treesPerSquareKilometer: 10_000,
      maxTreesPerTile: 8,
    });
    const instances: THREE.InstancedMesh[] = [];
    object.traverse((child) => {
      if ((child as THREE.InstancedMesh).isInstancedMesh) {
        instances.push(child as THREE.InstancedMesh);
      }
    });
    // Trees only: the primary road runs through forest past a single building, a country road
    // with no sidewalk, so none of the poles and lamps that stand behind one.
    const fixtures = instances.filter((instance) => instance.name === 'surface:street-fixtures');
    expect(fixtures).toHaveLength(0);
    const lamps = instances.filter((instance) => instance.name === 'surface:night-lamps');
    expect(lamps).toHaveLength(0);
    const trees = instances.filter((instance) => !instance.name.startsWith('surface:'));
    expect(trees).toHaveLength(2);
    expect(trees.map((instance) => instance.count)).toEqual([8, 8]);
    expect(object.getObjectByName('semantic:landcover')).toBeInstanceOf(THREE.Mesh);
    expect(object.getObjectByName('semantic:water')).toBeInstanceOf(THREE.Mesh);
    expect(object.getObjectByName('semantic:waterways')).toBeInstanceOf(THREE.Mesh);
    // Ribbon normals come from the ribbon's frame: unit length, facing up.
    const ribbon = (object.getObjectByName('semantic:waterways') as THREE.Mesh).geometry;
    const normal = ribbon.getAttribute('normal');
    expect(normal.count).toBe(ribbon.getAttribute('position').count);
    for (let i = 0; i < normal.count; i++) {
      expect(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i))).toBeCloseTo(1, 5);
      expect(normal.getY(i)).toBeGreaterThan(0.5);
    }
    expect(object.getObjectByName('semantic:transportation')).toBeInstanceOf(THREE.Mesh);
    const roads = object.getObjectByName('semantic:transportation') as THREE.Mesh;
    expect(roads.geometry.getAttribute('position').count).toBeGreaterThan(6);
    const buildings = object.getObjectByName('semantic:buildings') as THREE.Mesh;
    expect(buildings).toBeInstanceOf(THREE.Mesh);
    buildings.geometry.computeBoundingBox();
    expect(buildings.geometry.boundingBox?.min.y).toBeCloseTo(10);
    expect(buildings.geometry.boundingBox?.max.y).toBeCloseTo(22);
  });

  it('builds buildings as prisms: up-facing roofs, outward walls, a floor only when raised', () => {
    const ring = (x: number, z: number, w: number): [number, number][] => [
      [x, z],
      [x + w, z],
      [x + w, z + w],
      [x, z + w],
    ];
    const tile = semanticTile();
    tile.buildings = [
      // A courtyard block (hole wound like the outer ring) and a raised part.
      { height: 12, polygons: [{ outer: ring(0.2, 0.2, 0.2), holes: [ring(0.25, 0.25, 0.1)] }] },
      { height: 10, minHeight: 6, polygons: [{ outer: ring(0.6, 0.6, 0.1).reverse() }] },
    ];
    const ctx = context();
    const object = createTerrainSemanticObject(tile, ctx, { buildingColors: undefined });
    const geometry = (object.getObjectByName('semantic:buildings') as THREE.Mesh).geometry;
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const size = ctx.tileSize;
    let roof = 0,
      floor = 0;
    const a = new THREE.Vector3(),
      b = new THREE.Vector3(),
      c = new THREE.Vector3(),
      n = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 3) {
      a.fromBufferAttribute(position, i);
      b.fromBufferAttribute(position, i + 1);
      c.fromBufferAttribute(position, i + 2);
      const face = b.clone().sub(a).cross(c.clone().sub(a));
      n.fromBufferAttribute(normal, i);
      // Each triangle faces the way its normal says.
      expect(face.dot(n)).toBeGreaterThan(0);
      if (n.y > 0.5) roof += face.length() / 2;
      if (n.y < -0.5) floor += face.length() / 2;
      if (Math.abs(n.y) < 0.5) {
        // Walls point away from the solid: from the block's centre, or into its courtyard.
        const mid = a.clone().add(b).add(c).divideScalar(3);
        const centre = new THREE.Vector3(mid.x < size / 2 ? 0.3 * size : 0.65 * size, 0, 0);
        centre.z = centre.x;
        const away = new THREE.Vector3(mid.x - centre.x, 0, mid.z - centre.z);
        // Courtyard walls stand on its edge, 0.25 to 0.35 of the tile on both axes.
        const within = (v: number) => v > 0.25 * size - 1e-3 && v < 0.35 * size + 1e-3;
        const inner = within(mid.x) && within(mid.z);
        expect(Math.sign(away.dot(n))).toBe(inner ? -1 : 1);
      }
    }
    const tileArea = size * size;
    expect(roof).toBeCloseTo((0.04 - 0.01 + 0.01) * tileArea, 3);
    // Only the raised part shows its underside.
    expect(floor).toBeCloseTo(0.01 * tileArea, 3);
  });

  it("tells a host where each footprint's walls are, with meters along and up them", async () => {
    const ring = (x: number, z: number, w: number): [number, number][] => [
      [x, z],
      [x + w, z],
      [x + w, z + w],
      [x, z + w],
    ];
    const tile = semanticTile();
    tile.buildings = [
      // A courtyard block: its walls are both rings'.
      {
        id: 'block',
        height: 12,
        polygons: [{ outer: ring(0.2, 0.2, 0.2), holes: [ring(0.25, 0.25, 0.1)] }],
      },
      // Two footprints of one feature, one of them raised.
      {
        id: 'pair',
        height: 10,
        minHeight: 6,
        polygons: [{ outer: ring(0.6, 0.6, 0.1) }, { outer: ring(0.75, 0.6, 0.1) }],
      },
    ];
    const ctx = context();
    const reports: {
      mesh: THREE.Mesh;
      walls: { id: unknown; polygon: number; start: number; count: number }[];
    }[] = [];
    const options = {
      buildingColors: undefined,
      onBuildingWalls: (mesh: THREE.Mesh, walls: readonly TerrainBuildingWalls[]) =>
        reports.push({
          mesh,
          walls: walls.map((w) => ({
            id: w.feature.id,
            polygon: w.polygonIndex,
            start: w.start,
            count: w.count,
          })),
        }),
    };
    const object = createTerrainSemanticObject(tile, ctx, options);
    const mesh = object.getObjectByName('semantic:buildings') as THREE.Mesh;
    // Once, with the mesh, before it is handed back.
    expect(reports).toHaveLength(1);
    expect(reports[0]?.mesh).toBe(mesh);
    const walls = reports[0]?.walls ?? [];
    expect(walls.map((w) => [w.id, w.polygon])).toEqual([
      ['block', 0],
      ['pair', 0],
      ['pair', 1],
    ]);
    const geometry = mesh.geometry;
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const size = ctx.tileSize;
    // Six vertices a wall: eight walls round the block and its courtyard, four round each part.
    expect(walls.map((w) => w.count)).toEqual([48, 24, 24]);
    const inWalls = new Set<number>();
    for (const w of walls) for (let v = w.start; v < w.start + w.count; v++) inWalls.add(v);
    // Every wall vertex is in a reported run, and nothing else is.
    for (let v = 0; v < position.count; v++)
      expect(inWalls.has(v)).toBe(Math.abs(normal.getY(v)) < 0.5);
    // U runs on round each ring, meters along it; V is meters up from the footprint's floor.
    const block = walls[0] as (typeof walls)[number];
    let longest = 0;
    let highest = 0;
    for (let v = block.start; v < block.start + block.count; v++) {
      longest = Math.max(longest, uv.getX(v));
      highest = Math.max(highest, uv.getY(v));
    }
    expect(longest).toBeCloseTo(4 * 0.2 * size, 4);
    expect(highest).toBeCloseTo(12, 4);
    const raised = walls[1] as (typeof walls)[number];
    let low = Number.POSITIVE_INFINITY;
    for (let v = raised.start; v < raised.start + raised.count; v++)
      low = Math.min(low, uv.getY(v));
    expect(low).toBeCloseTo(0, 6);
    // A slice at a time, the same runs.
    const sliced: typeof reports = [];
    await createTerrainSemanticObjectSliced(
      tile,
      ctx,
      {
        ...options,
        onBuildingWalls: (m: THREE.Mesh, w: readonly TerrainBuildingWalls[]) =>
          sliced.push({
            mesh: m,
            walls: w.map((x) => ({
              id: x.feature.id,
              polygon: x.polygonIndex,
              start: x.start,
              count: x.count,
            })),
          }),
      },
      async (slice) => slice(),
      0,
    );
    expect(sliced.map((r) => r.walls)).toEqual([walls]);
  });

  it('stands a raised part from its base to its mapped top, not its height past the base', () => {
    const square = (x: number, w: number): [number, number][] => [
      [x, 0.4],
      [x + w, 0.4],
      [x + w, 0.4 + w],
      [x, 0.4 + w],
    ];
    const tile = semanticTile();
    tile.buildings = [
      // One World Trade Center as Protomaps maps it: the shaft, then its crown, 417 to 420 m.
      { height: 417, polygons: [{ outer: square(0.1, 0.1) }] },
      {
        class: 'building_part',
        height: 420,
        minHeight: 417,
        polygons: [{ outer: square(0.4, 0.05) }],
      },
      // A height not above its base measures nothing: the default height stands on the base.
      { height: 4, minHeight: 6, polygons: [{ outer: square(0.7, 0.05) }] },
    ];
    const object = createTerrainSemanticObject(tile, context(), {
      buildingColors: undefined,
      defaultBuildingHeight: 9,
    });
    const geometry = (object.getObjectByName('semantic:buildings') as THREE.Mesh).geometry;
    const position = geometry.getAttribute('position');
    const size = context().tileSize;
    const span = (x0: number, x1: number): [number, number] => {
      let low = Number.POSITIVE_INFINITY;
      let high = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) / size;
        if (x < x0 - 1e-6 || x > x1 + 1e-6) continue;
        low = Math.min(low, position.getY(i));
        high = Math.max(high, position.getY(i));
      }
      return [low, high];
    };
    const [ground, shaft] = span(0.1, 0.2);
    expect(shaft - ground).toBeCloseTo(417);
    const [crownBase, crownTop] = span(0.4, 0.45);
    expect(crownBase - ground).toBeCloseTo(417);
    expect(crownTop - ground).toBeCloseTo(420);
    const [slipBase, slipTop] = span(0.7, 0.75);
    expect(slipBase - ground).toBeCloseTo(6);
    expect(slipTop - ground).toBeCloseTo(15);
  });

  it("paints a building in the host's own colors, and the palette's where the host has none", () => {
    const ring = (x: number): [number, number][] => [
      [x, 0.2],
      [x + 0.1, 0.2],
      [x + 0.1, 0.3],
      [x, 0.3],
    ];
    const tile = semanticTile();
    tile.buildings = [
      { id: 'known', height: 30, polygons: [{ outer: ring(0.2) }] },
      { id: 'unknown', height: 30, polygons: [{ outer: ring(0.6) }] },
    ];
    const asked: [string | number | undefined, number][] = [];
    const object = createTerrainSemanticObject(tile, context(), {
      buildingColors: {
        roofs: [['#ffffff', 1]],
        walls: [['#ffffff', 1]],
        pick: (feature, polygonIndex) => {
          asked.push([feature.id, polygonIndex]);
          return feature.id === 'known'
            ? { roof: [0.2, 0.2, 0.2], wall: [0.3, 0.4, 0.5] }
            : undefined;
        },
      },
    });
    expect(asked).toEqual([
      ['known', 0],
      ['unknown', 0],
    ]);
    const geometry = (object.getObjectByName('semantic:buildings') as THREE.Mesh).geometry;
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const color = geometry.getAttribute('color');
    const wall = new THREE.Color().setRGB(0.3, 0.4, 0.5, THREE.SRGBColorSpace);
    const roof = new THREE.Color().setRGB(0.2, 0.2, 0.2, THREE.SRGBColorSpace);
    const seen = { known: 0, unknown: 0 };
    for (let i = 0; i < position.count; i++) {
      const known = position.getX(i) < 0.5 * context().tileSize;
      const expected = known ? (normal.getY(i) > 0.5 ? roof : wall) : new THREE.Color(1, 1, 1);
      expect(color.getX(i)).toBeCloseTo(expected.r, 5);
      expect(color.getY(i)).toBeCloseTo(expected.g, 5);
      expect(color.getZ(i)).toBeCloseTo(expected.b, 5);
      seen[known ? 'known' : 'unknown']++;
    }
    expect(seen.known).toBeGreaterThan(0);
    expect(seen.unknown).toBeGreaterThan(0);
  });

  it('builds the same buildings a slice at a time, and stops once cancelled', async () => {
    const tile = semanticTile();
    tile.buildings = Array.from({ length: 40 }, (_, i) => {
      const x = 0.05 + (i % 8) * 0.11,
        z = 0.05 + Math.floor(i / 8) * 0.18;
      return {
        id: i,
        height: 5 + i,
        polygons: [
          {
            outer: [
              [x, z],
              [x + 0.05, z],
              [x + 0.05, z + 0.05],
              [x, z + 0.05],
            ] as [number, number][],
          },
        ],
      };
    });
    tile.water.push({
      class: 'lake',
      polygons: [
        {
          outer: [
            [0.6, 0.85],
            [0.95, 0.85],
            [0.95, 0.98],
            [0.6, 0.98],
          ],
        },
      ],
    });
    const options = {
      renderLandcover: false,
      renderTransportation: false,
      buildingColors: {
        roofs: [['#884422', 1]] as [string, number][],
        walls: [['#ccbbaa', 1]] as [string, number][],
      },
    };
    const whole = createTerrainSemanticObject(tile, context(), options);
    let slices = 0;
    // A zero-length slice yields after every footprint.
    const sliced = await createTerrainSemanticObjectSliced(
      tile,
      context(),
      options,
      async (slice) => {
        slices++;
        return slice();
      },
      0,
    );
    expect(slices).toBeGreaterThan(10);
    expect(sliced?.name).toBe(whole.name);
    const meshes = (group: THREE.Object3D | undefined) => {
      const found: THREE.Mesh[] = [];
      group?.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) found.push(child as THREE.Mesh);
      });
      return found;
    };
    expect(meshes(sliced).map((mesh) => mesh.name)).toEqual(
      expect.arrayContaining(['semantic:water', 'semantic:buildings']),
    );
    expect(meshes(sliced).map((mesh) => mesh.name)).toEqual(meshes(whole).map((mesh) => mesh.name));
    for (const [i, mesh] of meshes(whole).entries()) {
      const twin = meshes(sliced)[i] as THREE.Mesh;
      for (const name of Object.keys(mesh.geometry.attributes))
        expect(twin.geometry.getAttribute(name).array).toEqual(
          mesh.geometry.getAttribute(name).array,
        );
      expect(twin.material).toBe(mesh.material);
    }

    const controller = new AbortController();
    const cancelled = await createTerrainSemanticObjectSliced(
      tile,
      { ...context(), signal: controller.signal },
      options,
      async (slice) => {
        controller.abort();
        return slice();
      },
      0,
    );
    expect(cancelled).toBeUndefined();
  });

  it('keeps polygonal water level away from its shore, and meets lower ground at it', () => {
    // A lake on level ground stands its offset (0.65 m) above the ground and the land cover's
    // lift (0.18 m) above that: its edge once hung 0.47 m over a cut in the ground. Water must
    // not follow the terrain beneath it (triangulation and overlap shading show), so it is level
    // everywhere but a short taper down to its shore.
    const ctx = { ...context(), tileSize: 1000 };
    ctx.heightfield = new Heightfield(new Float32Array(17 * 17).fill(0.5), 17, 17, {
      origin: [200, 400],
      worldSize: [1000, 1000],
      height: { min: 0, max: 20 },
    });
    const lake = [
      [0.2, 0.2],
      [0.8, 0.2],
      [0.8, 0.8],
      [0.2, 0.8],
    ] as [number, number][];
    const object = createTerrainSemanticObject(
      { ...semanticTile(), water: [{ polygons: [{ outer: lake }] }] },
      ctx,
      { renderLandcover: false, renderTransportation: false, renderBuildings: false },
    );
    const water = object.getObjectByName('semantic:water') as THREE.Mesh;
    const positions = water.geometry.getAttribute('position');
    for (let index = 0; index < positions.count; index++) {
      const x = positions.getX(index),
        z = positions.getZ(index),
        y = positions.getY(index);
      const fromShore = Math.min(x - 200, 800 - x, z - 200, 800 - z);
      if (fromShore > 36) expect(y).toBeCloseTo(10.65, 5);
      else if (fromShore < 1e-6) expect(y).toBeCloseTo(10.18, 4);
      else {
        expect(y).toBeGreaterThan(10.18);
        expect(y).toBeLessThanOrEqual(10.65 + 1e-5);
      }
    }
    expect(water.userData.terrainWaterSurface).toBe(true);
  });

  it('creates opaque animated water materials that tolerate overlapping LOD coverage', () => {
    const material = createTerrainWaterMaterial({ opacity: 1, waveStrength: 0.05 });
    expect(material.transparent).toBe(false);
    expect(material.depthWrite).toBe(true);
    expect(material.userData.terrainWaterMaterial).toBe(true);
    expect(material.customProgramCacheKey()).toBe('terrain-water@12:[]');
    expect(() => setTerrainWaterTime(material, 2.5, [100, 200])).not.toThrow();
  });
  it('closes banks against a separate raised landcover layer when this tile renders only water', () => {
    const ctx = context();
    ctx.heightfield = new Heightfield(new Float32Array([0.1, 0.8, 0.35, 0.95]), 2, 2, {
      origin: ctx.origin,
      worldSize: [ctx.tileSize, ctx.tileSize],
      height: { min: 0, max: 20 },
    });
    const object = createTerrainSemanticObject(semanticTile(), ctx, {
      renderLandcover: false,
      renderBuildings: false,
      renderTransportation: false,
    });
    const water = object.getObjectByName('semantic:water') as THREE.Mesh;
    const bank = object.getObjectByName('semantic:water-banks') as THREE.Mesh;
    expect(bank).toBeInstanceOf(THREE.Mesh);
    const waterY = water.geometry.getAttribute('position').getY(0);
    const points = bank.geometry.getAttribute('position');
    const sample = renderedGroundSampler(ctx.heightfield, ctx.origin, ctx.tileSize);
    for (let i = 0; i < points.count; i++) {
      const y = points.getY(i);
      if (y > waterY + 1e-5)
        expect(y).toBeCloseTo(
          sample(ctx.origin[0] + points.getX(i), ctx.origin[1] + points.getZ(i)) + 0.18,
          4,
        );
    }
    disposeTerrainSemanticObject(object);
  });

  it('opens shoreline walls for a resident landing without changing water or source heights', () => {
    const ctx = context();
    ctx.heightfield = new Heightfield(new Float32Array([0.1, 0.8, 0.35, 0.95]), 2, 2, {
      origin: ctx.origin,
      worldSize: [ctx.tileSize, ctx.tileSize],
      height: { min: 0, max: 20 },
    });
    const samples = ctx.heightfield.copySamples();
    const object = createTerrainSemanticObject(semanticTile(), ctx, {
      renderLandcover: false,
      renderBuildings: false,
      renderTransportation: false,
    });
    const water = object.getObjectByName('semantic:water') as THREE.Mesh;
    const bank = object.getObjectByName('semantic:water-banks') as THREE.Mesh;
    const sourceBank = bank.geometry,
      sourceWater = water.geometry;
    sourceBank.computeBoundingBox();
    const bounds = sourceBank.boundingBox as THREE.Box3;
    const middle = (bounds.min.x + bounds.max.x) / 2;
    const landing = new THREE.Object3D();
    setTerrainGroundCutout(landing, [
      [bounds.min.x - 1, bounds.min.z - 1],
      [middle, bounds.min.z - 1],
      [middle, bounds.max.z + 1],
      [bounds.min.x - 1, bounds.max.z + 1],
    ]);
    object.add(landing);
    object.updateMatrixWorld(true);
    const cuts = new TerrainGroundCutoutController();
    expect(cuts.update(object)).toBe(true);
    expect(bank.geometry).not.toBe(sourceBank);
    expect(water.geometry).toBe(sourceWater);
    const positions = bank.geometry.getAttribute('position');
    const indices = bank.geometry.index as THREE.BufferAttribute;
    expect(indices.count).toBeGreaterThan(0);
    for (let i = 0; i < indices.count; i++)
      expect(positions.getX(indices.getX(i))).toBeGreaterThanOrEqual(middle - 1e-5);
    expect(ctx.heightfield.copySamples()).toEqual(samples);
    const disposed = vi.spyOn(bank.geometry, 'dispose');
    landing.visible = false;
    expect(cuts.update(object)).toBe(true);
    expect(bank.geometry).toBe(sourceBank);
    expect(water.geometry).toBe(sourceWater);
    expect(disposed).toHaveBeenCalledOnce();
    cuts.dispose();
    disposeTerrainSemanticObject(object);
  });

  it('disposes generated tile geometry but preserves shared instanced assets', () => {
    const object = createTerrainSemanticObject(semanticTile(), context(), {
      treesPerSquareKilometer: 10_000,
      maxTreesPerTile: 2,
    });
    const generated: THREE.BufferGeometry[] = [];
    const shared: THREE.BufferGeometry[] = [];
    object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mesh.userData.terrainOwnedGeometry === true) generated.push(mesh.geometry);
      // A batch's own geometry holds its instances and goes with the tile; its model is shared.
      else shared.push(isInstanceBatch(mesh) ? mesh.sourceGeometry : mesh.geometry);
    });
    const generatedSpies = generated.map((geometry) => vi.spyOn(geometry, 'dispose'));
    const sharedSpies = shared.map((geometry) => vi.spyOn(geometry, 'dispose'));
    disposeTerrainSemanticObject(object);
    expect(generatedSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
    expect(sharedSpies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
  });

  it('estimates lake level from its interior instead of raising water onto shoreline banks', () => {
    const ctx = context();
    const samples = new Float32Array(81).fill(0.25);
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++)
        if (x === 0 || x === 8 || y === 0 || y === 8) samples[y * 9 + x] = 0.9;
    ctx.heightfield = new Heightfield(samples, 9, 9, {
      origin: ctx.origin,
      worldSize: [ctx.tileSize, ctx.tileSize],
      height: { min: 0, max: 20 },
    });
    const tile = semanticTile();
    tile.water = [
      {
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
      },
    ];
    const object = createTerrainSemanticObject(tile, ctx, {
      renderLandcover: false,
      renderTransportation: false,
      renderBuildings: false,
    });
    const water = object.getObjectByName('semantic:water') as THREE.Mesh;
    const p = water.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBeCloseTo(5.65);
    disposeTerrainSemanticObject(object);
  });

  it('draws the sea as one flat level in every tile, above noisy coastal bathymetry', () => {
    const levels = [
      { floor: 0.02, waterClass: 'ocean' },
      { floor: 0.4, waterClass: 'ocean' },
      { floor: 0.8, waterClass: 'ocean' },
      { floor: 0.7, waterClass: 'sea' },
      { floor: 0.7, waterClass: 'lake' },
    ].map(({ floor, waterClass }) => {
      const ctx = context();
      // Heights normalized over -20..20 m, including false seabed elevations of +8 and +12 m.
      const samples = new Float32Array(81).fill(floor);
      samples[40] = (1.2 + 20) / 40;
      ctx.heightfield = new Heightfield(samples, 9, 9, {
        origin: ctx.origin,
        worldSize: [ctx.tileSize, ctx.tileSize],
        height: { min: -20, max: 20 },
      });
      const tile = semanticTile();
      tile.water = [
        {
          class: waterClass,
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
        },
      ];
      const object = createTerrainSemanticObject(tile, ctx, {
        renderLandcover: false,
        renderTransportation: false,
        renderBuildings: false,
        seaLevel: 0,
      });
      const water = object.getObjectByName('semantic:water') as THREE.Mesh;
      const y = water.geometry.getAttribute('position').getY(0);
      disposeTerrainSemanticObject(object);
      return y;
    });
    // 1.5 m over sea level plus the 0.65 m water offset, whatever the depth, covering the +1.2 m.
    for (const level of levels.slice(0, 4)) expect(level).toBeCloseTo(2.15, 6);
    expect(levels[4]).toBeCloseTo(8.65, 6);
  });

  it('connects source and renderer lifecycles through a generic adaptive layer', async () => {
    const ctx = context();
    const source = { load: vi.fn(async () => semanticTile()) };
    const renderer = createDefaultTerrainSemanticRenderer({
      renderLandcover: false,
      renderWater: false,
      renderTransportation: false,
      renderBuildings: false,
    });
    const layer = createTerrainSemanticPyramidLayer({
      id: 'semantic-test',
      category: 'human-feature',
      minLevel: 2,
      source,
      renderer,
    });
    const object = await layer.createTile(ctx);
    expect(source.load).toHaveBeenCalledWith(ctx.address, ctx.signal);
    expect(object?.name).toBe('terrain-semantics:3/2/4');
    layer.disposeTile?.(object as THREE.Object3D);
  });
});

describe('degenerate building rings', () => {
  const degenerateHoleTile = (): TerrainSemanticTile => ({
    format: 'molen/terrain-semantics@1',
    landcover: [],
    water: [],
    transportation: [],
    buildings: [
      {
        height: 12,
        polygons: [
          {
            outer: [
              [0.2, 0.2],
              [0.8, 0.2],
              [0.8, 0.8],
              [0.2, 0.8],
            ],
            holes: [
              [
                [0.5, 0.5],
                [0.5, 0.5],
                [0.5, 0.5],
              ],
            ],
          },
        ],
      },
    ],
  });

  it('reports the offending ring instead of faulting inside the triangulator', () => {
    expect(() => createTerrainSemanticObject(degenerateHoleTile(), context())).toThrow(
      /\/buildings\/0\/polygons\/0\/holes\/0 must enclose an area/,
    );
  });

  it('still extrudes the footprint when a decoder skips contract validation', async () => {
    vi.resetModules();
    vi.doMock('../src/semantic-types', async (importOriginal) => ({
      ...(await importOriginal<typeof import('../src/semantic-types')>()),
      assertTerrainSemanticTile: (): void => {},
    }));
    try {
      const unvalidated = await import('../src/semantic-client');
      const object = unvalidated.createTerrainSemanticObject(degenerateHoleTile(), context());
      const buildings = object.getObjectByName('semantic:buildings') as THREE.Mesh | undefined;
      expect(buildings?.geometry.getAttribute('position').count).toBeGreaterThan(0);
    } finally {
      vi.doUnmock('../src/semantic-types');
      vi.resetModules();
    }
  });
});

describe('land cover colors for a host', () => {
  it('names the color the ground paints an appearance with', () => {
    // The built-in palette: a class's own color, and the generic ground green for one it lacks.
    expect(terrainLandcoverColor('grass').getHexString()).toBe('79915e');
    expect(terrainLandcoverColor('aerodrome').getHexString()).toBe('78836b');
    // A host's palette replaces it, matched as the land cover matches: by name, then by the
    // first palette class the name contains.
    const palette = { grass: '#7b8b63', forest: '#406047' };
    expect(terrainLandcoverColor('grass', palette).getHexString()).toBe('7b8b63');
    expect(terrainLandcoverColor('mixed_forest', palette).getHexString()).toBe('406047');
    expect(terrainLandcoverColor('aerodrome', palette).getHexString()).toBe('78836b');
    // Railway land is ballast under any palette that does not name it.
    expect(terrainLandcoverColor('railway', palette).getHexString()).not.toBe('78836b');
  });
});

import {
  FrameAdmissionQueue,
  markRenderBoundsChanged,
  RENDER_BOUNDS,
  RENDER_BOUNDS_STALE,
} from '@bendyline/molen-client';
import {
  geometryBufferBytes,
  isReleasedArray,
  markRecoverable,
  recoverGeometry,
  SMALL_CASTER,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  cutTerrainGroundRequest,
  markTerrainGroundSurface,
  setTerrainGroundCutout,
  TerrainGroundCutoutController,
  type TerrainGroundCutRequest,
  type TerrainGroundCutResult,
  terrainGroundSourceGeometry,
} from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import { buildChunkGeometry } from '../src/mesh';
import {
  createTerrainPyramidStream,
  selectTerrainPyramidTiles,
  surfaceDescriptor,
  TERRAIN_COVERS_GROUND,
  type TerrainPyramidHeightSource,
  type TerrainPyramidLayerHost,
  type TerrainPyramidTileLayer,
  terrainPyramidBudgetForQuality,
  terrainPyramidStreamRoot,
} from '../src/pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidTileKey,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from '../src/pyramid-types';
import { castStructureShadow } from '../src/surface-client';
import { taggedTerrainObjects, tagTerrainObject, terrainRootOffset } from '../src/tagged-objects';
import { FakeBuffers } from './helpers/fake-buffers';

function descriptor(overrides: Partial<TerrainPyramidDescriptor> = {}): TerrainPyramidDescriptor {
  return {
    name: 'pyramid-test',
    origin: [0, 0],
    rootSize: 16,
    minLevel: 0,
    maxLevel: 2,
    tileResolution: 3,
    height: { min: 0, max: 100 },
    layers: [{ name: 'ground', color: '#668855', tiling: 1 }],
    skirts: true,
    ...overrides,
  };
}

function flatTile(
  d: TerrainPyramidDescriptor,
  address: TerrainPyramidTileAddress,
  normalizedHeight = address.level / 4,
): Heightfield {
  const origin = terrainPyramidTileOrigin(d, address);
  const size = terrainPyramidTileSize(d, address.level);
  return new Heightfield(new Float32Array(9).fill(normalizedHeight), 3, 3, {
    origin,
    worldSize: [size, size],
    height: d.height,
  });
}

/** Whether a named object is on screen: a hidden tile leaves the scene graph altogether. */
function drawn(stream: { object: THREE.Object3D }, name: string): boolean {
  return stream.object.getObjectByName(name)?.visible === true;
}

const VIEW = {
  position: [2, 10, 2] as [number, number, number],
  verticalFov: Math.PI / 2,
  viewportHeight: 1_000,
};

/**
 * One frame as a host draws it. A ground cut pass that runs out of its time budget goes on in the
 * next frame, so a test waiting on cuts draws frames while it waits: without them, a CI runner slow
 * enough to spend the budget on the first cut ran out vi.waitFor with 0 or 1 of 4 cuts sent.
 */
function drawFrame(stream: ReturnType<typeof createTerrainPyramidStream>): void {
  stream.update(VIEW);
  stream.updateTransitions();
}

describe('screen-space terrain pyramid', () => {
  it('keeps fine work spatially prioritized behind a much coarser displayed ancestor', async () => {
    const d = descriptor();
    const priorities = new Map<string, () => number>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (a) => flatTile(d, a) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 32,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address, priority }) {
              if (address.level === 0) return new THREE.Group();
              if (priority) priorities.set(terrainPyramidTileKey(address), priority);
              return new Promise<THREE.Object3D>(() => {});
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => priorities.has('2/3/3')).toBe(true);
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(priorities.get('2/0/0')?.()).toBe(0);
      expect(priorities.get('2/3/3')?.()).toBeGreaterThan(10);
      const approach = { ...VIEW, position: [14, 10, 14] as [number, number, number] };
      // A future tile keeps its preparation lead through downstream worker/admission queues,
      // even while nearer off-route tiles fill a wide view. A changed route drops that boost.
      stream.update(VIEW, [approach]);
      expect(priorities.get('2/3/3')?.()).toBeLessThan(priorities.get('2/1/0')?.() ?? 0);
      stream.update(VIEW);
      expect(priorities.get('2/3/3')?.()).toBeGreaterThan(priorities.get('2/1/0')?.() ?? Infinity);
      stream.update({ ...VIEW, position: [14, 10, 14] });
      expect(priorities.get('2/3/3')?.()).toBe(0);
      expect(priorities.get('2/0/0')?.()).toBeGreaterThan(10);
    } finally {
      stream.dispose();
    }
  });

  it('tells a tile layer how near the view is to refining its tile', async () => {
    const d = descriptor();
    const refinements = new Map<string, () => number>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (a) => flatTile(d, a) },
      {
        initialView: VIEW,
        // From (2, 10, 2) the level-1 tile across the diagonal projects 235 px of error, the
        // other two 333: it stays coarse while they refine.
        maxScreenSpaceError: 300,
        viewDistance: 100,
        maxSelectedTiles: 64,
        maxResidentTiles: 128,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 32,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address, refinement }) {
              if (refinement) refinements.set(terrainPyramidTileKey(address), refinement);
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      await expect
        .poll(() => stream.displayedTiles().every((t) => refinements.has(terrainPyramidTileKey(t))))
        .toBe(true);
      const shown = stream.displayedTiles();
      expect(shown).toContainEqual({ level: 1, x: 1, z: 1 });
      expect(shown.some((tile) => tile.level === 2)).toBe(true);
      const of = (key: string): number => refinements.get(key)?.() ?? Number.NaN;
      // The finest level never refines; a coarser tile shown is short of it, by distance alone.
      for (const tile of shown)
        if (tile.level === d.maxLevel) expect(of(terrainPyramidTileKey(tile))).toBe(0);
      expect(of('1/1/1')).toBeCloseTo(235.7 / 300, 2);
      // Read again as the view moves: over the tile it is far past refining.
      stream.update({ ...VIEW, position: [12, 10, 12] });
      expect(of('1/1/1')).toBeGreaterThan(1);
      // With no room in the tile budget the stream refines nothing, and every tile is short of
      // the worst error it had to leave: what refining now needs.
      stream.setBudget({ maxSelectedTiles: 4 });
      stream.update(VIEW);
      const needed = stream.stats().effectiveScreenSpaceError;
      expect(needed).toBeGreaterThan(300);
      expect(of('1/1/1')).toBeCloseTo(235.7 / needed, 2);
      for (const key of ['1/0/0', '1/0/1', '1/1/0', '1/1/1'])
        expect(of(key)).toBeLessThanOrEqual(1);
    } finally {
      stream.dispose();
    }
  });

  it('keeps independent detail workers moving while water requests are stalled', async () => {
    const d = descriptor({ minLevel: 2, maxLevel: 2 });
    const water = vi.fn(() => new Promise<THREE.Object3D>(() => {}));
    const land = vi.fn(() => new THREE.Group());
    const buildings = vi.fn(() => new THREE.Group());
    let releaseHeights!: () => void;
    const laterHeights = new Promise<void>((resolve) => {
      releaseHeights = resolve;
    });
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          if (address.x >= 2) await laterHeights;
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        viewDistance: 100,
        maxScreenSpaceError: 1,
        maxSelectedTiles: 16,
        maxResidentTiles: 32,
        maxConcurrentLoads: 16,
        maxConcurrentLayerLoads: 6,
        layers: [
          { id: 'water', category: 'hydrology', createTile: water },
          { id: 'land', category: 'classification', createTile: land },
          { id: 'buildings', category: 'human-feature', createTile: buildings },
        ],
      },
    );
    try {
      await expect.poll(() => buildings.mock.calls.length).toBe(8);
      // The first group has exhausted its useful work. Water must not borrow the slots the
      // next heights' landcover/buildings will need when those heights become resident.
      releaseHeights();
      await expect.poll(() => buildings.mock.calls.length).toBe(16);
      expect(land).toHaveBeenCalledTimes(16);
      expect(water.mock.calls.length).toBeGreaterThan(0);
      expect(stream.loading().layers).toBeLessThanOrEqual(6);
      expect(stream.isAreaReady(2, 2, 1)).toBe(false);
    } finally {
      releaseHeights();
      stream.dispose();
    }
  });

  it.each([
    false,
    true,
  ])('shares graded heights with terrain, physics and layers (worker=%s)', async (worker) => {
    const d = descriptor({ maxLevel: 0 });
    const address = { level: 0, x: 0, z: 0 };
    const original = flatTile(d, address);
    const graded = new Heightfield(new Float32Array(9).fill(0.1), 3, 3, {
      origin: d.origin,
      worldSize: [16, 16],
      height: d.height,
    });
    const source: TerrainPyramidHeightSource = {
      load: async () => original,
      ...(worker
        ? {
            loadPrepared: async () => ({
              heightfield: original,
              geometry: buildChunkGeometry(original, surfaceDescriptor(d, address), 0, 0, {
                localCoordinates: true,
              }),
            }),
            // The worker meshes the graded field too, off the main thread.
            meshPrepared: vi.fn(async (field: Heightfield) =>
              buildChunkGeometry(field, surfaceDescriptor(d, address), 0, 0, {
                localCoordinates: true,
              }),
            ),
          }
        : {}),
    };
    const createTile = vi.fn(() => new THREE.Group());
    const transformHeightfield = vi.fn(async (context, raw) => {
      expect(context.heightfield).toBe(original);
      expect(raw).toBe(source);
      expect(context.signal.aborted).toBe(false);
      return graded;
    });
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      viewDistance: 100,
      maxScreenSpaceError: 10000,
      maxSelectedTiles: 4,
      maxResidentTiles: 8,
      maxConcurrentLoads: 4,
      transformHeightfield,
      layers: [{ id: 'pavement', category: 'human-feature', createTile }],
    });
    try {
      await stream.whenIdle();
      expect(transformHeightfield).toHaveBeenCalledOnce();
      expect(createTile).toHaveBeenCalledWith(expect.objectContaining({ heightfield: graded }));
      if (worker)
        expect(source.meshPrepared).toHaveBeenCalledWith(
          graded,
          address,
          expect.any(AbortSignal),
          expect.any(Number),
        );
      expect(original.sampleHeight(2, 2)).toBe(0);
      expect(stream.sampleHeight(2, 2)).toBeCloseTo(10, 5);
      expect(stream.sampleSurfaceHeight(2, 2)).toBeCloseTo(10, 5);
      stream.object.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(new THREE.Vector3(2, 100, 2), new THREE.Vector3(0, -1, 0));
      expect(ray.intersectObject(stream.object, true)[0]?.point.y).toBeCloseTo(10, 5);
    } finally {
      stream.dispose();
    }
  });

  it('finds the stream a layer object is drawn under, a translation from it', async () => {
    const d = descriptor({ maxLevel: 0, origin: [40, -24] });
    const address = { level: 0, x: 0, z: 0 };
    const field = flatTile(d, address);
    const content = new THREE.Object3D();
    content.name = 'layer-content';
    const stream = createTerrainPyramidStream(
      d,
      { load: async () => field },
      {
        initialView: VIEW,
        viewDistance: 100,
        maxScreenSpaceError: 10000,
        maxSelectedTiles: 4,
        maxResidentTiles: 8,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'land',
            category: 'classification',
            createTile: () => {
              const group = new THREE.Group();
              group.add(content);
              return group;
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.object.getObjectByName('layer-content')).toBe(content);
      expect(terrainPyramidStreamRoot(content)).toBe(stream.object);
      expect(terrainPyramidStreamRoot(stream.object)).toBe(stream.object);
      expect(terrainRootOffset(content, stream.object)?.toArray()).toEqual([40, 0, -24]);
      // Under a scene the stream is moved in, still the stream; detached, none.
      const scene = new THREE.Scene();
      scene.add(stream.object);
      expect(terrainPyramidStreamRoot(content)).toBe(stream.object);
      expect(terrainPyramidStreamRoot(new THREE.Object3D())).toBeUndefined();
    } finally {
      stream.dispose();
    }
  });

  it('lets a coarse layer sample the finest source tile outside the view', async () => {
    const d = descriptor({ coverage: [0, 0, 13, 13] });
    const load = vi.fn(async (address: TerrainPyramidTileAddress) =>
      address.z === 2 ? undefined : flatTile(d, address),
    );
    const createTile: TerrainPyramidTileLayer['createTile'] = async ({ sampleSourceHeight }) => {
      samples = await Promise.all([
        sampleSourceHeight?.(9, 5),
        sampleSourceHeight?.(5, 9),
        sampleSourceHeight?.(15, 5),
      ]);
      return new THREE.Group();
    };
    let samples: (number | undefined)[] | undefined;
    const stream = createTerrainPyramidStream(
      d,
      { load },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        maxLevel: 0,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 8,
        maxConcurrentLoads: 4,
        layers: [{ id: 'landmark', category: 'human-feature', createTile }],
      },
    );
    try {
      await stream.whenIdle();
      expect(samples).toEqual([50, undefined, undefined]);
      expect(load.mock.calls.map(([address]) => terrainPyramidTileKey(address))).toEqual([
        '0/0/0',
        '2/2/1',
        '2/1/2',
      ]);
      expect(stream.residentTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    } finally {
      stream.dispose();
    }
  });

  it.each([3, 5, 9])('samples displayed triangles at surface resolution %i', async (resolution) => {
    const d = descriptor({ maxLevel: 0, tileResolution: 9, origin: [1000, 2000], rootSize: 100 });
    const samples = Float32Array.from(
      { length: 81 },
      (_, i) =>
        (((i % 9) - 4) ** 2 + (Math.floor(i / 9) - 4) ** 2) / 50 +
        (((i % 9) + Math.floor(i / 9)) % 3) * 0.1,
    );
    const field = new Heightfield(samples, 9, 9, {
      origin: d.origin,
      worldSize: [100, 100],
      height: d.height,
    });
    const stream = createTerrainPyramidStream(
      d,
      { load: async () => field },
      {
        initialView: { ...VIEW, position: [1050, 100, 2050] },
        viewDistance: 200,
        maxScreenSpaceError: 10000,
        maxSelectedTiles: 4,
        maxResidentTiles: 8,
        maxConcurrentLoads: 4,
        maxSurfaceTileResolution: resolution,
      },
    );
    try {
      await stream.whenIdle();
      stream.object.updateMatrixWorld(true);
      const ray = new THREE.Raycaster();
      let largestDifference = 0;
      for (const [x, z] of [
        [1003, 2007],
        [1021, 2064],
        [1077, 2012],
        [1096, 2091],
      ]) {
        ray.set(new THREE.Vector3(x, 1000, z), new THREE.Vector3(0, -1, 0));
        const hit = ray.intersectObject(stream.object, true)[0];
        expect(hit).toBeDefined();
        expect(stream.sampleSurfaceHeight(x, z)).toBeCloseTo(hit?.point.y ?? NaN, 5);
        expect(stream.sampleHeight(x, z)).toBe(field.sampleHeight(x, z));
        largestDifference = Math.max(
          largestDifference,
          Math.abs(field.sampleHeight(x, z) - (hit?.point.y ?? NaN)),
        );
      }
      expect(largestDifference).toBeGreaterThan(0.1);
      expect(stream.sampleSurfaceHeight(999, 2000)).toBeUndefined();
    } finally {
      stream.dispose();
    }
  });

  it('bounds the heights it samples over a footprint, and says nothing where it cannot', async () => {
    const d = descriptor({ maxLevel: 3, tileResolution: 9, rootSize: 400 });
    // Bumpy fields, a different one at each level, so the tile that answers matters; `gap` leaves
    // a sample of the finest out.
    const streamOf = (gap: boolean) =>
      createTerrainPyramidStream(
        d,
        {
          load: async (address) => {
            const size = terrainPyramidTileSize(d, address.level);
            const origin = terrainPyramidTileOrigin(d, address);
            const samples = Float32Array.from({ length: 81 }, (_, i) => {
              const x = origin[0] + ((i % 9) / 8) * size,
                z = origin[1] + (Math.floor(i / 9) / 8) * size;
              return 0.3 + 0.2 * Math.sin(x / 23 + address.level) * Math.cos(z / 17);
            });
            if (gap && address.level === d.maxLevel) samples[40] = Number.NaN;
            return new Heightfield(samples, 9, 9, {
              origin,
              worldSize: [size, size],
              height: d.height,
              validated: true,
            });
          },
        },
        {
          initialView: { ...VIEW, position: [200, 100, 200] },
          viewDistance: 4000,
          maxScreenSpaceError: 0.001,
          maxSelectedTiles: 128,
          maxResidentTiles: 256,
          maxConcurrentLoads: 16,
        },
      );
    const stream = streamOf(false);
    try {
      await stream.whenIdle();
      let bounded = 0;
      for (let k = 0; k < 400; k++) {
        const x = (k * 37) % 380,
          z = (k * 91) % 380,
          w = 1 + (k % 13),
          h = 1 + (k % 7);
        const ceiling = stream.sampleHeightCeiling(x, z, x + w, z + h);
        if (ceiling === undefined) continue;
        bounded++;
        for (let i = 0; i <= 6; i++)
          for (let j = 0; j <= 6; j++) {
            const height = stream.sampleHeight(x + (w * i) / 6, z + (h * j) / 6);
            expect(height).toBeDefined();
            expect(height as number).toBeLessThanOrEqual(ceiling + 0.001);
          }
      }
      expect(bounded).toBe(400);
      // Wider than a few of the finest tiles, or off the pyramid: nothing said.
      expect(stream.sampleHeightCeiling(0, 0, 399, 399)).toBeUndefined();
      expect(stream.sampleHeightCeiling(-50, 10, -40, 20)).toBeUndefined();
    } finally {
      stream.dispose();
    }
    // A field with a sample missing could hand a point to another tile: nothing said there.
    const gapped = streamOf(true);
    try {
      await gapped.whenIdle();
      expect(gapped.sampleHeight(10, 10)).toBeDefined();
      expect(gapped.sampleHeightCeiling(10, 10, 12, 12)).toBeUndefined();
    } finally {
      gapped.dispose();
    }
  });

  it('samples the current refinement morph instead of jumping ahead to its target height', async () => {
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        morphMilliseconds: 1000,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.sampleSurfaceHeight(2, 2)).toBe(0);
      stream.setBudget({ maxScreenSpaceError: 1 });
      await stream.whenIdle();
      expect(stream.sampleHeight(2, 2)).toBe(25);
      expect(stream.sampleSurfaceHeight(2, 2)).toBe(0);
      stream.updateTransitions(performance.now() + 500);
      const mid = stream.sampleSurfaceHeight(2, 2) ?? NaN;
      expect(mid).toBeGreaterThan(0);
      expect(mid).toBeLessThan(25);
      stream.object.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(new THREE.Vector3(2, 100, 2), new THREE.Vector3(0, -1, 0));
      expect(mid).toBeCloseTo(ray.intersectObject(stream.object, true)[0]?.point.y ?? NaN, 5);
      stream.updateTransitions(performance.now() + 2000);
      expect(stream.sampleSurfaceHeight(2, 2)).toBe(25);
    } finally {
      stream.dispose();
    }
  });

  it('says how fine the ground it reads is', async () => {
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        morphMilliseconds: 0,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
      },
    );
    try {
      // Nothing read yet, and the root tile selected: ground is on its way.
      expect(stream.surfaceSpacingAt(2, 2)).toBeUndefined();
      expect(stream.surfaceRefiningAt(2, 2)).toBe(true);
      await stream.whenIdle();
      // The root tile: 16 m over a grid of three vertices, and all that this view asks for.
      expect(stream.surfaceSpacingAt(2, 2)).toBe(8);
      expect(stream.surfaceRefiningAt(2, 2)).toBe(false);
      // Finer ground selected: the root stands in for it until it arrives.
      stream.setBudget({ maxScreenSpaceError: 1 });
      expect(stream.surfaceSpacingAt(2, 2)).toBe(8);
      expect(stream.surfaceRefiningAt(2, 2)).toBe(true);
      await stream.whenIdle();
      stream.updateTransitions(performance.now() + 1000);
      expect(stream.surfaceSpacingAt(2, 2)).toBe(4);
      expect(stream.surfaceRefiningAt(2, 2)).toBe(false);
      // Outside the terrain there is no reading and none coming.
      expect(stream.surfaceSpacingAt(999, 2000)).toBeUndefined();
      expect(stream.surfaceRefiningAt(999, 2000)).toBe(false);
    } finally {
      stream.dispose();
    }
  });

  it('keeps all four approaching families at the minimum render selection budget', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (a) => flatTile(d, a) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 1,
        maxSelectedTiles: 16,
        maxResidentTiles: 32,
        maxConcurrentLoads: 4,
      },
    );
    try {
      stream.update(
        { ...VIEW, position: [80, 10, 80] },
        [176, 272, 368, 464].map((x) => ({ ...VIEW, position: [x, 10, 80] })),
      );
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({ preloading: 16, preloaded: 16 });
      expect(stream.pressure().residentTiles).toBeLessThanOrEqual(32);
    } finally {
      stream.dispose();
    }
  });

  it('samples cached ground behind the camera without waiting for it to become visible', async () => {
    const d = descriptor();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 4,
      },
    );
    try {
      stream.update(VIEW);
      await stream.whenIdle();
      stream.update({ ...VIEW, position: [14, 10, 14], direction: [1, 0, 0], aspect: 1 });
      await stream.whenIdle();
      expect(stream.displayedTiles()).not.toContainEqual({ level: 2, x: 0, z: 0 });
      expect(stream.residentTiles()).toContainEqual(
        expect.objectContaining({ level: 2, x: 0, z: 0 }),
      );
      expect(stream.sampleHeight(2, 2)).toBe(50);
      expect(stream.sampleSurfaceHeight(2, 2)).toBe(50);
      expect(stream.sampleHeight(-1, -1)).toBeUndefined();
    } finally {
      stream.dispose();
    }
  });

  it('reserves forward progress for upcoming tiles already in the current selection', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const jobs: TerrainPyramidTileAddress[] = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 160,
        maxSelectedTiles: 128,
        maxResidentTiles: 256,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              jobs.push(address);
              return new Promise<THREE.Object3D>(() => {});
            },
          },
        ],
      },
    );
    try {
      stream.update({ ...VIEW, position: [80, 10, 80] }, [{ ...VIEW, position: [176, 10, 80] }]);
      await expect.poll(() => jobs.length).toBe(4);
      expect(stream.stats().preloading).toBe(0);
      expect(jobs.filter((address) => address.x >= 4)).toHaveLength(2);
    } finally {
      stream.dispose();
    }
  });

  it('publishes inherited ground detail with fine surfaces while new buildings on other tiles finish', async () => {
    const d = descriptor({ maxLevel: 1 });
    const buildings = new Map<string, (object: THREE.Object3D) => void>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 5, // Four held building jobs plus the landcover lane.,
        layers: [
          { id: 'land', category: 'land-classification', createTile: () => new THREE.Group() },
          {
            id: 'buildings',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address }) {
              return new Promise<THREE.Object3D>((resolve) =>
                buildings.set(terrainPyramidTileKey(address), resolve),
              );
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => buildings.size).toBe(4);
      buildings.get('1/0/0')?.(new THREE.Group());
      await expect.poll(() => stream.isAreaReady(2, 2, 1)).toBe(true);
      expect(stream.object.getObjectByName('layer:land:1/0/0')?.visible).toBe(true);
      // Hidden tiles leave the scene graph, so "not drawn" also covers a detached tile.
      expect(drawn(stream, 'layer:land:0/0/0')).toBe(false);
      expect(stream.object.getObjectByName('layer:land:1/1/1')?.visible).toBe(true);
      expect(stream.isAreaReady(12, 12, 1)).toBe(false);
      expect(stream.loading().layers).toBe(3);
    } finally {
      stream.dispose();
    }
  });

  it('finishes a nearby replacement family before unrelated closer leaves so prepared detail can display', async () => {
    const d = descriptor();
    const pending: Array<{
      address: TerrainPyramidTileAddress;
      resolve: (object: THREE.Object3D) => void;
    }> = [];
    const view = { ...VIEW, position: [7.9, 10, 3] as [number, number, number] };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: view,
        maxScreenSpaceError: 2500,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 1,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              if (address.level < 2) return new THREE.Group();
              return new Promise<THREE.Object3D>((resolve) => pending.push({ address, resolve }));
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.displayedTiles().every((tile) => tile.level === 1)).toBe(true);
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => stream.loading().tiles).toBe(0);
      for (let i = 0; i < 4; i++) {
        await expect.poll(() => pending.length).toBe(i + 1);
        const job = pending[i];
        // The adjacent parent's first leaf is only 0.1 m away, but does not release the
        // already-prepared leaf under the camera. Its own four siblings must finish first.
        expect(job?.address.x).toBeLessThan(2);
        expect(job?.address.z).toBeLessThan(2);
        job?.resolve(new THREE.Group());
      }
      await expect.poll(() => stream.isAreaReady(7.9, 3, 0.01)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('finishes the replacement family before finer selected leaves held behind it', async () => {
    const d = descriptor();
    const pending: Array<{
      level: number;
      signal: AbortSignal;
      resolve: (object: THREE.Object3D) => void;
    }> = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 1,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address, signal }) {
              if (address.level === 0) return new THREE.Group();
              return new Promise<THREE.Object3D>((resolve) =>
                pending.push({ level: address.level, signal, resolve }),
              );
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => stream.loading().tiles).toBe(0);
      expect(pending).toHaveLength(1);
      // Finer surfaces arriving makes their older ancestors reclaimable, except for the
      // replacement family still needed to publish them. Camera updates must not restart it.
      for (let i = 0; i < 10; i++) stream.update(VIEW);
      stream.setBudget({ maxResidentBytes: 1 });
      expect(pending[0]?.signal.aborted).toBe(false);
      expect(pending).toHaveLength(1);
      pending[0]?.resolve(new THREE.Group());
      await expect.poll(() => pending.length).toBe(2);
      expect(pending[1]?.level).toBe(1);
    } finally {
      stream.dispose();
    }
  });

  it('starts the family replacing ground on screen even when finer leaves fill the window', async () => {
    const d = descriptor();
    const pending: Array<{ level: number }> = [];
    // Ground arrives coarse first, then the leaves, and the middle generation last.
    let openLeaves!: () => void;
    let openMiddle!: () => void;
    const leaves = new Promise<void>((resolve) => (openLeaves = resolve));
    const middle = new Promise<void>((resolve) => (openMiddle = resolve));
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          if (address.level === 2) await leaves;
          if (address.level === 1) await middle;
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 2,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              // The coarse tile builds at once; finer ones take a city's minute.
              if (address.level === 0) return new THREE.Group();
              pending.push({ level: address.level });
              return new Promise<THREE.Object3D>(() => undefined);
            },
          },
        ],
      },
    );
    try {
      // The coarse tile shows with its layer; then the leaves' layers take the whole window.
      await expect.poll(() => stream.stats().displayed).toBe(1);
      openLeaves();
      await expect.poll(() => pending.filter((job) => job.level === 2).length).toBe(2);
      openMiddle();
      await expect.poll(() => stream.loading().tiles).toBe(0);
      for (let i = 0; i < 5; i++) stream.update(VIEW);
      // The leaves still hold the window, yet the generation that replaces the coarse tile on
      // screen is under way beside them.
      await expect.poll(() => pending.some((job) => job.level === 1)).toBe(true);
      expect(pending.filter((job) => job.level === 2)).toHaveLength(2);
      expect(stream.stats().maxDisplayedLevel).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('replaces a placeholder far coarser than the selected ground without waiting for its layers', async () => {
    const d = descriptor({ maxLevel: 6 });
    let openFine!: () => void;
    const fine = new Promise<void>((resolve) => (openFine = resolve));
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          if (address.level > 0) await fine;
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 0.05,
        viewDistance: 100,
        maxSelectedTiles: 64,
        maxResidentTiles: 512,
        maxConcurrentLoads: 64,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              // The coarse tile builds at once; finer layers never finish.
              if (address.level === 0) return new THREE.Group();
              return new Promise<THREE.Object3D>(() => undefined);
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => stream.stats().displayed).toBe(1);
      expect(stream.stats().maxDisplayedLevel).toBe(0);
      openFine();
      await expect.poll(() => stream.loading().tiles).toBe(0);
      for (let i = 0; i < 5; i++) stream.update(VIEW);
      // Bare finer ground shows rather than the zoom-0 tile it was waiting behind.
      await expect.poll(() => stream.stats().maxDisplayedLevel ?? 0).toBeGreaterThan(3);
    } finally {
      stream.dispose();
    }
  });

  it("shows each finished detail layer without waiting behind a far coarser placeholder's layer", async () => {
    const d = descriptor({ maxLevel: 6 });
    let openFine!: () => void;
    const fine = new Promise<void>((resolve) => (openFine = resolve));
    const pending = new Map<string, (object: THREE.Object3D) => void>();
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          if (address.level > 0) await fine;
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 0.05,
        viewDistance: 100,
        maxSelectedTiles: 64,
        maxResidentTiles: 512,
        maxConcurrentLoads: 64,
        maxConcurrentLayerLoads: 64,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              // The placeholder's layer (a coarse tile's few highways) builds at once; the
              // selected ground's layers finish one by one, and some not at all.
              if (address.level === 0) return new THREE.Group();
              return new Promise<THREE.Object3D>((resolve) =>
                pending.set(terrainPyramidTileKey(address), resolve),
              );
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => drawn(stream, 'layer:detail:0/0/0')).toBe(true);
      openFine();
      await expect.poll(() => stream.loading().tiles).toBe(0);
      for (let i = 0; i < 5; i++) stream.update(VIEW);
      const fineLeaf = () =>
        stream
          .displayedTiles()
          .map((address) => terrainPyramidTileKey(address))
          .find((key) => Number(key.split('/')[0]) > 3 && pending.has(key));
      await expect.poll(fineLeaf).toBeDefined();
      const key = fineLeaf() as string;
      expect(pending.size).toBeGreaterThan(1);
      pending.get(key)?.(new THREE.Group());
      // One finished tile's roads and buildings show while its neighbours still build.
      await expect.poll(() => drawn(stream, `layer:detail:${key}`)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('keeps the predicted route when a transient future-tile failure retries', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    let attempts = 0;
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          if (address.x === 9 && address.z === 2 && ++attempts === 1)
            throw new Error('temporary network failure');
          return flatTile(d, address);
        },
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 12,
        maxSelectedTiles: 4,
        maxResidentTiles: 12,
        maxConcurrentLoads: 1,
        retryDelayMs: 5,
        maxRetryDelayMs: 5,
      },
    );
    try {
      stream.update({ ...VIEW, position: [80, 10, 80] }, [{ ...VIEW, position: [304, 10, 80] }]);
      await stream.whenIdle();
      expect(attempts).toBe(2);
      expect(stream.stats()).toMatchObject({ preloading: 4, preloaded: 4, failed: 0 });
    } finally {
      stream.dispose();
    }
  });

  it('gives forward preparation a bounded layer slot while current-view work stays queued', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const jobs: Array<{ key: string; resolve: (object: THREE.Object3D) => void }> = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 45,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              return new Promise<THREE.Object3D>((resolve) =>
                jobs.push({ key: terrainPyramidTileKey(address), resolve }),
              );
            },
          },
        ],
      },
    );
    try {
      stream.update({ ...VIEW, position: [80, 10, 80] }, [{ ...VIEW, position: [304, 10, 80] }]);
      await expect.poll(() => jobs.length).toBe(4);
      // A completion must not repeatedly give its slot to the remaining current-view backlog.
      jobs[0]?.resolve(new THREE.Group());
      await expect.poll(() => jobs.length).toBe(5);
      expect(jobs.filter(({ key }) => Number(key.split('/')[1]) >= 8)).toHaveLength(2);
      expect(stream.loading().layers).toBe(4);
    } finally {
      stream.dispose();
    }
  });

  it('suspends speculative work under byte pressure instead of rebuilding evicted preloads', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const reads: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          reads.push(terrainPyramidTileKey(address));
          return flatTile(d, address);
        },
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 12,
        maxSelectedTiles: 4,
        maxResidentTiles: 12,
        maxConcurrentLoads: 1,
        maxResidentBytes: 1,
      },
    );
    const current = { ...VIEW, position: [80, 10, 80] as [number, number, number] };
    const future = { ...VIEW, position: [304, 10, 80] as [number, number, number] };
    try {
      stream.update(current);
      await stream.whenIdle();
      for (let i = 0; i < 10; i++) {
        stream.update(current, [future]);
        await stream.whenIdle();
      }
      expect(reads).toEqual(['4/2/2']);
      expect(stream.isAreaReady(80, 80, 1)).toBe(true);
      stream.setBudget({ maxResidentBytes: 1_000_000 });
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({ preloading: 4, preloaded: 4 });
    } finally {
      stream.dispose();
    }
  });

  it('reserves room for a turn by releasing forecast tiles before the resident limit', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => flatTile(d, address),
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 12,
        maxSelectedTiles: 4,
        maxResidentTiles: 12,
        maxConcurrentLoads: 1,
        reserveForLoads: true,
        maxSpeculativeTiles: 4,
      },
    );
    const current = { ...VIEW, position: [80, 10, 80] as [number, number, number] };
    const future = { ...VIEW, position: [304, 10, 80] as [number, number, number] };
    try {
      stream.update(current, [future]);
      await stream.whenIdle();
      expect(stream.stats().preloaded).toBe(4);
      const cap = stream.pressure().residentBytes;
      stream.setBudget({ maxResidentBytes: cap });
      await stream.whenIdle();
      expect(stream.pressure().residentBytes).toBeLessThanOrEqual(cap * 0.75);
      expect(stream.stats().preloaded).toBeGreaterThan(0);
      expect(stream.isAreaReady(80, 80, 1)).toBe(true);
      stream.update(future);
      await stream.whenIdle();
      expect(stream.isAreaReady(304, 80, 1)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('reclaims redundant ancestors before displacing prepared flight-route tiles', async () => {
    const d = descriptor({ rootSize: 4096, minLevel: 0, maxLevel: 7 });
    const current = { ...VIEW, position: [80, 10, 80] as [number, number, number] };
    const future = { ...VIEW, position: [304, 10, 80] as [number, number, number] };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 12,
        maxSelectedTiles: 4,
        maxResidentTiles: 8,
        maxConcurrentLoads: 2,
        layers: [{ id: 'detail', category: 'human-feature', createTile: () => new THREE.Group() }],
      },
    );
    try {
      stream.update(current);
      await stream.whenIdle();
      expect(stream.isAreaReady(80, 80, 1)).toBe(true);
      stream.update(current, [future]);
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({ preloading: 4, preloaded: 4 });
      expect(stream.stats().resident).toBeLessThanOrEqual(8);
      expect(stream.isAreaReady(80, 80, 1)).toBe(true);
      stream.update(future);
      expect(stream.isAreaReady(304, 80, 1)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('prepares future terrain, layers and GPU resources while keeping them hidden, then reuses them on arrival', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const current = { ...VIEW, position: [80, 10, 80] as [number, number, number] };
    const future = { ...VIEW, position: [304, 10, 80] as [number, number, number] };
    const heights: string[] = [];
    const layers: string[] = [];
    const prepared: THREE.Object3D[] = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          heights.push(terrainPyramidTileKey(address));
          return flatTile(d, address);
        },
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 45,
        maxSelectedTiles: 16,
        maxResidentTiles: 40,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        prepareObject: async (object) => {
          prepared.push(object);
        },
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              layers.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      stream.update(current);
      await stream.whenIdle();
      const displayed = stream.displayedTiles();
      stream.update(current, [future]);
      await stream.whenIdle();
      expect(stream.displayedTiles()).toEqual(displayed);
      expect(stream.stats()).toMatchObject({ preloading: 4, preloaded: 4 });
      expect(layers.filter((key) => Number(key.split('/')[1]) >= 8).sort()).toEqual([
        '4/8/2',
        '4/8/3',
        '4/9/2',
        '4/9/3',
      ]);
      // A prepared tile stays out of the scene graph until it is displayed.
      const target = prepared.find((o) => o.name === 'tile:4/9/2') as THREE.Group;
      const detail = prepared.find((o) => o.name === 'layer:detail:4/9/2') as THREE.Group;
      expect(stream.object.getObjectByName('tile:4/9/2')).toBeUndefined();
      expect(target.visible).toBe(false);
      expect(prepared).toContain(target);
      expect(prepared).toContain(detail);
      const heightReads = heights.filter((key) => key === '4/9/2').length;
      stream.update(future);
      // No wait: all three stages completed before arrival.
      expect(stream.isAreaReady(304, 80, 1)).toBe(true);
      expect(target.visible).toBe(true);
      expect(detail.visible).toBe(true);
      expect(stream.object.getObjectByName('tile:4/9/2')).toBe(target);
      await stream.whenIdle();
      expect(heights.filter((key) => key === '4/9/2')).toHaveLength(heightReads);
      expect(layers.filter((key) => key === '4/9/2')).toHaveLength(1);
      expect(stream.stats().resident).toBeLessThanOrEqual(40);
    } finally {
      stream.dispose();
    }
  });

  it('releases obsolete height slots immediately when travel changes direction', async () => {
    const d = descriptor({ rootSize: 512, minLevel: 4, maxLevel: 4 });
    const reads: Array<{ key: string; signal: AbortSignal; resolve: () => void }> = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address, signal) {
          await new Promise<void>((resolve) =>
            reads.push({ key: terrainPyramidTileKey(address), signal, resolve }),
          );
          return flatTile(d, address);
        },
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 12,
        maxSelectedTiles: 4,
        maxResidentTiles: 12,
        maxConcurrentLoads: 1,
      },
    );
    try {
      stream.update({ ...VIEW, position: [80, 10, 80] });
      expect(reads).toHaveLength(1);
      stream.update({ ...VIEW, position: [304, 10, 80] });
      expect(reads[0]?.signal.aborted).toBe(true);
      expect(reads).toHaveLength(2);
      expect(reads[1]?.key).toBe('4/9/2');
      reads[0]?.resolve();
      reads[1]?.resolve();
      await stream.whenIdle();
      expect(stream.residentTiles()).toEqual([{ level: 4, x: 9, z: 2 }]);
      expect(stream.stats().failed).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it.each([
    false,
    true,
  ])('applies spatial colors to world coordinates on prepared=%s meshes and preserves declined vertices', async (prepared) => {
    const d = descriptor({ origin: [100, 200], maxLevel: 0, skirts: false });
    const calls: number[][] = [];
    const source: TerrainPyramidHeightSource = { load: async (address) => flatTile(d, address) };
    if (prepared)
      source.loadPrepared = async (address) => {
        const heightfield = flatTile(d, address);
        return {
          heightfield,
          geometry: buildChunkGeometry(
            heightfield,
            surfaceDescriptor(d, address),
            address.x,
            address.z,
            { localCoordinates: true },
          ),
        };
      };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: { ...VIEW, position: [102, 10, 202] },
      maxScreenSpaceError: 10000,
      viewDistance: 100,
      maxSelectedTiles: 1,
      maxResidentTiles: 2,
      maxConcurrentLoads: 1,
      surfaceColor(x, y, z, slope, base) {
        calls.push([x, y, z, slope, ...base]);
        return x === 100 ? [0.1, 0.2, 0.3] : x === 108 ? undefined : [Number.NaN, 0, 0];
      },
    });
    try {
      await stream.whenIdle();
      const mesh = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
      const colors = mesh.geometry.getAttribute('color');
      expect(calls).toHaveLength(9);
      for (const [i, sample] of calls.entries()) {
        expect(sample[0]).toBeGreaterThanOrEqual(100);
        expect(sample[2]).toBeGreaterThanOrEqual(200);
        expect(sample[3]).toBe(0);
        const expected = sample[0] === 100 ? [0.1, 0.2, 0.3] : sample.slice(4);
        expect(colors.getX(i)).toBeCloseTo(expected[0] ?? 0);
        expect(colors.getY(i)).toBeCloseTo(expected[1] ?? 0);
        expect(colors.getZ(i)).toBeCloseTo(expected[2] ?? 0);
      }
    } finally {
      stream.dispose();
    }
  });

  it('skips drawing bare terrain under a displayed layer that covers its whole tile', async () => {
    const d = descriptor({ maxLevel: 0, skirts: false });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxResidentTiles: 2,
        maxConcurrentLoads: 1,
        layers: [
          {
            id: 'landcover',
            category: 'land-classification',
            createTile() {
              const cover = new THREE.Group();
              cover.userData[TERRAIN_COVERS_GROUND] = true;
              return cover;
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      const surface = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
      // Still displayed for the stream's own bookkeeping, but drawn by no camera.
      expect(surface.visible).toBe(true);
      expect(surface.layers.mask).toBe(0);
      stream.setLayerVisible('landcover', false);
      expect(surface.layers.mask).toBe(1);
      stream.setLayerVisible('landcover', true);
      await stream.whenIdle();
      expect(surface.layers.mask).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('refines detailed ancestors in small families instead of waiting for every distant leaf', async () => {
    const d = descriptor();
    const pending = new Map<string, (object: THREE.Object3D) => void>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 20,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              if (address.level < 2) return new THREE.Group();
              return new Promise<THREE.Object3D>((resolve) =>
                pending.set(terrainPyramidTileKey(address), resolve),
              );
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => pending.size).toBe(16);
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.displayedTiles().every((address) => address.level === 1)).toBe(true);
      for (let x = 0; x < 2; x++)
        for (let z = 0; z < 2; z++) pending.get(`2/${x}/${z}`)?.(new THREE.Group());
      await expect
        .poll(() => stream.displayedTiles().filter((address) => address.level === 2).length)
        .toBe(4);
      expect(stream.displayedTiles().filter((address) => address.level === 1)).toHaveLength(3);
      expect(stream.stats().loadingLayers).toBe(12);
      for (const resolve of pending.values()) resolve(new THREE.Group());
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(16);
    } finally {
      stream.dispose();
    }
  });

  it('publishes nearby detail without waiting for every new layer under a bare ancestor', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending = new Map<string, (object: THREE.Object3D) => void>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address }) {
              return new Promise<THREE.Object3D>((resolve) =>
                pending.set(terrainPyramidTileKey(address), resolve),
              );
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => pending.size).toBe(4);
      pending.get('1/0/0')?.(new THREE.Group());
      await expect
        .poll(() => stream.object.getObjectByName('layer:human:1/0/0')?.visible)
        .toBe(true);
      expect(stream.stats().loadingLayers).toBe(3);
      expect(stream.displayedTiles()).toHaveLength(4);
    } finally {
      stream.dispose();
    }
  });

  it('reports an area ready once its own tiles and layers are on screen, whatever loads elsewhere', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending = new Map<string, (object: THREE.Object3D) => void>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address }) {
              return new Promise<THREE.Object3D>((resolve) =>
                pending.set(terrainPyramidTileKey(address), resolve),
              );
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => pending.size).toBe(4);
      // Level-1 tiles are 8 m squares; (3, 3) ± 2 lies inside 1/0/0, whose buildings are loading.
      expect(stream.isAreaReady(3, 3, 2)).toBe(false);
      pending.get('1/0/0')?.(new THREE.Group());
      await expect.poll(() => stream.isAreaReady(3, 3, 2)).toBe(true);
      expect(stream.stats().loadingLayers).toBe(3);
      // Reaching over the x = 8 border takes in 1/1/0, whose layer is still loading.
      expect(stream.isAreaReady(7, 3, 2)).toBe(false);
      expect(stream.isAreaReady(100, 100, 1)).toBe(false);
      for (const resolve of pending.values()) resolve(new THREE.Group());
      await expect.poll(() => stream.isAreaReady(7, 3, 2)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('keeps overlapping detail visible through the surface fallback during a 20 degree turn', async () => {
    const d = descriptor({ rootSize: 256, maxLevel: 4 });
    const view = {
      ...VIEW,
      position: [120, 10, 120] as [number, number, number],
      direction: [0, 0, -1] as [number, number, number],
      aspect: 1.4,
    };
    let hold = false;
    const pending: Array<() => void> = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          if (hold) await new Promise<void>((resolve) => pending.push(resolve));
          return flatTile(d, address);
        },
      },
      {
        initialView: view,
        maxScreenSpaceError: 1,
        viewDistance: 300,
        maxSelectedTiles: 128,
        maxResidentTiles: 256,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 4,
            createTile: () => new THREE.Group(),
          },
        ],
      },
    );
    const visibleDetail = (): Set<string> => {
      const result = new Set<string>();
      stream.object.traverseVisible((object) => {
        if (object.name.startsWith('layer:human:')) result.add(object.name);
      });
      return result;
    };
    try {
      await stream.whenIdle();
      const before = visibleDetail();
      expect(before.size).toBeGreaterThan(0);
      hold = true;
      stream.update({ ...view, direction: [Math.sin(Math.PI / 9), 0, -Math.cos(Math.PI / 9)] });
      expect(stream.stats().fallbackLeaves).toBeGreaterThan(0);
      const after = visibleDetail();
      expect([...before].filter((key) => after.has(key)).length).toBeGreaterThan(before.size / 2);
      hold = false;
      for (const finish of pending) finish();
      await stream.whenIdle();
      stream.update(view);
      await stream.whenIdle();
      expect(visibleDetail()).toEqual(before);
    } finally {
      stream.dispose();
      for (const finish of pending) finish();
    }
  });

  it('warms peripheral water while deferring buildings until a turn brings them into view', async () => {
    const d = descriptor({ rootSize: 8_192, maxLevel: 6, tileResolution: 9 });
    const turn = (degrees: number) => {
      const r = (degrees * Math.PI) / 180;
      return {
        position: [4_096, 40, 4_096] as [number, number, number],
        verticalFov: 0.7,
        viewportHeight: 600,
        direction: [Math.sin(r), -0.15, -Math.cos(r)] as [number, number, number],
        aspect: 1.5,
      };
    };
    const loads = new Map<string, number>();
    const layered = new Set<string>();
    const watered = new Set<string>();
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          const key = terrainPyramidTileKey(address);
          loads.set(key, (loads.get(key) ?? 0) + 1);
          return flatTile(d, address);
        },
      },
      {
        initialView: turn(0),
        maxScreenSpaceError: 4,
        viewDistance: 3_000,
        maxSelectedTiles: 256,
        maxResidentTiles: 1_024,
        maxConcurrentLoads: 16,
        maxConcurrentLayerLoads: 16,
        peripheralDegrees: 60,
        layers: [
          {
            id: 'water',
            category: 'hydrology',
            createTile({ address }) {
              watered.add(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
          {
            id: 'human',
            category: 'human-feature',
            createTile({ address }) {
              layered.add(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      const displayed = stream.displayedTiles().map(terrainPyramidTileKey);
      const bare = displayed.filter((key) => !layered.has(key));
      expect(bare.length).toBeGreaterThan(0);
      for (const key of bare) {
        expect(watered.has(key)).toBe(true);
        expect(stream.object.getObjectByName(`layer:water:${key}`)?.visible).toBe(true);
      }
      expect(stream.isAreaReady(4_096, 4_096, 30)).toBe(true);
      stream.update(turn(70));
      await stream.whenIdle();
      const nowLayered = bare.filter((key) => layered.has(key));
      expect(nowLayered.length).toBeGreaterThan(0);
      // The ground was already there: turning did not fetch it again.
      expect(nowLayered.every((key) => loads.get(key) === 1)).toBe(true);
    } finally {
      stream.dispose();
    }
  }, 30_000);

  it('places a shadowed layer published after its tile has rendered', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending: Array<() => void> = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        shadows: true,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile() {
              const tower = new THREE.Mesh(
                new THREE.BoxGeometry(1, 20, 1),
                new THREE.MeshBasicMaterial(),
              );
              tower.position.set(2, 0, 3);
              return new Promise<THREE.Object3D>((resolve) =>
                pending.push(() => resolve(new THREE.Group().add(tower))),
              );
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => pending.length).toBe(4);
      // A frame renders the tiles before their layers arrive, settling every world matrix.
      stream.object.updateMatrixWorld();
      for (const resolve of pending) resolve();
      await stream.whenIdle();
      stream.object.updateMatrixWorld();
      const tower = (stream.object.getObjectByName('layer:human:1/1/1') as THREE.Group)
        .children[0] as THREE.Mesh;
      const origin = terrainPyramidTileOrigin(d, { level: 1, x: 1, z: 1 });
      expect(tower.castShadow).toBe(true);
      expect(new THREE.Vector3().setFromMatrixPosition(tower.matrixWorld).toArray()).toEqual([
        origin[0] + 2,
        0,
        origin[1] + 3,
      ]);
    } finally {
      stream.dispose();
    }
  });

  it('freezes static tile transforms and leaves marked moving parts alone', async () => {
    const d = descriptor({ maxLevel: 1 });
    // What a renderer preparing each object sees: shaders are built for these flags.
    const prepared = new Map<string, { cast: boolean; receive: boolean }>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        prepareObject: async (object) => {
          object.traverse((child) => {
            if ((child as THREE.Mesh).isMesh)
              prepared.set(child.uuid, { cast: child.castShadow, receive: child.receiveShadow });
          });
        },
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        shadows: true,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile() {
              const building = new THREE.Mesh(
                new THREE.BoxGeometry(1, 20, 1),
                new THREE.MeshBasicMaterial(),
              );
              building.position.set(2, 0, 3);
              const flag = new THREE.Group();
              flag.name = 'flag';
              flag.userData.dynamicTransform = true;
              return new THREE.Group().add(building, flag);
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.object.matrixAutoUpdate).toBe(false);
      const layer = stream.object.getObjectByName('layer:human:1/0/0') as THREE.Group;
      const [building, flag] = layer.children as [THREE.Mesh, THREE.Group];
      expect(layer.matrixAutoUpdate).toBe(false);
      expect(building.matrixAutoUpdate).toBe(false);
      // Frozen with its placement already composed.
      expect(new THREE.Vector3().setFromMatrixPosition(building.matrix).toArray()).toEqual([
        2, 0, 3,
      ]);
      expect(flag.matrixAutoUpdate).toBe(true);
      // Shadows: the tall building casts, everything receives, and an ordinary (unforced)
      // matrix pass still places it inside its tile.
      expect(building.castShadow).toBe(true);
      expect(building.receiveShadow).toBe(true);
      expect(prepared.get(building.uuid)).toEqual({ cast: true, receive: true });
      const tile = stream.object.getObjectByName('tile:1/0/0') as THREE.Group;
      const surface = tile.children.find((child) => (child as THREE.Mesh).isMesh) as THREE.Mesh;
      expect(prepared.get(surface.uuid)?.receive).toBe(true);
      expect(tile.matrixAutoUpdate).toBe(false);
      expect(tile.children.every((child) => !child.matrixAutoUpdate)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('casts what stands on a street that casts nothing, and batches of low things near the camera', async () => {
    const d = descriptor({ maxLevel: 0 });
    const solid = new THREE.MeshBasicMaterial();
    const box = (name: string, height: number, material: THREE.Material = solid): THREE.Mesh => {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, height, 1), material, 2);
      mesh.name = name;
      return mesh;
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        shadows: true,
        shadowCasterHeight: 3,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            createTile() {
              const street = new THREE.Group();
              street.userData.shadowCaster = false;
              const road = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 9), solid);
              road.name = 'road';
              const bridge = new THREE.Mesh(new THREE.BoxGeometry(9, 1, 9), solid);
              bridge.name = 'bridge';
              castStructureShadow(bridge);
              street.add(road, bridge);
              const glow = new THREE.MeshBasicMaterial({ transparent: true });
              const flat = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), solid);
              flat.name = 'flat';
              return new THREE.Group().add(
                street,
                box('trees', 6),
                box('shrubs', 1),
                box('glows', 1, glow),
                flat,
              );
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      const marks = (name: string): [boolean, boolean] => {
        const mesh = stream.object.getObjectByName(name) as THREE.Mesh;
        return [mesh.castShadow, mesh.userData[SMALL_CASTER] === true];
      };
      expect(marks('road')).toEqual([false, false]);
      expect(marks('bridge')).toEqual([true, false]);
      expect(marks('trees')).toEqual([true, false]);
      expect(marks('shrubs')).toEqual([false, true]);
      expect(marks('glows')).toEqual([false, false]);
      expect(marks('flat')).toEqual([false, false]);
    } finally {
      stream.dispose();
    }
  });

  it('tapers layer starts before the queue is full and uses the released slots again', async () => {
    const d = descriptor({ maxLevel: 1 });
    const admission = {
      pendingBytes: 3,
      reservedBytes: 2,
      run: async <T>(task: () => T) => task(),
    };
    const pending: (() => void)[] = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxPendingBytes: 10,
        admission,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile: () =>
              new Promise<THREE.Object3D>((resolve) =>
                pending.push(() => resolve(new THREE.Group())),
              ),
          },
        ],
      },
    );
    try {
      await expect.poll(() => pending.length).toBe(2);
      expect(stream.stats().loadingLayers).toBe(2);
      admission.pendingBytes = admission.reservedBytes = 0;
      pending.shift()?.();
      await expect.poll(() => pending.length).toBe(3);
      for (const finish of pending.splice(0)) finish();
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(4);
    } finally {
      stream.dispose();
      for (const finish of pending) finish();
    }
  });

  it('keeps one preparation slot live under byte pressure and restores throughput after release', async () => {
    const d = descriptor();
    const admission = {
      pendingBytes: 6,
      reservedBytes: 4,
      run: async <T>(task: () => T) => task(),
    };
    const pending: Array<() => void> = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          await new Promise<void>((resolve) => pending.push(resolve));
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 6,
        maxPendingBytes: 10,
        admission,
      },
    );
    try {
      await expect.poll(() => pending.length).toBe(1);
      admission.reservedBytes = 0;
      pending.shift()?.();
      await expect.poll(() => pending.length).toBe(4);
      expect(() => stream.setBudget({ maxPendingBytes: 0 })).toThrow(/maxPendingBytes/);
    } finally {
      stream.dispose();
      for (const finish of pending) finish();
    }
  });

  it('reserves warm cache space during loads without changing what is displayed', async () => {
    const admission = {
      reservedBytes: 0,
      pendingBytes: 0,
      run: async <T>(task: () => T) => task(),
    };
    const d = descriptor({ rootSize: 256, maxLevel: 4 });
    const view = { ...VIEW, position: [60, 10, 60] as [number, number, number] };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: view,
        maxScreenSpaceError: 1,
        viewDistance: 120,
        maxSelectedTiles: 64,
        maxResidentTiles: 512,
        maxResidentBytes: 1 << 30,
        maxConcurrentLoads: 8,
        maxHiddenBytes: 1 << 29,
        reserveForLoads: true,
        admission,
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.pressure().warmLimitBytes).toBe(1 << 29);
      stream.update({ ...view, position: [200, 10, 200] });
      const { displayedBytes, hiddenBytes, residentBytes } = stream.pressure();
      expect(stream.loading().tiles).toBeGreaterThan(0);
      expect(hiddenBytes + displayedBytes).toBe(residentBytes);
      const before = stream.displayedTiles();
      stream.setBudget({ maxResidentBytes: displayedBytes + 8192 });
      expect(stream.pressure().warmLimitBytes).toBe(4096);
      admission.reservedBytes = 4096;
      admission.pendingBytes = 1024;
      expect(stream.pressure().warmLimitBytes).toBe(1536);
      admission.reservedBytes = 0;
      admission.pendingBytes = 0;
      expect(stream.pressure().peakResidentBytes).toBeGreaterThanOrEqual(residentBytes);
      expect(stream.pressure().peakDisplayedBytes).toBeGreaterThanOrEqual(displayedBytes);
      expect(stream.displayedTiles()).toEqual(before);
      stream.setBudget({ reserveForLoads: false });
      expect(stream.pressure().warmLimitBytes).toBe(1 << 29);
    } finally {
      stream.dispose();
    }
  });

  it('holds ground the camera has left to maxHiddenBytes, never what is on screen', async () => {
    const d = descriptor({ rootSize: 256, maxLevel: 4 });
    const view = {
      ...VIEW,
      position: [60, 10, 60] as [number, number, number],
      direction: [0, -0.3, -1] as [number, number, number],
      aspect: 1.4,
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: view,
        maxScreenSpaceError: 1,
        viewDistance: 120,
        maxSelectedTiles: 64,
        maxResidentTiles: 512,
        maxResidentBytes: 1 << 30,
        maxConcurrentLoads: 8,
      },
    );
    try {
      await stream.whenIdle();
      // Fly to the far corner: the first view's ground is left behind but kept warm.
      stream.update({ ...view, position: [200, 10, 200] });
      await stream.whenIdle();
      const shown = new Set(stream.displayedTiles().map(terrainPyramidTileKey));
      const hidden = () => stream.pressure().residentBytes - stream.pressure().displayedBytes;
      const warm = hidden();
      expect(warm).toBeGreaterThan(0);
      stream.setBudget({ maxHiddenBytes: 0 });
      stream.update({ ...view, position: [200, 10, 200] });
      // What the camera left goes; everything on screen stays.
      expect(hidden()).toBeLessThan(warm / 2);
      expect(new Set(stream.displayedTiles().map(terrainPyramidTileKey))).toEqual(shown);
    } finally {
      stream.dispose();
    }
  });

  it('takes an evicted tile out of the lists a view walks, at once', async () => {
    const d = descriptor({ rootSize: 256, maxLevel: 4 });
    const view = {
      ...VIEW,
      position: [60, 10, 60] as [number, number, number],
      direction: [0, -0.3, -1] as [number, number, number],
      aspect: 1.4,
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: view,
        maxScreenSpaceError: 1,
        viewDistance: 120,
        maxSelectedTiles: 64,
        maxResidentTiles: 512,
        maxResidentBytes: 1 << 30,
        // Ground the camera leaves is evicted, not kept warm.
        maxHiddenBytes: 0,
        maxConcurrentLoads: 8,
        layers: [
          {
            id: 'cars',
            category: 'human-feature',
            createTile({ address }) {
              const group = new THREE.Group();
              group.name = `cars:${terrainPyramidTileKey(address)}`;
              tagTerrainObject('stream-retire', group);
              return group;
            },
          },
        ],
      },
    );
    const listed = (): Set<string> =>
      new Set([...taggedTerrainObjects('stream-retire')].map((object) => object.name));
    try {
      await stream.whenIdle();
      const first = listed();
      expect(first.size).toBeGreaterThan(0);
      stream.update({ ...view, position: [200, 10, 200] });
      await stream.whenIdle();
      stream.update({ ...view, position: [200, 10, 200] });
      // A list that waits for the collector to drop them keeps every tile ever built, and a
      // host visiting it every frame then keeps the collector from ever taking them.
      const resident = new Set(
        stream.residentTiles().map((address) => `cars:${terrainPyramidTileKey(address)}`),
      );
      const now = listed();
      expect(now.size).toBeGreaterThan(0);
      for (const name of now) expect(resident.has(name), name).toBe(true);
      expect([...first].filter((name) => !now.has(name)).length).toBeGreaterThan(0);
    } finally {
      stream.dispose();
    }
    expect(listed().size).toBe(0);
  });

  it('lets ground out of view give up kept detail, the farthest first, before what is on show passes the byte budget', async () => {
    const d = descriptor({ rootSize: 8_192, maxLevel: 6, tileResolution: 9 });
    // Low over the ground, looking east from `x`.
    const at = (x: number) => ({
      position: [x, 40, 4_096] as [number, number, number],
      verticalFov: 0.7,
      viewportHeight: 600,
      direction: [1, -0.15, 0] as [number, number, number],
      aspect: 1.5,
    });
    const material = new THREE.MeshBasicMaterial();
    const make = (from: number, maxResidentBytes: number) =>
      createTerrainPyramidStream(
        d,
        { load: async (address) => flatTile(d, address) },
        {
          initialView: at(from),
          maxScreenSpaceError: 4,
          viewDistance: 3_000,
          maxSelectedTiles: 256,
          maxResidentTiles: 1_024,
          maxResidentBytes,
          // Coarser tiles leave the cache once finer ground covers them, as they do under
          // pressure over a city: one that takes over again behind the camera comes back bare.
          maxHiddenBytes: 0,
          maxConcurrentLoads: 16,
          maxConcurrentLayerLoads: 16,
          // Ground stays selected all the way round the camera, coarser out of view.
          peripheralDegrees: 20,
          surroundDetail: 0.1,
          // The flight below steps 250 m every few milliseconds: no detail limits for speed,
          // which would depend on how long each step happened to take.
          lookAhead: false,
          layers: [
            { id: 'water', category: 'hydrology', createTile: () => new THREE.Group() },
            {
              id: 'human',
              category: 'human-feature',
              // A town's buildings on the finest tiles, next to nothing on coarser ones.
              createTile: ({ address }) =>
                new THREE.Mesh(
                  new THREE.BufferGeometry().setAttribute(
                    'position',
                    new THREE.BufferAttribute(
                      new Float32Array(address.level === d.maxLevel ? 30_000 : 30),
                      3,
                    ),
                  ),
                  material,
                ),
            },
          ],
        },
      );
    type Stream = ReturnType<typeof make>;
    const size = terrainPyramidTileSize(d, d.maxLevel);
    /** The finest tiles whose buildings are drawn, by how far behind `x` their centers are. */
    const detail = (stream: Stream, x: number): Map<string, number> => {
      const result = new Map<string, number>();
      stream.object.traverseVisible((object) => {
        const match = /^layer:human:(\d+)\/(\d+)\/(\d+)$/.exec(object.name);
        if (match === null || Number(match[1]) !== d.maxLevel) return;
        result.set(object.name, x - (Number(match[2]) + 0.5) * size);
      });
      return result;
    };
    const fly = async (stream: Stream, check?: (x: number) => void): Promise<void> => {
      for (let x = 1_000; x <= 6_000; x += 250) {
        stream.update(at(x));
        await stream.whenIdle();
        check?.(x);
      }
      // One more pass, for what the last arrivals added.
      stream.update(at(6_000));
      await stream.whenIdle();
    };
    const unlimited = 2 ** 40;
    const free = make(1_000, unlimited);
    const fresh = make(6_000, unlimited);
    let bounded: Stream | undefined;
    try {
      await fly(free);
      await fresh.whenIdle();
      const arrived = fresh.pressure().displayedBytes;
      const flown = free.pressure().displayedBytes;
      const trail = flown - arrived;
      // Flying there keeps the towns behind on show: half as much again as arriving does.
      expect(trail).toBeGreaterThan(arrived * 0.5);
      const behind = (stream: Stream): Map<string, number> =>
        new Map([...detail(stream, 6_000)].filter(([, distance]) => distance > size));
      // The finest tiles drawn ahead, each by its column and how far to the side of the flight
      // line it lies. The line runs down the middle of a row, so the tiles either side of it pair
      // off at equal distances; where the tile budget refines only one of a pair, which one turns
      // on the heights of the coarser ground each flight happens to still hold.
      const ahead = (stream: Stream): string[] =>
        [...detail(stream, 6_000)]
          .filter(([, distance]) => distance < 0)
          .map(([name]) => {
            const [column, row] = name.split('/').slice(1).map(Number) as [number, number];
            return `${column}:${Math.abs((row + 0.5) * size - 4_096)}`;
          });
      const kept = behind(free);
      expect(kept.size).toBeGreaterThan(8);

      // A budget that the view itself fits well inside, and the whole trail does not.
      const cap = Math.round((arrived + trail * 0.3) / 0.7);
      expect(flown).toBeGreaterThan(cap * 0.85);
      bounded = make(1_000, cap);
      const within = bounded;
      await fly(within, () => {
        expect(within.pressure().displayedBytes).toBeLessThanOrEqual(cap);
      });
      expect(within.pressure().displayedBytes).toBeLessThanOrEqual(cap * 0.85);
      // What the camera looks at is untouched.
      expect(ahead(within).sort()).toEqual(ahead(free).sort());
      // Behind it the nearest towns are still drawn, and the farthest are gone. (Two flights
      // do not build the same tiles in the same order, so the two trails are compared by how
      // far back they reach, not tile for tile.)
      const left = behind(within);
      const mean = (values: Iterable<number>): number => {
        const list = [...values];
        return list.reduce((sum, value) => sum + value, 0) / list.length;
      };
      expect(left.size).toBeGreaterThan(0);
      expect(left.size).toBeLessThan(kept.size);
      expect(Math.max(...left.values())).toBeLessThan(Math.max(...kept.values()));
      expect(mean(left.values())).toBeLessThan(mean(kept.values()));
      expect(Math.min(...left.values())).toBeLessThanOrEqual(Math.min(...kept.values()) + size);
      // And the ground itself is whole all the way back.
      const shown = within.displayedTiles();
      for (let x = 3_100; x <= 6_000; x += 97) {
        const covering = shown.filter((address) => {
          const [left0, top] = terrainPyramidTileOrigin(d, address);
          const span = terrainPyramidTileSize(d, address.level);
          return x >= left0 && x < left0 + span && 4_096 >= top && 4_096 < top + span;
        });
        expect(covering, `ground at ${x}`).toHaveLength(1);
      }
    } finally {
      free.dispose();
      fresh.dispose();
      bounded?.dispose();
      material.dispose();
    }
  }, 60_000);

  it('keeps on-screen detail when a new leaf has only a distant ancestor left in the cache', async () => {
    // A small resident cap evicts the intermediate levels. Panning then selects leaves whose only
    // resident ancestor is near the root; standing that ancestor in for one new leaf must not hide
    // every detailed tile beneath it for the whole view.
    const d = descriptor({ rootSize: 256, maxLevel: 4 });
    const view = {
      ...VIEW,
      position: [120, 10, 120] as [number, number, number],
      direction: [0, -0.3, -1] as [number, number, number],
      aspect: 1.4,
    };
    let hold = false;
    const pending: Array<() => void> = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          if (hold) await new Promise<void>((resolve) => pending.push(resolve));
          return flatTile(d, address);
        },
      },
      {
        initialView: view,
        maxScreenSpaceError: 1,
        viewDistance: 300,
        maxSelectedTiles: 128,
        maxResidentTiles: 256,
        maxConcurrentLoads: 8,
      },
    );
    try {
      await stream.whenIdle();
      const before = stream.displayedTiles().map(terrainPyramidTileKey);
      expect(Math.max(...stream.displayedTiles().map((tile) => tile.level))).toBe(4);
      // Evict everything that is not on screen: the intermediate levels go with the warm cache.
      stream.setBudget({ maxResidentBytes: 1 });
      const shown = new Set(before);
      expect(
        stream
          .residentTiles()
          .filter((tile) => tile.level === 3 && !shown.has(terrainPyramidTileKey(tile))).length,
      ).toBe(0);
      stream.setBudget({ maxResidentBytes: 1 << 30 });
      hold = true;
      stream.update({ ...view, position: [150, 10, 120] });
      const after = new Set(stream.displayedTiles().map(terrainPyramidTileKey));
      const kept = before.filter((key) => after.has(key));
      expect(kept.length).toBeGreaterThan(before.length / 2);
      expect(Math.min(...stream.displayedTiles().map((tile) => tile.level))).toBeGreaterThan(0);
      hold = false;
      for (const finish of pending.splice(0)) finish();
      await stream.whenIdle();
      expect(Math.max(...stream.displayedTiles().map((tile) => tile.level))).toBe(4);
    } finally {
      hold = false;
      for (const finish of pending) finish();
      stream.dispose();
    }
  });

  it('does not pin usable descendants behind a bare ancestor after a layer exhausts retries', async () => {
    const d = descriptor({ maxLevel: 1 });
    let available = false;
    let failedAttempts = 0;
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => flatTile(d, address),
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxRetries: 1,
        retryDelayMs: 1,
        layers: [
          {
            id: 'land',
            category: 'classification',
            minLevel: 1,
            createTile: () => new THREE.Group(),
          },
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address }) {
              if (!available && address.x === 0 && address.z === 0) {
                failedAttempts++;
                throw new Error('unavailable detail');
              }
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(failedAttempts).toBe(2);
      expect(stream.stats()).toMatchObject({ failedLayers: 1, retryingLayers: 0 });
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.object.getObjectByName('layer:land:1/0/0')?.visible).toBe(true);
      expect(stream.object.getObjectByName('layer:human:1/1/1')?.visible).toBe(true);
      available = true;
      stream.setLayerVisible('human', false);
      stream.setLayerVisible('human', true);
      await stream.whenIdle();
      expect(stream.stats().failedLayers).toBe(0);
      expect(stream.object.getObjectByName('layer:human:1/0/0')?.visible).toBe(true);
    } finally {
      stream.dispose();
    }
  });
  it.each([
    'throw',
    'stall',
    'preparation',
  ] as const)('recovers Human detail after a %s during descent without a manual reset', async (failure) => {
    const d = descriptor({ maxLevel: 1 });
    const attempts = new Map<string, number>();
    const late: Array<(object: THREE.Object3D) => void> = [];
    const latePreparations: Array<() => void> = [];
    const signals: AbortSignal[] = [];
    const disposed: THREE.Object3D[] = [];
    let preparations = 0;
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => flatTile(d, address),
      },
      {
        initialView: { ...VIEW, position: [2, 20_000, 2] },
        maxScreenSpaceError: 1,
        viewDistance: 30_000,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxResidentTiles: 16,
        layerTimeoutMs: 30,
        retryDelayMs: 1,
        layers: [
          {
            id: 'human',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address, signal }) {
              const key = terrainPyramidTileKey(address);
              const attempt = (attempts.get(key) ?? 0) + 1;
              attempts.set(key, attempt);
              if (attempt === 1 && failure === 'throw') throw new Error('temporary decode failure');
              if (attempt === 1 && failure === 'stall') {
                signals.push(signal);
                return new Promise<THREE.Object3D>((resolve) => late.push(resolve));
              }
              const group = new THREE.Group();
              group.name = `human:${key}`;
              return group;
            },
            disposeTile: (object) => {
              disposed.push(object);
            },
          },
        ],
        prepareObject(object) {
          if (failure === 'preparation' && object.name.startsWith('human:') && preparations++ < 4)
            return new Promise<void>((resolve) => latePreparations.push(resolve));
          return Promise.resolve();
        },
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      stream.update(VIEW);
      await stream.whenIdle();
      expect([...attempts.values()]).toEqual([2, 2, 2, 2]);
      expect(stream.stats()).toMatchObject({
        loadingLayers: 0,
        failedLayers: 0,
        retryingLayers: 0,
      });
      expect(stream.displayedTiles()).toHaveLength(4);
      for (const address of stream.displayedTiles())
        expect(
          stream.object.getObjectByName(`human:${terrainPyramidTileKey(address)}`)?.visible,
        ).toBe(true);
      expect(signals.every((signal) => signal.aborted)).toBe(true);
      for (const resolve of late) resolve(new THREE.Group());
      for (const resolve of latePreparations) resolve();
      await expect.poll(() => disposed.length).toBe(failure === 'throw' ? 0 : 4);
      stream.update({ ...VIEW, position: [2, 20_000, 2] });
      await stream.whenIdle();
      expect(drawn(stream, 'tile:1/0/0')).toBe(false);
      stream.update(VIEW);
      await stream.whenIdle();
      expect(stream.object.getObjectByName('tile:1/0/0')?.visible).toBe(true);
      expect([...attempts.values()]).toEqual([2, 2, 2, 2]);
    } finally {
      stream.dispose();
    }
  });

  it('refines projected sample spacing and honors portable selection budgets', () => {
    const d = descriptor();
    const coarse = selectTerrainPyramidTiles(d, VIEW, {
      maxScreenSpaceError: 10_000,
      viewDistance: 100,
      maxSelectedTiles: 64,
    });
    expect(coarse.tiles).toEqual([{ level: 0, x: 0, z: 0 }]);

    const detailed = selectTerrainPyramidTiles(d, VIEW, {
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 64,
    });
    expect(detailed.tiles).toHaveLength(16);
    expect(detailed.tiles.every((tile) => tile.level === 2)).toBe(true);

    const economy = terrainPyramidBudgetForQuality('economy');
    const high = terrainPyramidBudgetForQuality('high');
    expect(economy.maxScreenSpaceError).toBeGreaterThan(high.maxScreenSpaceError);
    expect(economy.maxResidentTiles).toBeLessThan(high.maxResidentTiles);
    expect(economy.maxSurfaceTileResolution).toBeLessThan(high.maxSurfaceTileResolution);
  });

  it('caps surface mesh density without reducing source height resolution', async () => {
    const resolution = 257;
    let layerResolution: number | undefined;
    const d = descriptor({ maxLevel: 0, tileResolution: resolution });
    const source: TerrainPyramidHeightSource = {
      async load(): Promise<Heightfield> {
        return new Heightfield(
          new Float32Array(resolution * resolution).fill(0.5),
          resolution,
          resolution,
          {
            origin: [0, 0],
            worldSize: [d.rootSize, d.rootSize],
            height: d.height,
          },
        );
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 10_000,
      viewDistance: 100,
      maxSelectedTiles: 1,
      maxSurfaceTileResolution: 33,
      layers: [
        {
          id: 'ground-overlay',
          category: 'classification',
          visible: true,
          createTile(context) {
            layerResolution = context.surfaceResolution;
            return new THREE.Group();
          },
        },
      ],
      maxConcurrentLoads: 1,
      maxResidentTiles: 2,
    });
    await stream.whenIdle();

    expect(stream.stats().decodedSamples).toBe(resolution * resolution);
    expect(stream.stats().triangles).toBe(2_304);
    expect(layerResolution).toBe(33);
    stream.dispose();
  });

  it('retains nearby source detail at small device resolutions while coarsening the distance', () => {
    const d = descriptor({
      rootSize: 2 ** 25,
      origin: [-(2 ** 24), -(2 ** 24)],
      minLevel: 8,
      maxLevel: 15,
      tileResolution: 257,
      height: { min: -100, max: 9_000 },
    });
    for (const viewportHeight of [350, 450, 720]) {
      const selection = selectTerrainPyramidTiles(
        d,
        {
          position: [512, 101.7, 512],
          verticalFov: Math.PI / 3,
          viewportHeight,
          direction: [0, 0, -1],
          aspect: 16 / 9,
        },
        {
          maxScreenSpaceError: 10,
          viewDistance: 12_000,
          maxSelectedTiles: 16,
        },
      );
      const containing = selection.tiles.find((tile) => {
        const origin = terrainPyramidTileOrigin(d, tile);
        const size = terrainPyramidTileSize(d, tile.level);
        return (
          origin[0] <= 512 && origin[1] <= 512 && origin[0] + size > 512 && origin[1] + size > 512
        );
      });
      expect(containing?.level).toBe(15);
      expect(selection.tiles.length).toBeLessThanOrEqual(16);
      expect(selection.tiles.some((tile) => tile.level < 15)).toBe(true);
      expect(selection.effectiveViewDistance).toBe(12_000);
      expect(selection.effectiveScreenSpaceError).toBeLessThan(500);
    }
  });

  it('holds a reserve of the tile budget back from refinements the last selection did not have', () => {
    const d = descriptor({
      rootSize: 2 ** 25,
      origin: [-(2 ** 24), -(2 ** 24)],
      minLevel: 8,
      maxLevel: 15,
      tileResolution: 257,
      height: { min: -100, max: 9_000 },
    });
    const view = {
      position: [512, 300, 512] as [number, number, number],
      verticalFov: Math.PI / 3,
      viewportHeight: 900,
      direction: [0, -0.2, -1] as [number, number, number],
      aspect: 16 / 9,
    };
    const budget = { maxScreenSpaceError: 2, viewDistance: 30_000, maxSelectedTiles: 40 };
    const keys = (tiles: readonly TerrainPyramidTileAddress[]): string[] =>
      tiles.map(terrainPyramidTileKey);
    // Short of tiles: the view asks for more than it may select.
    const full = selectTerrainPyramidTiles(d, view, budget);
    expect(full.tiles.length).toBeGreaterThan(36);
    expect(full.effectiveScreenSpaceError).toBeGreaterThan(budget.maxScreenSpaceError);
    // Refinements already made keep the whole budget.
    const held = selectTerrainPyramidTiles(d, view, {
      ...budget,
      previousTiles: full.tiles,
      refinementReserve: 0.1,
    });
    expect(keys(held.tiles)).toEqual(keys(full.tiles));
    // From a coarser selection, new refinements stop four tiles (a tenth) short of it...
    const coarse = selectTerrainPyramidTiles(d, view, { ...budget, maxSelectedTiles: 24 });
    const grown = selectTerrainPyramidTiles(d, view, {
      ...budget,
      previousTiles: coarse.tiles,
      refinementReserve: 0.1,
    });
    expect(grown.tiles.length).toBeGreaterThan(coarse.tiles.length);
    expect(grown.tiles.length).toBeLessThanOrEqual(36);
    // ... and without a reserve they take all of it.
    const unreserved = selectTerrainPyramidTiles(d, view, {
      ...budget,
      previousTiles: coarse.tiles,
    });
    expect(unreserved.tiles.length).toBeGreaterThan(36);
    // The nearest ground ranks first, so the reserve costs it nothing: the tile under the camera
    // is at the finest level either way.
    const under = (tiles: readonly TerrainPyramidTileAddress[]): number | undefined =>
      tiles.find((tile) => {
        const origin = terrainPyramidTileOrigin(d, tile);
        const size = terrainPyramidTileSize(d, tile.level);
        return (
          origin[0] <= 512 && origin[1] <= 512 && origin[0] + size > 512 && origin[1] + size > 512
        );
      })?.level;
    expect(under(grown.tiles)).toBe(under(unreserved.tiles));
    expect(() => selectTerrainPyramidTiles(d, view, { ...budget, refinementReserve: 1 })).toThrow(
      /refinementReserve/,
    );
  });

  it('uses the camera cone without sacrificing coarse coverage at altitude', () => {
    const d = descriptor({ rootSize: 1_024, maxLevel: 6, tileResolution: 33 });
    const radial = selectTerrainPyramidTiles(
      d,
      { position: [512, 180, 512], verticalFov: Math.PI / 3, viewportHeight: 900 },
      { maxScreenSpaceError: 3, viewDistance: 600, maxSelectedTiles: 1_024 },
    );
    const directed = selectTerrainPyramidTiles(
      d,
      {
        position: [512, 180, 512],
        direction: [0, -0.3, -1],
        aspect: 16 / 9,
        verticalFov: Math.PI / 3,
        viewportHeight: 900,
      },
      { maxScreenSpaceError: 3, viewDistance: 600, maxSelectedTiles: 1_024 },
    );
    expect(directed.tiles.length).toBeLessThan(radial.tiles.length);
    expect(directed.effectiveViewDistance).toBe(600);
    const minCoveredZ = Math.min(
      ...directed.tiles.map((tile) => tile.z * terrainPyramidTileSize(d, tile.level)),
    );
    expect(minCoveredZ).toBeLessThan(128);
  });

  it('loads parents first and swaps to children only when selected coverage is complete', async () => {
    const d = descriptor({ maxLevel: 1 });
    const calls: string[] = [];
    const childResolvers: Array<() => void> = [];
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield> {
        calls.push(terrainPyramidTileKey(address));
        if (address.level > 0) {
          await new Promise<void>((resolve) => childResolvers.push(resolve));
        }
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 1,
      maxResidentTiles: 16,
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls[0]).toBe('0/0/0');
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);

    childResolvers.shift()?.();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);

    while (stream.stats().queued > 0 || stream.stats().loading > 0) {
      childResolvers.shift()?.();
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    await stream.whenIdle();
    expect(stream.displayedTiles()).toEqual([
      { level: 1, x: 0, z: 0 },
      { level: 1, x: 1, z: 0 },
      { level: 1, x: 0, z: 1 },
      { level: 1, x: 1, z: 1 },
    ]);
    expect(stream.stats()).toMatchObject({ selected: 4, displayed: 4, fallbackLeaves: 0 });
    expect(stream.sampleHeight(1, 1)).toBeCloseTo(25);
    stream.dispose();
  });

  it('keeps the parent surface and detail until every replacement child layer settles', async () => {
    const d = descriptor({ maxLevel: 1 });
    const childResolvers = new Map<string, (object: THREE.Object3D | undefined) => void>();
    const layer: TerrainPyramidTileLayer = {
      id: 'details',
      createTile({ address }) {
        if (address.level === 0) return new THREE.Group();
        return new Promise<THREE.Object3D | undefined>((resolve) => {
          childResolvers.set(terrainPyramidTileKey(address), resolve);
        });
      },
      category: 'human-feature',
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        layers: [layer],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxResidentTiles: 16,
        maxResidentBytes: 1,
      },
    );

    await expect.poll(() => childResolvers.size).toBe(4);
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    const parent = stream.object.getObjectByName('layer:details:0/0/0');
    expect(parent?.visible).toBe(true);
    expect(stream.residentTiles()).toContainEqual(expect.objectContaining({ level: 0 }));
    expect(stream.pressure().overBudget).toBe(true);

    const pendingChildren = [...childResolvers.entries()];
    for (const [index, [, resolve]] of pendingChildren.slice(0, -1).entries()) {
      resolve(index === 0 ? undefined : new THREE.Group());
      await new Promise((settled) => setTimeout(settled, 0));
      expect(parent?.visible).toBe(true);
    }
    pendingChildren.at(-1)?.[1](new THREE.Group());
    await stream.whenIdle();

    expect(parent?.visible).toBe(false);
    expect(stream.displayedTiles()).toHaveLength(4);
    expect(
      pendingChildren
        .filter(([, resolve]) => resolve !== pendingChildren[0]?.[1])
        .every(([key]) => stream.object.getObjectByName(`layer:details:${key}`)?.visible === true),
    ).toBe(true);
    stream.dispose();
  });

  it('stages all layers and GPU preparation before a whole-tile swap, then reuses warm LODs', async () => {
    const d = descriptor({ maxLevel: 1 });
    const buildings = new Map<string, (object: THREE.Object3D | undefined) => void>();
    const creates: string[] = [];
    let finishPreparation: (() => void) | undefined;
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 5, // Four held building jobs plus the landcover lane.,
        maxResidentTiles: 16,
        layers: [
          {
            id: 'landuse',
            category: 'classification',
            createTile({ address }) {
              creates.push(`landuse:${terrainPyramidTileKey(address)}`);
              return new THREE.Group();
            },
          },
          {
            id: 'buildings',
            category: 'human-feature',
            createTile({ address }) {
              const key = terrainPyramidTileKey(address);
              creates.push(`buildings:${key}`);
              if (address.level === 0) return new THREE.Group();
              return new Promise<THREE.Object3D | undefined>((resolve) =>
                buildings.set(key, resolve),
              );
            },
          },
        ],
        async prepareObject(object) {
          if (object.name === 'last-building') {
            await new Promise<void>((resolve) => {
              finishPreparation = resolve;
            });
          }
        },
      },
    );
    try {
      await stream.whenIdle();
      const parent = [{ level: 0, x: 0, z: 0 }];
      expect(stream.displayedTiles()).toEqual(parent);
      stream.setBudget({ maxScreenSpaceError: 1 });
      await expect.poll(() => buildings.size).toBe(4);
      const assertParent = (): void => {
        expect(stream.displayedTiles()).toEqual(parent);
        expect(stream.sampleHeight(2, 2)).toBe(0);
        expect(stream.object.getObjectByName('layer:landuse:0/0/0')?.visible).toBe(true);
        expect(stream.object.getObjectByName('layer:buildings:0/0/0')?.visible).toBe(true);
        expect(drawn(stream, 'layer:landuse:1/0/0')).toBe(false);
      };
      assertParent();
      const resolvers = [...buildings.values()];
      resolvers[0]?.(undefined); // A legitimately empty child must still complete the cut.
      resolvers[1]?.(new THREE.Group());
      resolvers[2]?.(new THREE.Group());
      const last = new THREE.Group();
      last.name = 'last-building';
      resolvers[3]?.(last);
      await expect.poll(() => finishPreparation !== undefined).toBe(true);
      assertParent();
      finishPreparation?.();
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.sampleHeight(2, 2)).toBe(25);
      expect(drawn(stream, 'layer:landuse:0/0/0')).toBe(false);
      const child = stream.object.getObjectByName('layer:landuse:1/0/0');
      expect(child?.visible).toBe(true);
      expect(last.visible).toBe(true);
      expect(creates).toHaveLength(10);
      for (let round = 0; round < 3; round++) {
        stream.setBudget({ maxScreenSpaceError: 10_000 });
        expect(stream.displayedTiles()).toEqual(parent);
        stream.setBudget({ maxScreenSpaceError: 1 });
        await stream.whenIdle();
        expect(stream.displayedTiles()).toHaveLength(4);
        expect(stream.object.getObjectByName('layer:landuse:1/0/0')).toBe(child);
        expect(child?.visible).toBe(true);
        expect(creates).toHaveLength(10);
      }
    } finally {
      finishPreparation?.();
      stream.dispose();
    }
  });

  it('retains complete children while a coarser replacement fails and retries above the resident cap', async () => {
    const d = descriptor({ maxLevel: 1 });
    let parentAvailable = false;
    let finishParent: ((object: THREE.Object3D) => void) | undefined;
    let failParent: ((error: Error) => void) | undefined;
    let attempts = 0;
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) =>
          address.level === 0 && !parentAvailable ? undefined : flatTile(d, address),
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 2,
        maxResidentTiles: 16,
        maxRetries: 0,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              if (address.level === 1) return new THREE.Group();
              attempts++;
              return new Promise<THREE.Object3D>((resolve, reject) => {
                finishParent = resolve;
                failParent = reject;
              });
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(4);
      parentAvailable = true;
      stream.setBudget({ maxScreenSpaceError: 10_000, maxSelectedTiles: 1, maxResidentTiles: 2 });
      stream.retryFailed();
      await expect.poll(() => attempts).toBe(1);
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.sampleHeight(2, 2)).toBe(25);
      failParent?.(new Error('temporary layer failure'));
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.object.getObjectByName('layer:detail:1/0/0')?.visible).toBe(true);
      stream.retryFailed();
      await expect.poll(() => attempts).toBe(2);
      expect(stream.displayedTiles()).toHaveLength(4);
      finishParent?.(new THREE.Group());
      await stream.whenIdle();
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(stream.object.getObjectByName('layer:detail:0/0/0')?.visible).toBe(true);
      expect(stream.residentTiles().length).toBeLessThanOrEqual(2);
    } finally {
      stream.dispose();
    }
  });

  it('does not expose partial cold layers, but publishes usable detail after a layer failure', async () => {
    const d = descriptor({ maxLevel: 0 });
    let failBuildings: ((error: Error) => void) | undefined;
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxConcurrentLoads: 1,
        maxConcurrentLayerLoads: 2,
        maxResidentTiles: 2,
        maxRetries: 0,
        layers: [
          { id: 'landuse', category: 'classification', createTile: () => new THREE.Group() },
          {
            id: 'buildings',
            category: 'human-feature',
            createTile: () =>
              new Promise<THREE.Object3D>((_, reject) => {
                failBuildings = reject;
              }),
          },
        ],
      },
    );
    try {
      await expect.poll(() => stream.stats().layerObjects).toBe(1);
      expect(stream.displayedTiles()).toHaveLength(1);
      expect(drawn(stream, 'layer:landuse:0/0/0')).toBe(false);
      failBuildings?.(new Error('unavailable buildings'));
      await stream.whenIdle();
      expect(stream.object.getObjectByName('layer:landuse:0/0/0')?.visible).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('publishes staged layers when an unfinished layer is hidden and discards late results', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending: Array<{ resolve: (object: THREE.Object3D) => void; signal: AbortSignal }> = [];
    let disposed = 0;
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 5, // Four held building jobs plus the landcover lane.,
        maxResidentTiles: 16,
        layers: [
          {
            id: 'landuse',
            category: 'classification',
            minLevel: 1,
            createTile: () => new THREE.Group(),
          },
          {
            id: 'buildings',
            category: 'human-feature',
            minLevel: 1,
            createTile({ signal }) {
              return new Promise<THREE.Object3D>((resolve) => pending.push({ resolve, signal }));
            },
            disposeTile() {
              disposed++;
            },
          },
        ],
      },
    );
    try {
      await expect.poll(() => pending.length).toBe(4);
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(drawn(stream, 'layer:landuse:1/0/0')).toBe(false);
      stream.setLayerVisible('buildings', false);
      await stream.whenIdle();
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.object.getObjectByName('layer:landuse:1/0/0')?.visible).toBe(true);
      expect(pending.every(({ signal }) => signal.aborted)).toBe(true);
      for (const { resolve } of pending) resolve(new THREE.Group());
      await expect.poll(() => disposed).toBe(4);
      expect(stream.stats().layerObjects).toBe(4);
    } finally {
      stream.dispose();
    }
  });

  it('prepares intermediate fallback layers when a selected descendant is missing', async () => {
    const d = descriptor();
    const prepared: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) =>
          address.level === 2 && address.x === 0 && address.z === 0
            ? undefined
            : flatTile(d, address),
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 1,
        maxResidentTiles: 32,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            minLevel: 1,
            async createTile({ address }) {
              await new Promise((resolve) => setTimeout(resolve, 0));
              prepared.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(prepared).toContain('1/0/0');
      expect(stream.displayedTiles()).toContainEqual({ level: 1, x: 0, z: 0 });
      expect(stream.displayedTiles()).not.toContainEqual({ level: 0, x: 0, z: 0 });
      expect(stream.object.getObjectByName('layer:detail:1/0/0')?.visible).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('joins adjacent same-level tile normals across their shared border', async () => {
    const d = descriptor({ maxLevel: 1, tileResolution: 5 });
    // A smooth analytic surface, sampled by each tile over its own inclusive bounds.
    const surface = (x: number, z: number): number =>
      0.5 + 0.2 * Math.sin(x / 3) * Math.cos(z / 5) + 0.1 * Math.sin((x + z) / 2);
    const analyticTile = (address: TerrainPyramidTileAddress): Heightfield => {
      const origin = terrainPyramidTileOrigin(d, address);
      const size = terrainPyramidTileSize(d, address.level);
      const res = d.tileResolution;
      const cell = size / (res - 1);
      const grid = new Float32Array(res * res);
      for (let r = 0; r < res; r++) {
        for (let c = 0; c < res; c++) {
          grid[r * res + c] = surface(origin[0] + c * cell, origin[1] + r * cell);
        }
      }
      return new Heightfield(grid, res, res, {
        origin,
        worldSize: [size, size],
        height: d.height,
      });
    };
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield> {
        return analyticTile(address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 4,
      maxResidentTiles: 16,
    });
    await stream.whenIdle();

    const normalsOf = (key: string): Float32Array => {
      const mesh = stream.object.getObjectByName(`surface:${key}`) as THREE.Mesh;
      return mesh.geometry.getAttribute('normal').array as Float32Array;
    };
    const west = normalsOf('1/0/0');
    const east = normalsOf('1/1/0');
    const res = d.tileResolution;
    for (let r = 0; r < res; r++) {
      const a = (r * res + res - 1) * 3;
      const b = (r * res + 0) * 3;
      expect(west[a]).toBe(east[b]);
      expect(west[a + 1]).toBe(east[b + 1]);
      expect(west[a + 2]).toBe(east[b + 2]);
    }
    stream.dispose();
  });

  it('retries a transient child failure and leaves a 404 alone', async () => {
    const d = descriptor({ maxLevel: 1 });
    const attempts = new Map<string, number>();
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield | undefined> {
        const key = terrainPyramidTileKey(address);
        const count = (attempts.get(key) ?? 0) + 1;
        attempts.set(key, count);
        // 1/0/0 is a dropped request that recovers; 1/1/1 genuinely does not exist.
        if (key === '1/0/0' && count === 1) throw new Error('HTTP 503');
        if (key === '1/1/1') return undefined;
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 4,
      maxResidentTiles: 16,
      retryDelayMs: 1,
    });
    await stream.whenIdle();
    expect(attempts.get('1/0/0')).toBe(2);
    expect(attempts.get('1/1/1')).toBe(1);
    expect(stream.residentTiles()).toContainEqual({ level: 1, x: 0, z: 0 });
    expect(stream.failedTiles()).toEqual([{ level: 1, x: 1, z: 1 }]);
    expect(stream.tileFailures()).toEqual([
      { address: { level: 1, x: 1, z: 1 }, state: 'missing', attempts: 0 },
    ]);
    expect(stream.stats()).toMatchObject({ missing: 1, retrying: 0, failed: 1 });
    stream.dispose();
  });

  it('tries an abandoned tile again after its cool-down, so an outage leaves no hole', async () => {
    const d = descriptor({ maxLevel: 1 });
    let now = 1_000_000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    let outage = true;
    let attempts = 0;
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield | undefined> {
        if (terrainPyramidTileKey(address) !== '1/0/0') return flatTile(d, address);
        attempts++;
        // A dropped connection that outlasts the quick retries.
        if (outage) throw new TypeError('Failed to fetch');
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 4,
      maxResidentTiles: 16,
      maxRetries: 1,
      retryDelayMs: 1,
      failedRetryDelayMs: 10_000,
    });
    try {
      await stream.whenIdle();
      expect(attempts).toBe(2);
      expect(stream.tileFailures()).toMatchObject([
        { address: { level: 1, x: 0, z: 0 }, state: 'failed', nextAttemptAt: now + 10_000 },
      ]);
      // Cooling down: replans leave the source alone.
      now += 9_999;
      stream.update(VIEW);
      await stream.whenIdle();
      expect(attempts).toBe(2);
      // The first replan after the cool-down tries again; a further failure waits twice as long.
      now += 1;
      stream.update(VIEW);
      await stream.whenIdle();
      expect(attempts).toBe(3);
      expect(stream.tileFailures()[0]?.nextAttemptAt).toBe(now + 20_000);
      outage = false;
      now += 10_000;
      stream.update(VIEW);
      await stream.whenIdle();
      expect(attempts).toBe(3);
      now += 10_000;
      stream.update(VIEW);
      await stream.whenIdle();
      expect(attempts).toBe(4);
      expect(stream.residentTiles()).toContainEqual({ level: 1, x: 0, z: 0 });
      expect(stream.tileFailures()).toEqual([]);
    } finally {
      stream.dispose();
      clock.mockRestore();
    }
  });

  it('fills in water whose layer failed once the cool-down passes', async () => {
    const d = descriptor({ maxLevel: 1 });
    let now = 1_000_000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    let outage = true;
    let attempts = 0;
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxRetries: 0,
        failedRetryDelayMs: 10_000,
        layers: [
          {
            id: 'water',
            category: 'hydrology',
            minLevel: 1,
            createTile({ address }) {
              if (address.x !== 0 || address.z !== 0) return new THREE.Group();
              attempts++;
              if (outage) throw new TypeError('Failed to fetch');
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(attempts).toBe(1);
      expect(stream.stats()).toMatchObject({ failedLayers: 1, retryingLayers: 0 });
      expect(stream.object.getObjectByName('layer:water:1/0/0')).toBeUndefined();
      outage = false;
      now += 10_000;
      stream.update(VIEW);
      await stream.whenIdle();
      expect(attempts).toBe(2);
      expect(stream.stats().failedLayers).toBe(0);
      expect(stream.object.getObjectByName('layer:water:1/0/0')?.visible).toBe(true);
    } finally {
      stream.dispose();
      clock.mockRestore();
    }
  });

  it('refines past a parent whose layer one child cannot build', async () => {
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxResidentTiles: 16,
        maxRetries: 0,
        failedRetryDelayMs: 60_000,
        layers: [
          {
            id: 'landuse',
            category: 'classification',
            createTile({ address }) {
              // One tile's land cover throws on every attempt, as a clip that cannot be resolved.
              if (address.level === 1 && address.x === 0 && address.z === 0)
                throw new Error('Unable to complete output ring');
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(stream.object.getObjectByName('layer:landuse:0/0/0')?.visible).toBe(true);
      stream.setBudget({ maxScreenSpaceError: 1, maxSelectedTiles: 8 });
      stream.update(VIEW);
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({ failedLayers: 1, retryingLayers: 0 });
      // The parent's land cover does not hold the other three children back for a layer that
      // will not arrive: they show theirs, and the fourth shows its ground without one.
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(stream.object.getObjectByName('layer:landuse:1/1/1')?.visible).toBe(true);
      expect(stream.object.getObjectByName('layer:landuse:1/0/0')).toBeUndefined();
      expect(drawn(stream, 'layer:landuse:0/0/0')).toBe(false);
    } finally {
      stream.dispose();
    }
  });

  it('retains the resident parent when one selected child fails', async () => {
    const d = descriptor({ maxLevel: 1 });
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield | undefined> {
        if (terrainPyramidTileKey(address) === '1/1/1') return undefined;
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 4,
      maxResidentTiles: 16,
    });
    await stream.whenIdle();
    expect(stream.failedTiles()).toEqual([{ level: 1, x: 1, z: 1 }]);
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    expect(stream.stats().fallbackLeaves).toBe(1);
    stream.dispose();
  });

  it('keeps radial coarse coverage resident while a mouse turn selects disjoint detail', async () => {
    const d = descriptor({ rootSize: 1_024, minLevel: 1, maxLevel: 3, tileResolution: 33 });
    const eastView = {
      position: [512, 100, -200] as [number, number, number],
      verticalFov: 0.45,
      viewportHeight: 900,
      direction: [1, -0.1, 1] as [number, number, number],
      aspect: 1,
    };
    const westView = {
      ...eastView,
      direction: [-1, -0.1, 1] as [number, number, number],
    };
    const selectionOptions = {
      maxScreenSpaceError: 1,
      viewDistance: 2_000,
      maxSelectedTiles: 64,
    };
    const eastKeys = new Set(
      selectTerrainPyramidTiles(d, eastView, selectionOptions).tiles.map(terrainPyramidTileKey),
    );
    const westKeys = selectTerrainPyramidTiles(d, westView, selectionOptions).tiles.map(
      terrainPyramidTileKey,
    );
    expect(westKeys.some((key) => eastKeys.has(key))).toBe(false);

    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield> {
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: eastView,
      ...selectionOptions,
      maxConcurrentLoads: 8,
      maxResidentTiles: 128,
    });
    await stream.whenIdle();
    expect(stream.residentTiles().filter((tile) => tile.level === 1)).toHaveLength(4);

    stream.update(westView);
    const turningStats = stream.stats();
    expect(turningStats.fallbackLeaves).toBeGreaterThan(0);
    expect(turningStats.displayed).toBeGreaterThan(0);
    expect(turningStats.minDisplayedLevel).toBe(1);
    stream.dispose();
  });

  it('loads level-bounded semantic layers only for displayed adaptive tiles', async () => {
    const d = descriptor({ maxLevel: 1 });
    let creates = 0;
    let disposes = 0;
    const layer: TerrainPyramidTileLayer = {
      id: 'forest',
      category: 'classification',
      visible: false,
      minLevel: 1,
      createTile() {
        creates++;
        return new THREE.Group();
      },
      disposeTile() {
        disposes++;
      },
    };
    const source: TerrainPyramidHeightSource = {
      async load(address): Promise<Heightfield> {
        return flatTile(d, address);
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      layers: [layer],
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxConcurrentLoads: 4,
      maxResidentTiles: 16,
    });
    await stream.whenIdle();
    expect(creates).toBe(0);

    stream.setLayerVisible('forest', true);
    await stream.whenIdle();
    expect(creates).toBe(4);
    expect(stream.stats().layerObjects).toBe(4);
    expect(stream.object.getObjectByName('layer:forest:1/0/0')?.visible).toBe(true);
    stream.setLayerVisible('forest', false);
    expect(drawn(stream, 'layer:forest:1/0/0')).toBe(false);
    stream.dispose();
    expect(disposes).toBe(4);
  });

  it('finishes semantic loads when a wanted ancestor is temporarily hidden', async () => {
    const d = descriptor({ maxLevel: 1 });
    let resolveLayer: ((object: THREE.Object3D) => void) | undefined;
    let layerSignal: AbortSignal | undefined;
    const layer: TerrainPyramidTileLayer = {
      id: 'roads',
      category: 'human-feature',
      maxLevel: 0,
      createTile(context) {
        layerSignal = context.signal;
        return new Promise<THREE.Object3D>((resolve) => {
          resolveLayer = resolve;
        });
      },
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        layers: [layer],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 1,
        maxConcurrentLayerLoads: 1,
        maxResidentTiles: 16,
      },
    );
    while (resolveLayer === undefined) await new Promise((resolve) => setTimeout(resolve, 0));
    while (stream.displayedTiles().some((tile) => tile.level === 0)) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    expect(layerSignal?.aborted).toBe(false);
    resolveLayer(new THREE.Group());
    await stream.whenIdle();

    expect(stream.stats().layerObjects).toBe(1);
    expect(drawn(stream, 'layer:roads:0/0/0')).toBe(false);
    stream.dispose();
  });

  it('prepares selected detail before a slow sibling allows the terrain handoff', async () => {
    const d = descriptor({ maxLevel: 1 });
    let finishTerrain: (() => void) | undefined;
    const prepared: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => {
          if (address.level === 1 && address.x === 1 && address.z === 1) {
            await new Promise<void>((resolve) => {
              finishTerrain = resolve;
            });
          }
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            minLevel: 1,
            createTile({ address }) {
              prepared.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 1,
        maxResidentTiles: 16,
      },
    );
    try {
      await expect.poll(() => prepared.length).toBe(3);
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(drawn(stream, 'layer:detail:1/0/0')).toBe(false);
      finishTerrain?.();
      await stream.whenIdle();
      expect(prepared).toHaveLength(4);
      expect(stream.object.getObjectByName('layer:detail:1/0/0')?.visible).toBe(true);
    } finally {
      finishTerrain?.();
      stream.dispose();
    }
  });

  it('loads forward terrain and detail before nearer tiles in the turn guard band', async () => {
    const d = descriptor({ rootSize: 32, minLevel: 3, maxLevel: 3 });
    const heights: string[] = [];
    const layers: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          heights.push(terrainPyramidTileKey(address));
          return flatTile(d, address);
        },
      },
      {
        initialView: {
          position: [16.1, 10, 12.1],
          direction: [0, 0, 1],
          aspect: 1,
          verticalFov: Math.PI / 3,
          viewportHeight: 1_000,
        },
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            visible: false,
            createTile({ address }) {
              layers.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 64,
        maxConcurrentLoads: 1,
        maxConcurrentLayerLoads: 1,
        maxResidentTiles: 128,
      },
    );
    try {
      await stream.whenIdle();
      // The camera sits 0.1 units from 3/4/2, behind it in the turn margin; 3/4/4 is
      // 3.9 units ahead. Both are selected, but forward coverage must win in both queues.
      stream.setLayerVisible('detail', true);
      await stream.whenIdle();
      for (const requests of [heights, layers]) {
        expect(requests[0]).toBe('3/4/3');
        expect(requests).toContain('3/4/2');
        expect(requests.indexOf('3/4/4')).toBeLessThan(requests.indexOf('3/4/2'));
      }
    } finally {
      stream.dispose();
    }
  });

  it.each([
    1, 4,
  ])('shows water across the view before slow detail with %i layer slots', async (slots) => {
    const d = descriptor({ minLevel: 1, maxLevel: 1 });
    const pending: Array<() => void> = [];
    let hold = true;
    const waterLoads: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: slots,
        maxResidentTiles: 16,
        layers: [
          // Deliberately first: layer declaration order must not starve lake coverage.
          ...(['classification', 'human-feature'] as const).map((category) => ({
            id: category,
            category,
            async createTile() {
              if (hold) await new Promise<void>((resolve) => pending.push(resolve));
              return new THREE.Group();
            },
          })),
          {
            id: 'water',
            category: 'hydrology',
            createTile({ address }) {
              waterLoads.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
      },
    );
    try {
      await vi.waitFor(() => {
        expect(waterLoads).toHaveLength(4);
        for (const key of waterLoads)
          expect(stream.object.getObjectByName(`layer:water:${key}`)?.visible).toBe(true);
      });
      expect(stream.isAreaReady(2, 2, 1)).toBe(false);
      hold = false;
      for (const finish of pending) finish();
      await stream.whenIdle();
      expect(stream.isAreaReady(2, 2, 1)).toBe(true);
      stream.setLayerVisible('water', false);
      expect(
        waterLoads.every((key) => !stream.object.getObjectByName(`layer:water:${key}`)?.visible),
      ).toBe(true);
      stream.setLayerVisible('water', true);
      await stream.whenIdle();
      expect(waterLoads).toHaveLength(4);
    } finally {
      stream.dispose();
      hold = false;
      for (const finish of pending) finish();
    }
  });

  it('remembers empty hydrology tiles so they cannot starve farther water', async () => {
    const d = descriptor({ maxLevel: 1 });
    const loaded: string[] = [];
    const layer: TerrainPyramidTileLayer = {
      id: 'water',
      category: 'hydrology',
      minLevel: 1,
      async createTile({ address }) {
        loaded.push(terrainPyramidTileKey(address));
        return address.x === 1 && address.z === 1 ? new THREE.Group() : undefined;
      },
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        layers: [layer],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 1,
        maxResidentTiles: 16,
      },
    );
    try {
      await stream.whenIdle();
      expect(loaded).toHaveLength(4);
      expect(new Set(loaded).size).toBe(4);
      expect(stream.stats().loadingLayers).toBe(0);
      expect(stream.stats().layerObjects).toBe(1);
      expect(stream.object.getObjectByName('layer:water:1/1/1')?.visible).toBe(true);

      stream.update(VIEW);
      stream.setLayerVisible('water', false);
      stream.setLayerVisible('water', true);
      await stream.whenIdle();
      expect(loaded).toHaveLength(4);
    } finally {
      stream.dispose();
    }
  });

  it('keeps parent water until all child shorelines are ready without waiting for new buildings', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending = new Map<string, () => void>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 8,
        layers: [
          {
            id: 'water',
            category: 'hydrology',
            async createTile({ address }) {
              if (address.level === 1)
                await new Promise<void>((resolve) =>
                  pending.set(terrainPyramidTileKey(address), resolve),
                );
              return new THREE.Group();
            },
          },
          {
            id: 'buildings',
            category: 'human-feature',
            minLevel: 1,
            createTile: () => new Promise<THREE.Object3D>(() => {}),
          },
        ],
      },
    );
    const visibleWater = () => {
      const names: string[] = [];
      stream.object.traverseVisible((object) => {
        if (object.name.startsWith('layer:water:')) names.push(object.name);
      });
      return names.sort();
    };
    try {
      await stream.whenIdle();
      expect(visibleWater()).toEqual(['layer:water:0/0/0']);
      stream.setBudget({ maxScreenSpaceError: 1 });
      await vi.waitFor(() => expect(pending.size).toBe(4));
      const finishes = [...pending.values()];
      for (const finish of finishes.slice(0, 3)) finish();
      await vi.waitFor(() => expect(stream.stats().layerObjects).toBe(4));
      expect(visibleWater()).toEqual(['layer:water:0/0/0']);
      finishes[3]?.();
      await vi.waitFor(() =>
        expect(visibleWater()).toEqual([
          'layer:water:1/0/0',
          'layer:water:1/0/1',
          'layer:water:1/1/0',
          'layer:water:1/1/1',
        ]),
      );
      expect(stream.isAreaReady(2, 2, 1)).toBe(false);
    } finally {
      stream.dispose();
      for (const finish of pending.values()) finish();
    }
  });

  it('keeps the parent on screen while its replacements are cut by their own water, then hands over', async () => {
    // Shown before their cut, the children's ground stood whole over their water until it came:
    // green land cover in the bay for up to seconds on a flight across Elliott Bay.
    const d = descriptor({ maxLevel: 1 });
    const requests: Array<{
      request: TerrainGroundCutRequest;
      resolve: (result: TerrainGroundCutResult) => void;
    }> = [];
    const now = 0;
    const source: TerrainPyramidHeightSource = {
      load: async (address) => flatTile(d, address),
      cutGround: (request) =>
        new Promise((resolve) =>
          requests.push({ request: structuredClone(request) as TerrainGroundCutRequest, resolve }),
        ),
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      now: () => now,
      maxScreenSpaceError: 10_000,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxResidentTiles: 16,
      maxConcurrentLoads: 4,
      maxConcurrentLayerLoads: 8,
      layers: [
        {
          id: 'water',
          category: 'hydrology',
          createTile() {
            const group = new THREE.Group();
            const owner = new THREE.Object3D();
            setTerrainGroundCutout(
              owner,
              [
                [1, 1],
                [3, 1],
                [3, 3],
                [1, 3],
              ],
              undefined,
              { withinScope: true },
            );
            group.add(owner);
            return group;
          },
        },
      ],
    });
    const land = async (): Promise<void> => {
      for (const { request, resolve } of requests.splice(0)) {
        const { result, transfer } = cutTerrainGroundRequest(request);
        resolve(structuredClone(result, { transfer }) as TerrainGroundCutResult);
      }
      await new Promise((done) => setTimeout(done, 0));
      stream.updateTransitions();
      await Promise.resolve();
    };
    const cut = (key: string): boolean => {
      const surface = stream.object.getObjectByName(`surface:${key}`) as THREE.Mesh | undefined;
      return surface !== undefined && surface.geometry !== terrainGroundSourceGeometry(surface);
    };
    const children = ['1/0/0', '1/0/1', '1/1/0', '1/1/1'];
    try {
      await stream.whenIdle();
      await land();
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toEqual(['0/0/0']);
      // The children arrive, ready but for their cut: sent away while the parent stays.
      stream.setBudget({ maxScreenSpaceError: 1 });
      await vi.waitFor(() => {
        drawFrame(stream);
        expect(requests.length).toBeGreaterThanOrEqual(4);
      });
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toEqual(['0/0/0']);
      expect(drawn(stream, 'layer:water:0/0/0')).toBe(true);
      for (const key of children) expect(drawn(stream, `surface:${key}`)).toBe(false);
      // In, they take over already cut, and their cuts stand.
      await land();
      await vi.waitFor(() => {
        drawFrame(stream);
        expect(stream.displayedTiles().map(terrainPyramidTileKey).sort()).toEqual(children);
      });
      for (const key of children) expect(cut(key)).toBe(true);
      for (let frame = 0; frame < 4; frame++) stream.update(VIEW);
      expect(requests).toHaveLength(0);
      for (const key of children) expect(cut(key)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('shows a ready tile uncut once its cut has kept it waiting past patience', async () => {
    const d = descriptor({ maxLevel: 1 });
    let now = 0;
    let sent = 0;
    const source: TerrainPyramidHeightSource = {
      load: async (address) => flatTile(d, address),
      // A cutter that never answers.
      cutGround: () => {
        sent++;
        return new Promise(() => {});
      },
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      now: () => now,
      maxScreenSpaceError: 10_000,
      viewDistance: 100,
      maxSelectedTiles: 8,
      maxResidentTiles: 16,
      maxConcurrentLoads: 4,
      maxConcurrentLayerLoads: 8,
      layers: [
        {
          id: 'water',
          category: 'hydrology',
          createTile({ address }) {
            const group = new THREE.Group();
            // Only the children have water: the parent shows at once and is cut here.
            if (address.level === 1) {
              const owner = new THREE.Object3D();
              setTerrainGroundCutout(
                owner,
                [
                  [1, 1],
                  [3, 1],
                  [3, 3],
                  [1, 3],
                ],
                undefined,
                { withinScope: true },
              );
              group.add(owner);
            }
            return group;
          },
        },
      ],
    });
    const children = ['1/0/0', '1/0/1', '1/1/0', '1/1/1'];
    try {
      await stream.whenIdle();
      stream.setBudget({ maxScreenSpaceError: 1 });
      await vi.waitFor(() => {
        drawFrame(stream);
        expect(sent).toBeGreaterThanOrEqual(4);
      });
      now += 2_000;
      stream.update(VIEW);
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toEqual(['0/0/0']);
      now += 1_500;
      stream.update(VIEW);
      expect(stream.displayedTiles().map(terrainPyramidTileKey).sort()).toEqual(children);
    } finally {
      stream.dispose();
    }
  });

  it('bounds concurrent semantic work and drains the visible queue', async () => {
    const d = descriptor({ maxLevel: 1 });
    const resolvers: Array<(object: THREE.Object3D) => void> = [];
    let creates = 0;
    const layer: TerrainPyramidTileLayer = {
      id: 'features',
      category: 'human-feature',
      minLevel: 1,
      createTile() {
        creates++;
        return new Promise<THREE.Object3D>((resolve) => resolvers.push(resolve));
      },
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        layers: [layer],
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 2,
        maxResidentTiles: 16,
      },
    );
    while (creates < 2) await new Promise((resolve) => setTimeout(resolve, 0));
    expect(stream.stats().loadingLayers).toBe(2);
    expect(creates).toBe(2);

    resolvers.shift()?.(new THREE.Group());
    while (creates < 3) await new Promise((resolve) => setTimeout(resolve, 0));
    expect(stream.stats().loadingLayers).toBe(2);
    while (resolvers.length > 0) {
      resolvers.shift()?.(new THREE.Group());
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    await stream.whenIdle();
    expect(stream.stats().layerObjects).toBe(4);
    stream.dispose();
  });
});

it('tells ground rebuilt soon after its eviction from ground come back to later', async () => {
  // The world explorer read every rebuild as the cache straining under its level: over a session
  // in one region nearly every build is ground flown over before, and each was a step down.
  const d = descriptor({ rootSize: 1024, maxLevel: 4, tileResolution: 3 });
  let now = 0;
  const stream = createTerrainPyramidStream(
    d,
    { load: async (address) => flatTile(d, address) },
    {
      maxScreenSpaceError: 2,
      viewDistance: 300,
      maxSelectedTiles: 8,
      maxResidentTiles: 16,
      maxConcurrentLoads: 8,
      maxSurfaceTileResolution: 3,
      now: () => now,
    },
  );
  const at = (x: number, z: number) => ({
    position: [x, 30, z] as [number, number, number],
    direction: [0, -1, 0] as [number, number, number],
    aspect: 1,
    verticalFov: 1,
    viewportHeight: 720,
  });
  const visit = async (x: number, z: number): Promise<void> => {
    for (let i = 0; i < 3; i++) {
      now += 500;
      stream.update(at(x, z));
      await stream.whenIdle();
    }
  };
  try {
    await visit(100, 100);
    await visit(900, 900);
    const away = stream.stats();
    expect(away.evictions).toBeGreaterThan(0);
    // Straight back: the cache lost ground it had only just left.
    await visit(100, 100);
    const back = stream.stats();
    expect(back.rebuiltTiles).toBeGreaterThan(away.rebuiltTiles);
    expect(back.thrashedTiles - away.thrashedTiles).toBe(back.rebuiltTiles - away.rebuiltTiles);
    // Away, then back minutes later: built again, but not thrashed.
    await visit(900, 900);
    now += 5 * 60_000;
    const later = stream.stats();
    await visit(100, 100);
    const returned = stream.stats();
    expect(returned.rebuiltTiles).toBeGreaterThan(later.rebuiltTiles);
    expect(returned.thrashedTiles).toBe(later.thrashedTiles);
  } finally {
    stream.dispose();
  }
});

it('does not reload covered ancestors after the cache evicts them', async () => {
  // A small package deep in a large pyramid needs a long ancestor chain to reach its leaves.
  const d = descriptor({
    rootSize: 1_000_000,
    minLevel: 0,
    maxLevel: 15,
    tileResolution: 257,
    coverage: [500, 500, 530, 530],
  });
  let loads = 0;
  const stream = createTerrainPyramidStream(
    d,
    {
      async load(address) {
        loads++;
        return flatTile(d, address);
      },
    },
    {
      maxScreenSpaceError: 1,
      viewDistance: 1000,
      maxSelectedTiles: 4,
      maxResidentTiles: 8,
      maxConcurrentLoads: 4,
      maxSurfaceTileResolution: 3,
    },
  );
  const view = {
    position: [500, 20, 500] as [number, number, number],
    direction: [1, 0, 0] as [number, number, number],
    aspect: 1.7,
    verticalFov: 1,
    viewportHeight: 720,
  };
  stream.update(view);
  await stream.whenIdle();
  expect(stream.stats().evictions).toBeGreaterThan(0);
  expect(stream.stats().fallbackLeaves).toBe(0);
  const loaded = loads;
  const evictions = stream.stats().evictions;
  for (let frame = 0; frame < 4; frame++) {
    stream.update(view);
    await stream.whenIdle();
  }
  expect(loads).toBe(loaded);
  expect(stream.stats().evictions).toBe(evictions);
  expect(stream.displayedTiles()).toHaveLength(4);
  stream.dispose();
});

describe('runtime terrain budgets', () => {
  it('coarsens and releases cache in place while preserving covered ground', async () => {
    const d = descriptor({ maxLevel: 2 });
    let loads = 0;
    const options = {
      initialView: VIEW,
      maxScreenSpaceError: 1,
      viewDistance: 100,
      maxSelectedTiles: 16,
      maxResidentTiles: 32,
      maxConcurrentLoads: 4,
    };
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          loads++;
          return flatTile(d, address);
        },
      },
      options,
    );
    await stream.whenIdle();
    expect(stream.displayedTiles()).toHaveLength(16);
    const originalObject = stream.object;
    const previousLoads = loads;

    stream.setBudget({ maxScreenSpaceError: 10_000, maxSelectedTiles: 1, maxResidentTiles: 2 });
    expect(stream.object).toBe(originalObject);
    expect(stream.sampleHeight(2, 2)).toBeDefined();
    await stream.whenIdle();
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    expect(stream.residentTiles().length).toBeLessThanOrEqual(2);
    expect(loads).toBe(previousLoads);
    expect(options.maxSelectedTiles).toBe(16);

    // Snapshots and rejected patches cannot mutate an active stream.
    const snapshot = stream.getBudget();
    snapshot.maxSelectedTiles = 99;
    expect(stream.getBudget().maxSelectedTiles).toBe(1);
    expect(() => stream.setBudget({ maxSelectedTiles: 2 })).toThrow('parent-safe refinement');
    expect(() => stream.setBudget({ maxResidentBytes: Number.NaN })).toThrow('maxResidentBytes');
    expect(stream.getBudget().maxSelectedTiles).toBe(1);
    stream.setBudget({ maxScreenSpaceError: 1, maxSelectedTiles: 16, maxResidentTiles: 32 });
    await stream.whenIdle();
    expect(stream.displayedTiles()).toHaveLength(16);
    expect(stream.stats().fallbackLeaves).toBe(0);
    stream.dispose();
  });

  it('keeps nearby semantic detail loading after entering the minimum device tier', async () => {
    const d = descriptor({
      rootSize: 2 ** 25,
      origin: [-(2 ** 24), -(2 ** 24)],
      minLevel: 8,
      maxLevel: 15,
      tileResolution: 257,
      height: { min: -100, max: 9_000 },
    });
    const view = {
      position: [512, 101.7, 512] as [number, number, number],
      verticalFov: Math.PI / 3,
      viewportHeight: 450,
      direction: [0, 0, -1] as [number, number, number],
      aspect: 16 / 9,
    };
    const stream = createTerrainPyramidStream(
      d,
      // Ground at sea level, under the camera.
      { load: async (address) => flatTile(d, address, 100 / 9_100) },
      {
        initialView: view,
        ...terrainPyramidBudgetForQuality('balanced'),
        layers: [
          {
            id: 'nearby-buildings',
            category: 'human-feature',
            minLevel: 15,
            createTile: () => new THREE.Group(),
          },
        ],
      },
    );
    await stream.whenIdle();
    stream.setBudget({
      maxScreenSpaceError: 10,
      viewDistance: 12_000,
      maxSelectedTiles: 16,
      maxResidentTiles: 64,
      maxSurfaceTileResolution: 17,
      maxConcurrentLoads: 2,
      maxConcurrentLayerLoads: 1,
      maxResidentBytes: 96 * 1_048_576,
    });
    await stream.whenIdle();
    expect(stream.stats().fallbackLeaves).toBe(0);
    expect(stream.stats().selected).toBeLessThanOrEqual(16);
    expect(stream.stats().maxDisplayedLevel).toBe(15);
    const visibleFeatures: THREE.Object3D[] = [];
    stream.object.traverseVisible((object) => {
      if (object.name.startsWith('layer:nearby-buildings:15/')) visibleFeatures.push(object);
    });
    expect(visibleFeatures.length).toBeGreaterThan(0);
    expect(stream.sampleHeight(512, 512)).toBeDefined();
    stream.dispose();
  });

  it('keeps descendants visible above a reduced cap until a missing parent can replace them', async () => {
    const d = descriptor({ maxLevel: 2 });
    let parentAvailable = false;
    let resolveParent: (() => void) | undefined;
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address) {
          if (address.level === 0) {
            if (!parentAvailable) return undefined;
            await new Promise<void>((resolve) => {
              resolveParent = resolve;
            });
          }
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 16,
        maxResidentTiles: 32,
        maxConcurrentLoads: 4,
      },
    );
    await stream.whenIdle();
    expect(stream.displayedTiles()).toHaveLength(16);
    stream.setBudget({ maxScreenSpaceError: 10_000, maxSelectedTiles: 1, maxResidentTiles: 2 });
    expect(stream.displayedTiles()).toHaveLength(16);
    expect(stream.pressure().overBudget).toBe(true);
    expect(stream.sampleHeight(2, 2)).toBeDefined();

    parentAvailable = true;
    stream.retryFailed();
    expect(stream.stats().loading).toBe(1);
    expect(stream.displayedTiles()).toHaveLength(16);
    expect(resolveParent).toBeDefined();
    resolveParent?.();
    await stream.whenIdle();
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    expect(stream.residentTiles().length).toBeLessThanOrEqual(2);
    expect(stream.pressure().overBudget).toBe(false);
    stream.dispose();
  });

  it('reports retained allocation pressure without traversing the scene and protects visible coverage', async () => {
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => flatTile(d, address),
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'boxes',
            category: 'human-feature',
            minLevel: 1,
            createTile: () =>
              new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()),
            disposeTile(object) {
              const mesh = object as THREE.Mesh;
              mesh.geometry.dispose();
              (mesh.material as THREE.Material).dispose();
            },
          },
        ],
      },
    );
    await stream.whenIdle();
    const pressure = stream.pressure();
    expect(pressure.geometryBytes).toBe(stream.stats().geometryBytes);
    expect(pressure.decodedHeightBytes).toBe(stream.stats().decodedSamples * 4);
    expect(pressure.residentBytes).toBe(pressure.geometryBytes + pressure.decodedHeightBytes);
    expect(pressure.byteRatio).toBe(0);
    expect(pressure.displayedBytes).toBeGreaterThan(0);
    expect(pressure.displayedBytes).toBeLessThanOrEqual(pressure.residentBytes);
    const traverse = stream.object.traverse;
    stream.object.traverse = () => {
      throw new Error('pressure must not traverse geometry');
    };
    expect(stream.pressure()).toEqual(pressure);
    stream.object.traverse = traverse;

    stream.setBudget({ maxResidentBytes: 1 });
    expect(stream.pressure().overBudget).toBe(true);
    expect(stream.pressure().byteRatio).toBeGreaterThan(1);
    stream.setBudget({ maxResidentBytes: undefined });
    expect(stream.pressure().maxResidentBytes).toBeUndefined();
    expect(stream.pressure().byteRatio).toBe(0);
    expect(stream.pressure().overBudget).toBe(false);
    expect(stream.displayedTiles()).toHaveLength(4);
    expect(stream.sampleHeight(2, 2)).toBeDefined();
    stream.dispose();
    expect(stream.pressure().residentBytes).toBe(0);
    expect(stream.pressure().residentTiles).toBe(0);
  });

  it('distinguishes a full reclaimable cache from the displayed working set for quality recovery', async () => {
    const d = descriptor({ maxLevel: 2 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 16,
        maxResidentTiles: 32,
        maxConcurrentLoads: 4,
      },
    );
    await stream.whenIdle();
    const retained = stream.pressure().residentBytes;
    const cap = Math.ceil(retained / 0.99);
    stream.setBudget({ maxScreenSpaceError: 10_000, maxResidentBytes: cap });
    await stream.whenIdle();
    const pressure = stream.pressure();
    expect(pressure.residentBytes).toBe(retained);
    expect(pressure.byteRatio).toBeGreaterThan(0.98);
    expect(pressure.byteRatio).toBeLessThanOrEqual(1);
    expect(stream.displayedTiles()).toHaveLength(1);
    expect(pressure.displayedBytes).toBeGreaterThan(0);
    expect(pressure.displayedBytes).toBeLessThan(retained * 0.1);
    expect(pressure.displayedByteRatio).toBe(pressure.displayedBytes / cap);
    expect(pressure.displayedByteRatio).toBeLessThan(0.1);
    stream.refreshMemoryUsage();
    expect(stream.pressure()).toEqual(pressure);
    stream.setBudget({ maxResidentBytes: undefined });
    expect(stream.pressure().displayedBytes).toBe(pressure.displayedBytes);
    expect(stream.pressure().displayedByteRatio).toBe(0);
    stream.dispose();
    expect(stream.pressure().displayedBytes).toBe(0);
  });

  it('counts shared LOD attributes and instance backing buffers once per retained object', async () => {
    const d = descriptor({ maxLevel: 0 });
    const vertices = new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
    const transforms = new Float32Array(new THREE.Matrix4().elements);
    const colors = new Float32Array([0.4, 0.5, 0.6]);
    const material = new THREE.MeshBasicMaterial();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxResidentTiles: 2,
        maxConcurrentLoads: 1,
        layers: [
          {
            id: 'shared-lods',
            category: 'human-feature',
            visible: false,
            createTile() {
              const group = new THREE.Group();
              for (let detail = 0; detail < 3; detail++) {
                const geometry = new THREE.BufferGeometry();
                // Distinct BufferAttributes and array views retain one underlying vertex allocation.
                geometry.setAttribute(
                  'position',
                  new THREE.BufferAttribute(vertices.subarray(0, 9), 3),
                );
                geometry.setAttribute('normal', new THREE.BufferAttribute(vertices.subarray(9), 3));
                geometry.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1));
                const mesh = new THREE.InstancedMesh(geometry, material, 0);
                mesh.count = 1;
                mesh.instanceMatrix = new THREE.InstancedBufferAttribute(
                  transforms.subarray(0),
                  16,
                );
                mesh.instanceColor = new THREE.InstancedBufferAttribute(colors.subarray(0), 3);
                group.add(mesh);
              }
              return group;
            },
            disposeTile(group) {
              group.traverse((object) => {
                const mesh = object as THREE.InstancedMesh;
                if (mesh.isInstancedMesh) {
                  mesh.geometry.dispose();
                  mesh.dispose();
                }
              });
            },
          },
        ],
      },
    );
    await stream.whenIdle();
    const surfaceBytes = stream.pressure().geometryBytes;
    stream.setLayerVisible('shared-lods', true);
    await stream.whenIdle();
    const layerBytes = vertices.byteLength + transforms.byteLength + colors.byteLength + 3 * 6;
    expect(stream.pressure().geometryBytes).toBe(surfaceBytes + layerBytes);
    expect(stream.stats().geometryBytes).toBe(surfaceBytes + layerBytes);
    expect(stream.stats().instances).toBe(3);
    stream.dispose();
    material.dispose();
  });

  it('refreshes pressure after a resident adapter replaces its geometry in place', async () => {
    const d = descriptor({ maxLevel: 0 });
    const layer = new THREE.Group();
    const material = new THREE.MeshBasicMaterial();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxResidentTiles: 2,
        maxConcurrentLoads: 1,
        layers: [{ id: 'mutable', category: 'human-feature', createTile: () => layer }],
      },
    );
    await stream.whenIdle();
    const original = stream.pressure();
    const geometry = new THREE.BoxGeometry();
    layer.add(new THREE.Mesh(geometry, material));
    const changedBytes = stream.stats().geometryBytes;
    expect(changedBytes).toBeGreaterThan(original.geometryBytes);
    stream.refreshMemoryUsage();
    expect(stream.pressure().geometryBytes).toBe(changedBytes);
    expect(stream.pressure().displayedBytes).toBe(stream.pressure().residentBytes);
    expect(stream.pressure().residentBytes - original.residentBytes).toBe(
      changedBytes - original.geometryBytes,
    );
    const peak = stream.pressure().residentBytes;
    layer.clear();
    geometry.dispose();
    stream.refreshMemoryUsage(new Set([layer]));
    expect(stream.pressure()).toEqual({
      ...original,
      peakResidentBytes: peak,
      peakDisplayedBytes: peak,
    });
    stream.dispose();
    expect(stream.pressure().residentBytes).toBe(0);
    material.dispose();
  });

  it('can keep the finest surface precise while conserving vertices on coarser ground', async () => {
    const d = descriptor({ tileResolution: 129, maxLevel: 1, skirts: false });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        maxSurfaceTileResolution: 17,
        finestSurfaceTileResolution: 33,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
      },
    );
    try {
      const vertices = (id: string) =>
        (stream.object.getObjectByName(`surface:${id}`) as THREE.Mesh).geometry.getAttribute(
          'position',
        ).count;
      await stream.whenIdle();
      expect(vertices('0/0/0')).toBe(17 * 17);
      stream.setBudget({ maxScreenSpaceError: 1 });
      await stream.whenIdle();
      expect(vertices('1/0/0')).toBe(33 * 33);
      expect(() => stream.setBudget({ finestSurfaceTileResolution: 1 })).toThrow(/finestSurface/);
    } finally {
      stream.dispose();
    }
  });

  it.each([
    ['told at once', (minimum: number | undefined) => minimum],
    ['read as it is needed', async (minimum: number | undefined) => minimum],
  ])('raises only the selected tile density and grades at the actual mesh resolution, %s', async (_how, answer) => {
    const d = descriptor({ tileResolution: 65, maxLevel: 1, skirts: false });
    const resolutions = new Map<string, number | undefined>();
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        maxSurfaceTileResolution: 17,
        minimumSurfaceResolution: (_, tile) =>
          answer(tile.level === 1 && !tile.x && !tile.z ? 129 : undefined),
        transformHeightfield: ({
          address,
          surfaceResolution,
          heightfield,
          retainSampleHeightfield,
        }) => {
          resolutions.set(`${address.level}/${address.x}/${address.z}`, surfaceResolution);
          retainSampleHeightfield?.(flatTile(d, address, 0.75));
          return heightfield;
        },
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
      },
    );
    try {
      await stream.whenIdle();
      expect(resolutions.get('1/0/0')).toBe(65);
      expect(resolutions.get('1/1/0')).toBe(17);
      expect(stream.sampleHeight(2, 2)).toBeCloseTo(75);
      expect(stream.sampleHeightCeiling(1, 1, 3, 3)).toBeCloseTo(75);
      expect(stream.sampleSurfaceHeight(2, 2)).toBeCloseTo(25);
      expect(stream.sampleHeight(10, 2)).toBeCloseTo(25);
      for (const id of ['1/0/0', '1/1/0']) {
        const surface = stream.object.getObjectByName(`surface:${id}`) as THREE.Mesh;
        expect(surface.geometry.getAttribute('position').count).toBe(
          (resolutions.get(id) ?? 0) ** 2,
        );
      }
    } finally {
      stream.dispose();
    }
  });

  it('changes surface density lazily and keeps resident layer draping aligned', async () => {
    const d = descriptor({ tileResolution: 129, maxLevel: 1 });
    const layerResolutions: Array<[number, number | undefined]> = [];
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (address) => flatTile(d, address),
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        maxSurfaceTileResolution: 65,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'drape',
            category: 'classification',
            visible: false,
            createTile(context) {
              layerResolutions.push([context.address.level, context.surfaceResolution]);
              return new THREE.Group();
            },
          },
        ],
      },
    );
    await stream.whenIdle();
    const parent = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
    const geometry = parent.geometry;
    stream.setBudget({ maxSurfaceTileResolution: 33 });
    stream.setLayerVisible('drape', true);
    await stream.whenIdle();
    expect(parent.geometry).toBe(geometry);
    expect(layerResolutions).toEqual([[0, 65]]);

    stream.setBudget({ maxScreenSpaceError: 1 });
    await stream.whenIdle();
    expect(layerResolutions.filter(([level]) => level === 1)).toHaveLength(4);
    expect(
      layerResolutions
        .filter(([level]) => level === 1)
        .every(([, resolution]) => resolution === 33),
    ).toBe(true);
    stream.dispose();
  });

  it('reduces concurrency without restarting in-flight height requests', async () => {
    const d = descriptor({ maxLevel: 1 });
    const pending: Array<() => void> = [];
    const signals: AbortSignal[] = [];
    let calls = 0;
    const stream = createTerrainPyramidStream(
      d,
      {
        async load(address, signal) {
          calls++;
          signals.push(signal);
          await new Promise<void>((resolve) => pending.push(resolve));
          return flatTile(d, address);
        },
      },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 3,
      },
    );
    expect(calls).toBe(3);
    stream.setBudget({ maxConcurrentLoads: 1, maxConcurrentLayerLoads: 1 });
    expect(signals.every((signal) => !signal.aborted)).toBe(true);
    pending.shift()?.();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toBe(3);
    pending.shift()?.();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toBe(3);
    while (pending.length > 0) {
      pending.shift()?.();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(stream.stats().loading).toBeLessThanOrEqual(1);
    }
    await stream.whenIdle();
    expect(calls).toBe(5);
    expect(stream.displayedTiles()).toHaveLength(4);
    stream.dispose();
  });
});

describe('terrain selection stability', () => {
  it('spends a short tile budget on the picture when the camera looks down', () => {
    // A web-mercator planet, a camera 830 m up: the World framing one zoom-15 tile.
    const d = descriptor({ rootSize: 31_193_904, maxLevel: 15, tileResolution: 257 });
    const camera = {
      position: [8_922_268, 842, 11_934_285] as [number, number, number],
      verticalFov: Math.PI / 3,
      viewportHeight: 1_024,
      direction: [0, -1, -0.001] as [number, number, number],
      aspect: 1,
    };
    const options = {
      maxScreenSpaceError: 2.4,
      peripheralDegrees: 20,
      surroundDetail: 0.1,
      surroundDistance: 12_000,
      tileHeight: () => ({ min: -1_000, max: 15 }),
      viewDistance: 85_000,
      maxSelectedTiles: 96,
      hysteresis: 0.3,
      refinementReserve: 0.1,
    };
    // It tilts down from an oblique view, whose far ground is already refined.
    const oblique = selectTerrainPyramidTiles(
      d,
      { ...camera, position: [8_922_268, 1_858, 11_936_379], direction: [0, -0.66, -0.75] },
      options,
    );
    let selection = oblique;
    for (let update = 0; update < 6; update++)
      selection = selectTerrainPyramidTiles(d, camera, {
        ...options,
        previousTiles: selection.tiles,
      });
    // Everything within two pictures' half-width of the point below: the next tiles to come in.
    const near = selection.tiles.filter((tile) => {
      const [west, north] = terrainPyramidTileOrigin(d, tile);
      const size = terrainPyramidTileSize(d, tile.level);
      const [x, , z] = camera.position;
      return west < x + 970 && west + size > x - 970 && north < z + 970 && north + size > z - 970;
    });
    expect(selection.tiles.length).toBeLessThanOrEqual(96);
    // The budget was short, and the ground in the picture is at the finest level all the same.
    expect(selection.effectiveScreenSpaceError).toBeGreaterThan(2.4);
    expect([...new Set(near.map((tile) => tile.level))]).toEqual([15]);
  });
  it('retains detail inside the hysteresis band and coarsens beyond it', () => {
    const d = descriptor({ height: { min: -1, max: 0 }, maxLevel: 1 });
    const options = { maxScreenSpaceError: 40, viewDistance: 1000, maxSelectedTiles: 4 };
    const near = selectTerrainPyramidTiles(d, { ...VIEW, position: [8, 90, 8] }, options);
    expect(near.tiles).toHaveLength(4);
    const band = { ...VIEW, position: [8, 110, 8] as [number, number, number] };
    expect(selectTerrainPyramidTiles(d, band, options).tiles).toHaveLength(1);
    expect(
      selectTerrainPyramidTiles(d, band, { ...options, previousTiles: near.tiles }).tiles,
    ).toHaveLength(4);
    expect(
      selectTerrainPyramidTiles(
        d,
        { ...VIEW, position: [8, 130, 8] },
        { ...options, previousTiles: near.tiles },
      ).tiles,
    ).toHaveLength(1);
  });
  it('keeps ground just outside the view at reduced detail, so a turn reveals selected terrain', () => {
    const d = descriptor({ rootSize: 4_096, maxLevel: 6, tileResolution: 33 });
    const turn = (degrees: number) => {
      const r = (degrees * Math.PI) / 180;
      return {
        position: [2_048, 120, 2_048] as [number, number, number],
        verticalFov: 0.8,
        viewportHeight: 900,
        direction: [Math.sin(r), -0.2, -Math.cos(r)] as [number, number, number],
        aspect: 1.6,
      };
    };
    const base = { maxScreenSpaceError: 2, viewDistance: 3_000, maxSelectedTiles: 600 };
    const rect = (tile: TerrainPyramidTileAddress): [number, number, number, number] => {
      const [x, z] = terrainPyramidTileOrigin(d, tile);
      const size = terrainPyramidTileSize(d, tile.level);
      return [x, z, x + size, z + size];
    };
    // Share of a selection's area that another selection already had ground for.
    const covered = (
      tiles: readonly TerrainPyramidTileAddress[],
      by: readonly TerrainPyramidTileAddress[],
    ): number => {
      let area = 0;
      let inside = 0;
      for (const tile of tiles) {
        const [x0, z0, x1, z1] = rect(tile);
        area += (x1 - x0) * (z1 - z0);
        for (const other of by) {
          const [a0, b0, a1, b1] = rect(other);
          inside +=
            Math.max(0, Math.min(x1, a1) - Math.max(x0, a0)) *
            Math.max(0, Math.min(z1, b1) - Math.max(z0, b0));
        }
      }
      return inside / area;
    };
    const plain = selectTerrainPyramidTiles(d, turn(0), base).tiles;
    const wide = selectTerrainPyramidTiles(d, turn(0), { ...base, peripheralDegrees: 30 }).tiles;
    const turned = selectTerrainPyramidTiles(d, turn(20), base).tiles;
    expect(covered(turned, plain)).toBeLessThan(0.97);
    expect(covered(turned, wide)).toBeGreaterThan(0.999);
    // The band is coarser than the view it flanks: fewer, larger tiles than at full detail.
    const bandOf = (tiles: readonly TerrainPyramidTileAddress[]) =>
      tiles.filter((tile) => covered([tile], plain) === 0);
    const full = selectTerrainPyramidTiles(d, turn(0), {
      ...base,
      peripheralDegrees: 30,
      peripheralDetail: 1,
    }).tiles;
    expect(bandOf(wide).length).toBeGreaterThan(0);
    expect(bandOf(wide).length).toBeLessThan(bandOf(full).length * 0.7);
    expect(() => selectTerrainPyramidTiles(d, turn(0), { ...base, peripheralDetail: 0 })).toThrow();
    // The surround keeps the rest of the circle as well, coarser again: a half turn finds
    // ground already selected, where the peripheral band alone has none behind the camera.
    const round = selectTerrainPyramidTiles(d, turn(0), {
      ...base,
      peripheralDegrees: 30,
      surroundDetail: 0.1,
    }).tiles;
    const behind = selectTerrainPyramidTiles(d, turn(180), base).tiles;
    expect(covered(behind, wide)).toBeLessThan(0.5);
    expect(covered(behind, round)).toBeGreaterThan(0.999);
    expect(round.length).toBeLessThan(wide.length + behind.length * 0.5);
    // Only within its own distance.
    const close = selectTerrainPyramidTiles(d, turn(0), {
      ...base,
      peripheralDegrees: 30,
      surroundDetail: 0.1,
      surroundDistance: 400,
    }).tiles;
    expect(covered(behind, close)).toBeLessThan(covered(behind, round));
    expect(() => selectTerrainPyramidTiles(d, turn(0), { ...base, surroundDetail: 0 })).toThrow();
    expect(() => selectTerrainPyramidTiles(d, turn(0), { ...base, surroundDistance: 0 })).toThrow();
  });

  it('does not cut away terrain behind the azimuth when a pitched camera sees the ground beneath it', () => {
    const d = descriptor();
    const options = { maxScreenSpaceError: 1, viewDistance: 100, maxSelectedTiles: 64 };
    const radial = selectTerrainPyramidTiles(d, VIEW, options);
    const pitched = selectTerrainPyramidTiles(
      d,
      { ...VIEW, direction: [0, -1, -0.01], aspect: 1.5 },
      options,
    );
    expect(pitched.tiles).toEqual(radial.tiles);
  });
});

describe('budgeted terrain publication', () => {
  it('keeps parent coverage while child admissions are spread across frames', async () => {
    const callbacks: Array<() => void> = [];
    const queue = new FrameAdmissionQueue({
      maxJobs: 1,
      schedule: (callback) => callbacks.push(callback),
    });
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10000,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        admission: queue,
      },
    );
    async function frame() {
      await new Promise((resolve) => setTimeout(resolve, 0));
      callbacks.shift()?.();
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    for (let i = 0; i < 20 && stream.displayedTiles().length === 0; i++) await frame();
    expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
    stream.setBudget({ maxScreenSpaceError: 1 });
    const states: number[][] = [];
    for (let i = 0; i < 30; i++) {
      await frame();
      const levels = stream.displayedTiles().map((t) => t.level);
      states.push(levels);
      expect(levels).not.toHaveLength(0);
      expect(levels.includes(0) || levels.filter((l) => l === 1).length === 4).toBe(true);
      if (!stream.stats().loading && queue.pending === 0) break;
    }
    expect(states.some((levels) => levels.includes(0))).toBe(true);
    expect(stream.displayedTiles().filter((t) => t.level === 1)).toHaveLength(4);
    stream.dispose();
    queue.dispose();
  });

  it('admits ground as urgent work and marks it for urgent preparation', async () => {
    const priorities = new Map<string, string | undefined>();
    const prepared: unknown[] = [];
    const d = descriptor({ maxLevel: 0 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        admission: {
          run: async (task, options) => {
            priorities.set(options?.label ?? '', options?.priority);
            return task();
          },
        },
        prepareObject: async (object) => {
          prepared.push(object.userData.admissionPriority);
        },
      },
    );
    for (let i = 0; i < 20 && stream.displayedTiles().length === 0; i++)
      await new Promise((resolve) => setTimeout(resolve, 0));
    expect(stream.displayedTiles()).toHaveLength(1);
    expect(priorities.get('terrain-assembly')).toBe('urgent');
    expect(priorities.get('terrain-publication')).toBe('urgent');
    expect(prepared).toEqual(['urgent']);
    stream.dispose();
  });

  it('finishes a cut a pass left unfinished on later frames, without another stream update', async () => {
    // Hosts update the stream ten times a second while the camera is still: a cut that outran
    // one budget waited that long for each next slice, and ground a descent had just shown stood
    // uncut over its own harbor for most of a second (Seattle's waterfront).
    let now = 0;
    let tick = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += tick));
    const d = descriptor({ maxLevel: 0 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'cutters',
            category: 'human-feature',
            createTile() {
              const group = new THREE.Group();
              const owner = new THREE.Object3D();
              setTerrainGroundCutout(owner, [
                [2, 2],
                [6, 2],
                [6, 6],
              ]);
              group.add(owner);
              return group;
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      const surface = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
      const cut = () => surface.geometry !== terrainGroundSourceGeometry(surface);
      expect(cut()).toBe(true);
      stream.setLayerVisible('cutters', false);
      expect(cut()).toBe(false);
      // From here every reading of the clock is 5 ms on: each pass cuts one slice.
      tick = 5;
      stream.setLayerVisible('cutters', true);
      expect(cut()).toBe(false);
      for (let frame = 0; frame < 50 && !cut(); frame++) stream.updateTransitions();
      expect(cut()).toBe(true);
    } finally {
      stream.dispose();
      clock.mockRestore();
    }
  });

  it('goes idle when ground held for its cut outruns the budget, with no frame to finish it', async () => {
    // A CI runner slow enough to spend the whole cut budget on the first tile's water left the
    // other tiles held for theirs, and whenIdle pending until the test timed out. Each cut here
    // reads 6 ms on a clock that otherwise keeps real time, past the 4 ms budget.
    const realNow = performance.now.bind(performance);
    let slowness = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => realNow() + slowness);
    const cutGround = TerrainGroundCutoutController.prototype.update;
    const slowCut = vi
      .spyOn(TerrainGroundCutoutController.prototype, 'update')
      .mockImplementation(function (this: TerrainGroundCutoutController, ...args) {
        slowness += 6;
        return cutGround.apply(this, args);
      });
    const d = descriptor({ maxLevel: 1 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        layers: [
          { id: 'water', category: 'hydrology', minLevel: 1, createTile: () => new THREE.Group() },
        ],
      },
    );
    try {
      const settled = await Promise.race([
        stream.whenIdle().then(() => 'idle'),
        new Promise((resolve) => setTimeout(() => resolve('still held'), 2_000)),
      ]);
      expect(settled).toBe('idle');
      expect(slowCut.mock.calls.length).toBeGreaterThan(1);
      expect(stream.displayedTiles().map(({ level }) => level)).toEqual([1, 1, 1, 1]);
    } finally {
      stream.dispose();
      slowCut.mockRestore();
      clock.mockRestore();
    }
  });

  it('recomputes ground cutouts only when visibility or a surface changes', async () => {
    // whenIdle waits for loading, not frame-budgeted cuts. Keep the clock fixed so setup
    // finishes cutting even on a busy runner; this test measures invalidation, not budgets.
    const clock = vi.spyOn(performance, 'now').mockReturnValue(0);
    const update = vi.spyOn(TerrainGroundCutoutController.prototype, 'update');
    const d = descriptor({ maxLevel: 0 });
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'cutters',
            category: 'human-feature',
            createTile() {
              const group = new THREE.Group();
              const owner = new THREE.Object3D();
              setTerrainGroundCutout(owner, [
                [2, 2],
                [6, 2],
                [6, 6],
              ]);
              group.add(owner);
              return group;
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      expect(update).toHaveBeenCalled();
      update.mockClear();
      // A still camera reselects ten times a second; nothing it shows has changed.
      for (let i = 0; i < 5; i++) stream.update(VIEW);
      expect(update).not.toHaveBeenCalled();
      stream.setLayerVisible('cutters', false);
      expect(update).toHaveBeenCalled();
    } finally {
      stream.dispose();
      update.mockRestore();
      clock.mockRestore();
    }
  });
});

describe('building ahead of a moving camera', () => {
  const grid = descriptor({ rootSize: 4096, minLevel: 4, maxLevel: 4 });
  const row = 2048 + 128;
  const key = (x: number, z = 8): string => terrainPyramidTileKey({ level: 4, x, z });

  function view(x: number, z = row, direction: [number, number, number] = [1, -0.1, 0]) {
    return {
      position: [x, 50, z] as [number, number, number],
      direction,
      aspect: 1.5,
      verticalFov: 1,
      viewportHeight: 720,
    };
  }

  interface Rig {
    stream: ReturnType<typeof createTerrainPyramidStream>;
    built: string[];
    /** Fly at `speed` along +x for `seconds`, in 0.1 s updates, letting work finish each step. */
    fly(speed: number, seconds: number): Promise<void>;
  }

  function rig(
    options: Partial<Parameters<typeof createTerrainPyramidStream>[2]> = {},
    source: Partial<TerrainPyramidHeightSource> = {},
  ): Rig {
    const built: string[] = [];
    let now = 0;
    let x = 2048;
    const stream = createTerrainPyramidStream(
      grid,
      { load: async (address) => flatTile(grid, address), ...source },
      {
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              built.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
        maxScreenSpaceError: 1,
        viewDistance: 600,
        maxSelectedTiles: 32,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 4,
        maxResidentTiles: 128,
        now: () => now,
        ...options,
      },
    );
    return {
      stream,
      built,
      async fly(speed, seconds) {
        for (let step = 0; step < seconds * 10; step++) {
          now += 100;
          x += speed / 10;
          stream.update(view(x));
          await stream.whenIdle();
        }
      },
    };
  }

  it('shares a forecast window with route targets and never charges the current view', async () => {
    const { stream, fly } = rig({ maxSpeculativeTiles: 5 });
    try {
      await fly(100, 2);
      expect(stream.stats().aheadTiles).toBe(5);
      stream.update(view(2248), [view(3700), view(5000)]);
      await stream.whenIdle();
      const s = stream.stats();
      expect(s.preloading).toBeGreaterThan(0);
      expect(s.preloading + s.aheadTiles).toBeLessThanOrEqual(5);
      expect(() => stream.setBudget({ maxSpeculativeTiles: -1 })).toThrow(/maxSpeculativeTiles/);
      stream.setBudget({ maxSpeculativeTiles: 0 });
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({ aheadTiles: 0, preloading: 0, fallbackLeaves: 0 });
      expect(stream.displayedTiles().length).toBeGreaterThan(0);
    } finally {
      stream.dispose();
    }
  });
  it('builds the soonest ground ahead that fits maxAheadBytes, and shows it finished', async () => {
    const free = rig();
    const capped = rig();
    const bytesPerTile = (stream: TerrainPyramidStream): number =>
      stream.pressure().residentBytes / stream.stats().resident;
    try {
      await free.fly(100, 2);
      const all = free.stream.stats().aheadTiles;
      expect(all).toBeGreaterThan(4);
      const cap = Math.ceil(bytesPerTile(free.stream) * 3.5);
      expect(() => capped.stream.setBudget({ maxAheadBytes: -1 })).toThrow(/maxAheadBytes/);
      capped.stream.setBudget({ maxAheadBytes: cap });
      await capped.fly(100, 2);
      const few = capped.stream.stats();
      expect(few.aheadTiles).toBeGreaterThan(0);
      expect(few.aheadTiles).toBeLessThan(all);
      expect(few.aheadReady).toBe(few.aheadTiles);
      // Those the track reaches first, either side of it 315 units off, 3 s on.
      const soonest = ['4/11/7', '4/11/9'];
      expect(capped.built).toEqual(expect.arrayContaining(soonest));
      // Built once, and complete when the view comes to them.
      await capped.fly(100, 6);
      const shown = capped.stream.displayedTiles().map(terrainPyramidTileKey);
      for (const tile of [...soonest, key(12)]) {
        expect(shown).toContain(tile);
        expect(capped.built.filter((built) => built === tile)).toHaveLength(1);
      }
      expect(capped.stream.stats().rebuiltTiles).toBe(0);
      const [band] = capped.stream.viewCoverage([1_000]);
      expect(band?.complete).toBe(band?.tiles);
      // None at all leaves the view's own ground as it was.
      capped.stream.setBudget({ maxAheadBytes: 0 });
      await capped.fly(100, 1);
      expect(capped.stream.stats().aheadTiles).toBe(0);
      expect(capped.stream.stats().fallbackLeaves).toBe(0);
    } finally {
      free.stream.dispose();
      capped.stream.dispose();
    }
  });
  it('builds ground the track reaches before the camera selects it, then shows it finished', async () => {
    const { stream, built, fly } = rig();
    try {
      await fly(100, 2);
      const stats = stream.stats();
      expect(stats.cameraSpeed).toBeGreaterThan(50);
      expect(stats.aheadTiles).toBeGreaterThan(0);
      expect(stats.aheadReady).toBe(stats.aheadTiles);
      // 600 units of range from x = 2248 ends in tile 11; the 20 s track reaches far past it.
      const ahead = key(12);
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).not.toContain(ahead);
      expect(built).toContain(ahead);
      const builds = built.filter((tile) => tile === ahead).length;
      await fly(100, 6);
      expect(stream.displayedTiles().map(terrainPyramidTileKey)).toContain(ahead);
      expect(built.filter((tile) => tile === ahead)).toHaveLength(builds);
      const [band] = stream.viewCoverage([1_000]);
      expect(band?.complete).toBeGreaterThan(0);
      expect(band?.bare).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('follows the arc of a turn, not its tangent, when choosing what to build', async () => {
    let now = 0;
    const requested: string[] = [];
    const stream = createTerrainPyramidStream(
      grid,
      {
        async load(address) {
          requested.push(terrainPyramidTileKey(address));
          return flatTile(grid, address);
        },
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 300,
        maxSelectedTiles: 32,
        maxConcurrentLoads: 4,
        maxResidentTiles: 200,
        now: () => now,
      },
    );
    try {
      // A circle of radius 800 at 100 units per second, heading +x at the start.
      const rate = 100 / 800;
      const pose = (time: number) => {
        const heading = rate * time;
        return view(1200 + 800 * Math.sin(heading), 1200 + 800 * (1 - Math.cos(heading)), [
          Math.cos(heading),
          -0.1,
          Math.sin(heading),
        ]);
      };
      for (let step = 0; step <= 40; step++) {
        // The turn rate takes a couple of seconds to settle; judge what is asked for after that.
        if (step === 30) requested.length = 0;
        now += 100;
        stream.update(pose(step / 10));
        await stream.whenIdle();
      }
      // Twelve seconds from here the circle is near (1927, 2333), in tile 7/9, and past the first
      // quarter by then. The tangent from here would be near (2636, 1873), in tile 10/7.
      const resident = stream.residentTiles().map(terrainPyramidTileKey);
      expect(resident).toContain(terrainPyramidTileKey({ level: 4, x: 7, z: 9 }));
      expect(requested).not.toContain(terrainPyramidTileKey({ level: 4, x: 10, z: 7 }));
    } finally {
      stream.dispose();
    }
  });

  it('does nothing ahead for a resting camera, one isolated move, or when turned off', async () => {
    const resting = rig();
    const off = rig({ lookAhead: false });
    try {
      await resting.fly(0, 3);
      expect(resting.stream.stats().aheadTiles).toBe(0);
      await off.fly(100, 3);
      expect(off.stream.stats().aheadTiles).toBe(0);
      resting.stream.update(view(3000));
      await resting.stream.whenIdle();
      expect(resting.stream.stats().aheadTiles).toBe(0);
    } finally {
      resting.stream.dispose();
      off.stream.dispose();
    }
  });

  it('starts layers for where a fast camera will be, not the ground beneath it', async () => {
    const { stream, built, fly } = rig({ maxConcurrentLayerLoads: 1 });
    try {
      stream.setLayerVisible('detail', false);
      await fly(400, 2);
      built.length = 0;
      stream.setLayerVisible('detail', true);
      await stream.whenIdle();
      // At x = 2848, in tile 11. A second and a half on, the camera is in tile 13.
      expect(built[0]).toBe(key(13));
      expect(built.indexOf(key(11))).toBeGreaterThan(built.indexOf(key(13)));
    } finally {
      stream.dispose();
    }
  });

  it('finishes what is on screen before ground ahead, with a slot left free', async () => {
    const resolvers: Array<(object: THREE.Object3D) => void> = [];
    const started: string[] = [];
    const { stream, fly } = rig({
      layers: [
        {
          id: 'detail',
          category: 'human-feature',
          visible: false,
          createTile({ address }) {
            started.push(terrainPyramidTileKey(address));
            return new Promise<THREE.Object3D>((resolve) => resolvers.push(resolve));
          },
        },
      ],
      maxConcurrentLayerLoads: 3,
    });
    try {
      await fly(100, 2);
      const onScreen = new Set(stream.displayedTiles().map(terrainPyramidTileKey));
      stream.setLayerVisible('detail', true);
      while (resolvers.length > 0) {
        // Past the visible tiles only tiles ahead remain, and they leave a slot free.
        if (started.filter((tile) => onScreen.has(tile)).length === onScreen.size) {
          expect(stream.stats().loadingLayers).toBeLessThanOrEqual(2);
        }
        resolvers.shift()?.(new THREE.Group());
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      const firstAhead = started.findIndex((tile) => !onScreen.has(tile));
      expect(firstAhead).toBeGreaterThanOrEqual(onScreen.size - 1);
      expect(started.length).toBeGreaterThan(onScreen.size);
    } finally {
      for (const resolve of resolvers) resolve(new THREE.Group());
      stream.dispose();
    }
  });

  it('keeps near ground over old ground, so a loop keeps what comes round again', async () => {
    const stream = createTerrainPyramidStream(
      grid,
      { load: async (address) => flatTile(grid, address) },
      {
        maxScreenSpaceError: 1,
        viewDistance: 1,
        maxSelectedTiles: 1,
        maxConcurrentLoads: 1,
        maxResidentTiles: 4,
      },
    );
    const visit = async (x: number): Promise<void> => {
      const { direction: _direction, aspect: _aspect, ...radial } = view(x * 256 + 128);
      stream.update(radial);
      await stream.whenIdle();
    };
    try {
      // Near first, then far away, then back beside the first. Least recently used would drop
      // the first tile, the ground the camera has come back to, and keep the one it left behind.
      await visit(1);
      await visit(14);
      await visit(2);
      await visit(3);
      const resident = stream.residentTiles().map(terrainPyramidTileKey);
      expect(resident).toContain(key(1));
      expect(resident).not.toContain(key(14));
    } finally {
      stream.dispose();
    }
  });

  it('gives up tiles ahead rather than anything the camera needs', async () => {
    const { stream, fly } = rig({ maxResidentTiles: 64 });
    try {
      await fly(100, 2);
      expect(stream.stats().aheadReady).toBeGreaterThan(0);
      stream.setBudget({ maxResidentTiles: 32, maxSelectedTiles: 16 });
      await fly(100, 1);
      const stats = stream.stats();
      expect(stats.resident).toBeLessThanOrEqual(32);
      expect(stats.fallbackLeaves).toBe(0);
      expect(stream.viewCoverage([])[0]?.empty).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('stops building ahead at the limit instead of churning tiles in and out', async () => {
    const asked: string[] = [];
    const { stream, fly } = rig(
      { maxResidentTiles: 64, maxSelectedTiles: 8, viewDistance: 300 },
      {
        async load(address) {
          asked.push(terrainPyramidTileKey(address));
          return flatTile(grid, address);
        },
      },
    );
    try {
      await fly(100, 2);
      // No room for anything hidden: a tile ahead would be loaded only to be evicted, and again.
      stream.setBudget({ maxResidentBytes: 1 });
      asked.length = 0;
      await fly(100, 2);
      const loads = new Map<string, number>();
      for (const tile of asked) loads.set(tile, (loads.get(tile) ?? 0) + 1);
      expect(Math.max(0, ...loads.values())).toBeLessThanOrEqual(1);
      expect(stream.stats().fallbackLeaves).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('stops building ahead once memory gives a tile ahead up, rather than building it again', async () => {
    const asked: string[] = [];
    // A tile's layers outweigh its ground many times over, as a city's buildings do: room judged
    // when a tile's ground arrived is gone once its layers have.
    const { stream, fly } = rig(
      {
        viewDistance: 300,
        // A host's request window, as wide as Earth's: a burst of loads ahead starts at once.
        maxConcurrentLoads: 12,
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile: () =>
              new THREE.Mesh(
                new THREE.BufferGeometry().setAttribute(
                  'position',
                  new THREE.BufferAttribute(new Float32Array(3 * 2_000), 3),
                ),
              ),
          },
        ],
      },
      {
        async load(address) {
          asked.push(terrainPyramidTileKey(address));
          return flatTile(grid, address);
        },
      },
    );
    try {
      await fly(100, 2);
      // Room for the ground on screen and as much again, not for every tile ahead.
      const { displayedBytes } = stream.pressure();
      stream.setBudget({ maxResidentBytes: Math.ceil(displayedBytes * 2) });
      asked.length = 0;
      await fly(100, 8);
      const loads = new Map<string, number>();
      for (const tile of asked) loads.set(tile, (loads.get(tile) ?? 0) + 1);
      expect(Math.max(0, ...loads.values())).toBeLessThanOrEqual(1);
      expect(stream.stats().fallbackLeaves).toBe(0);
      expect(stream.viewCoverage([])[0]?.empty).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('asks once for ground past the edge of the data and does not report it', async () => {
    const errors: unknown[] = [];
    const asked: string[] = [];
    const { stream, fly } = rig(
      { onError: (error) => errors.push(error) },
      {
        async load(address) {
          asked.push(terrainPyramidTileKey(address));
          return address.x >= 12 ? undefined : flatTile(grid, address);
        },
      },
    );
    try {
      await fly(100, 3);
      expect(asked.filter((tile) => tile === key(12))).toHaveLength(1);
      expect(errors).toHaveLength(0);
    } finally {
      stream.dispose();
    }
  });
});

describe('terrain selection at altitude', () => {
  const d = descriptor({
    rootSize: 2 ** 16,
    minLevel: 4,
    maxLevel: 10,
    tileResolution: 257,
    height: { min: 0, max: 5_000 },
  });
  const options = { maxScreenSpaceError: 3.5, viewDistance: 60_000, maxSelectedTiles: 512 };
  const view = (altitude: number) => ({
    position: [2 ** 15 + 100, altitude, 2 ** 15 + 100] as [number, number, number],
    verticalFov: Math.PI / 3,
    viewportHeight: 900,
  });
  const finest = (tiles: readonly TerrainPyramidTileAddress[]): number =>
    Math.max(...tiles.map((tile) => tile.level));

  it('measures height above the ground a tile holds, not above the height range', () => {
    const ground = () => ({ min: 40, max: 60 });
    const low = selectTerrainPyramidTiles(d, view(100), { ...options, tileHeight: ground });
    const high = selectTerrainPyramidTiles(d, view(4_000), { ...options, tileHeight: ground });
    expect(finest(low.tiles)).toBeGreaterThan(finest(high.tiles));
    // The camera is inside the 0-5000 range, so without ground heights altitude changes nothing.
    const blind = selectTerrainPyramidTiles(d, view(4_000), options);
    expect(finest(blind.tiles)).toBe(finest(low.tiles));
  });

  it('lets a tile without heights use its nearest known ancestor', () => {
    // Only the root tiles are known: everything beneath them has to inherit to stay coarse.
    const tileHeight = (address: TerrainPyramidTileAddress) =>
      address.level === d.minLevel ? { min: 40, max: 60 } : undefined;
    const { tiles } = selectTerrainPyramidTiles(d, view(4_000), { ...options, tileHeight });
    expect(finest(tiles)).toBeLessThan(10);
  });

  it('lets the stream refine by the real ground once it holds the tiles', async () => {
    const stream = createTerrainPyramidStream(
      d,
      // Ground at 50 m on every tile, in the package's 0-5000 m encoding.
      { load: async (address) => flatTile(d, address, 0.01) },
      {
        ...options,
        viewDistance: 8_000,
        maxSelectedTiles: 64,
        maxSurfaceTileResolution: 3,
        initialView: view(4_000),
        maxConcurrentLoads: 8,
        maxResidentTiles: 512,
      },
    );
    try {
      await stream.whenIdle();
      // The opening selection had no ground to go on; the next one does.
      for (let update = 0; update < 3; update++) {
        stream.update(view(4_000));
        await stream.whenIdle();
      }
      expect(stream.stats().maxDisplayedLevel).toBeLessThan(10);
    } finally {
      stream.dispose();
    }
  });
});

describe('heightfield extent', () => {
  it('reports the ground it holds rather than its encoding range', () => {
    const field = new Heightfield(new Float32Array([0.1, 0.2, 0.3, 0.4]), 2, 2, {
      origin: [0, 0],
      worldSize: [10, 10],
      height: { min: 0, max: 1_000 },
    });
    const extent = field.heightExtent();
    expect(extent.min).toBeCloseTo(100);
    expect(extent.max).toBeCloseTo(400);
  });
});

describe('hidden tiles', () => {
  const d = descriptor({ maxLevel: 2 });

  async function hideParent(): Promise<ReturnType<typeof createTerrainPyramidStream>> {
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 16,
        maxConcurrentLoads: 4,
        maxResidentTiles: 32,
      },
    );
    await stream.whenIdle();
    return stream;
  }

  it('leaves the scene graph, so a cached tile costs no per-frame traversal', async () => {
    const stream = await hideParent();
    try {
      const resident = stream.residentTiles().map(terrainPyramidTileKey);
      const displayed = stream.displayedTiles().map(terrainPyramidTileKey);
      expect(resident.length).toBeGreaterThan(displayed.length);
      const attached = stream.object.children.map((child) => child.name).sort();
      expect(attached).toEqual(displayed.map((key) => `tile:${key}`).sort());
    } finally {
      stream.dispose();
    }
  });

  it('still counts their memory, and returns the same objects when shown again', async () => {
    const stream = await hideParent();
    try {
      const child = stream.object.getObjectByName('tile:2/0/0');
      expect(child).toBeDefined();
      const allocated = stream.stats().geometryBytes;
      expect(allocated).toBeGreaterThan(stream.pressure().displayedBytes * 0.5);
      // Far away and back: everything near here is hidden, then shown again untouched.
      stream.update({ ...VIEW, position: [14, 10, 14] });
      await stream.whenIdle();
      stream.update(VIEW);
      await stream.whenIdle();
      expect(stream.object.getObjectByName('tile:2/0/0')).toBe(child);
    } finally {
      stream.dispose();
    }
  });

  it('resolves world matrices while away and refreshes them on return', async () => {
    const groups: THREE.Group[] = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 16,
        maxConcurrentLoads: 4,
        maxResidentTiles: 32,
        createTileGroup() {
          const group = new THREE.Group();
          groups.push(group);
          return group;
        },
      },
    );
    const world = new THREE.Group();
    world.add(stream.object);
    try {
      await stream.whenIdle();
      // The root stays resident behind its children.
      const root = groups.find((group) => group.name === 'tile:0/0/0') as THREE.Group;
      expect(stream.object.children).not.toContain(root);
      // The floating origin moves while the tile is away.
      world.position.set(2_000, 0, 0);
      world.updateMatrix();
      world.updateMatrixWorld(true);
      // Upward walks still reach the world, as a layer preparing on a hidden tile needs.
      expect(root.parent).toBe(stream.object);
      root.updateWorldMatrix(true, false);
      expect(root.matrixWorld.elements[12]).toBeCloseTo(2_000);
      root.matrixWorld.elements[12] = 0;
      stream.setBudget({ maxSelectedTiles: 1 });
      await stream.whenIdle();
      expect(stream.object.children).toContain(root);
      world.updateMatrixWorld();
      expect(root.matrixWorld.elements[12]).toBeCloseTo(2_000);
    } finally {
      stream.dispose();
    }
  });
});

describe('terrain work at speed', () => {
  const d = descriptor({ rootSize: 4096, minLevel: 2, maxLevel: 5 });
  const view = (x: number, y = 10) => ({
    position: [x, y, 2048] as [number, number, number],
    direction: [1, -0.1, 0] as [number, number, number],
    aspect: 1.5,
    verticalFov: 1,
    viewportHeight: 720,
  });
  const options = {
    maxScreenSpaceError: 1,
    viewDistance: 1_000,
    maxSelectedTiles: 64,
    maxConcurrentLoads: 8,
    maxResidentTiles: 512,
  };
  const source = { load: async (address: TerrainPyramidTileAddress) => flatTile(d, address, 0) };

  /** A stream on the test descriptor, flown along +x at a given speed in 0.1 s steps. */
  const flight = (overrides: Partial<Parameters<typeof createTerrainPyramidStream>[2]> = {}) => {
    let now = 0;
    const camera = { x: 1_000 };
    const stream = createTerrainPyramidStream(d, source, {
      ...options,
      now: () => now,
      ...overrides,
    });
    const fly = async (speed: number, seconds: number): Promise<void> => {
      for (let step = 0; step < seconds * 10; step++) {
        now += 100;
        camera.x += speed / 10;
        stream.update(view(camera.x));
        await stream.whenIdle();
      }
    };
    const finest = () => stream.displayedTiles().filter((tile) => tile.level === 5);
    return { stream, camera, fly, finest };
  };

  it('builds levels the camera crosses too quickly only near its track, and spreads them when it slows', async () => {
    const { stream, camera, fly, finest } = flight();
    try {
      await fly(0, 1);
      expect(stream.stats().speedLevel).toBe(5);
      const atRest = finest().length;
      expect(atRest).toBeGreaterThan(20);
      // A level 5 tile is 128 across: crossed in 3.2 s at 40 per second, under the 5 s limit.
      // 60 s carries the camera past everything it built at rest, onto ground it has to build.
      await fly(40, 60);
      expect(stream.stats().speedLevel).toBe(4);
      // At 5 / (3.2 * 0.25) times the error, level 5 reaches 0.16 of the 1000 view distance from
      // the camera and the points it is predicted to reach: only the level 4 tiles (256 across)
      // beside its track refine, where at rest the whole view did.
      const fast = finest();
      expect(fast.length).toBeGreaterThan(0);
      expect(fast.length).toBeLessThan(atRest);
      for (const tile of fast) {
        const parentZ = Math.floor(tile.z / 2) * 256;
        expect(Math.max(parentZ - 2_048, 2_048 - (parentZ + 256), 0)).toBeLessThan(200);
        expect(tile.x * 128).toBeGreaterThan(camera.x - 400);
      }
      await fly(0, 8);
      expect(stream.stats().speedLevel).toBe(5);
      expect(finest().length).toBeGreaterThan(atRest * 0.8);
    } finally {
      stream.dispose();
    }
  });

  it('keeps finer ground it has built on screen when it speeds up', async () => {
    // Room for the whole view at the finest level, so only speed could coarsen anything.
    const roomy = { maxSelectedTiles: 512, maxResidentTiles: 2_048 };
    const popsMoving = async (speed: number): Promise<number> => {
      const { stream, fly, finest } = flight(roomy);
      try {
        await fly(0, 1);
        const atRest = finest().length;
        const before = stream.stats().coarsenedInView;
        await fly(speed, 120 / speed);
        // 120 into a view 1000 deep: nearly all of it is still on screen.
        expect(finest().length).toBeGreaterThan(atRest * 0.8);
        expect(stream.stats().speedLevel).toBe(speed > 25.6 ? 4 : 5);
        return stream.stats().coarsenedInView - before;
      } finally {
        stream.dispose();
      }
    };
    expect(await popsMoving(20)).toBe(0);
    expect(await popsMoving(40)).toBe(0);
  });

  it('does not let layers under way for ground the camera has left hold up new ground', async () => {
    const started: number[] = [];
    const stream = createTerrainPyramidStream(d, source, {
      ...options,
      maxConcurrentLayerLoads: 2,
      layers: [
        {
          id: 'cover',
          category: 'classification',
          createTile({ address }) {
            const west = address.x * terrainPyramidTileSize(d, address.level);
            started.push(west);
            // Ground round the first view never finishes; the rest builds at once.
            return west < 1_500 ? new Promise<THREE.Object3D>(() => {}) : new THREE.Group();
          },
        },
      ],
    });
    try {
      stream.update(view(500));
      await expect.poll(() => started.length).toBe(2);
      // Both slots are taken. Far to the east none of that ground is wanted any longer.
      stream.update(view(3_500));
      await expect.poll(() => started.some((west) => west >= 3_000)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('can build none of those levels', async () => {
    const { stream, fly } = flight({ lookAhead: { fastDetail: 0 } });
    try {
      await fly(0, 1);
      await fly(40, 60);
      expect(stream.stats().speedLevel).toBe(4);
      expect(stream.stats().maxDisplayedLevel).toBe(4);
    } finally {
      stream.dispose();
    }
  });

  it('holds a level limit against speed noise around the threshold', async () => {
    let now = 0;
    let x = 1_000;
    const stream = createTerrainPyramidStream(d, source, { ...options, now: () => now });
    try {
      const seen = new Set<number>();
      // 128 / 5 is 25.6 per second. Waver just either side of it once the limit has engaged.
      for (let step = 0; step < 120; step++) {
        now += 100;
        const speed = step < 40 ? 40 : step % 2 === 0 ? 26 : 25;
        x += speed / 10;
        stream.update(view(x));
        if (step >= 60) seen.add(stream.stats().speedLevel);
        await stream.whenIdle();
      }
      expect([...seen]).toEqual([4]);
    } finally {
      stream.dispose();
    }
  });

  it('restores detail right after a teleport, with no further updates', async () => {
    let now = 0;
    let x = 1_000;
    const stream = createTerrainPyramidStream(d, source, { ...options, now: () => now });
    try {
      for (let step = 0; step < 30; step++) {
        now += 100;
        x += 4;
        stream.update(view(x));
        await stream.whenIdle();
      }
      expect(stream.stats().speedLevel).toBe(4);
      // A jump too soon after the last update to measure as a speed, and nothing after it.
      now += 2;
      stream.update(view(3_500));
      await stream.whenIdle();
      expect(stream.stats().speedLevel).toBe(5);
      expect(stream.stats().maxDisplayedLevel).toBe(5);
    } finally {
      stream.dispose();
    }
  });

  it('restores detail for a host that stops updating when the camera stops', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let now = 0;
    let x = 1_000;
    const stream = createTerrainPyramidStream(d, source, { ...options, now: () => now });
    try {
      for (let step = 0; step < 30; step++) {
        now += 100;
        x += 4;
        stream.update(view(x));
        await vi.advanceTimersByTimeAsync(10);
      }
      expect(stream.stats().speedLevel).toBe(4);
      expect(stream.stats().cameraSpeed).toBeGreaterThan(30);
      // The camera has arrived and nothing calls update again.
      await vi.advanceTimersByTimeAsync(2_000);
      expect(stream.stats().cameraSpeed).toBe(0);
      expect(stream.stats().speedLevel).toBe(5);
      expect(stream.stats().maxDisplayedLevel).toBe(5);
    } finally {
      stream.dispose();
      vi.useRealTimers();
    }
  });

  it('can be told not to limit detail at speed', async () => {
    let now = 0;
    let x = 1_000;
    const stream = createTerrainPyramidStream(d, source, {
      ...options,
      now: () => now,
      lookAhead: { minTileSeconds: 0 },
    });
    try {
      for (let step = 0; step < 30; step++) {
        now += 100;
        x += 4;
        stream.update(view(x));
        await stream.whenIdle();
      }
      expect(stream.stats().speedLevel).toBe(5);
    } finally {
      stream.dispose();
    }
  });

  it('honors a selection level limit below the descriptor', () => {
    const { tiles } = selectTerrainPyramidTiles(d, view(2_000), {
      maxScreenSpaceError: 1,
      viewDistance: 1_000,
      maxSelectedTiles: 64,
      maxLevel: 3,
    });
    expect(Math.max(...tiles.map((tile) => tile.level))).toBe(3);
  });

  it('keeps its last refinements while a tight tile budget decides', () => {
    // A budget far below what the view asks for: the error it settles for is many times the target,
    // so only the order the budget goes in decides which ground is fine.
    const tight = { maxScreenSpaceError: 1, viewDistance: 1_000, maxSelectedTiles: 24 };
    const changed = (keep: boolean): number => {
      let previous = selectTerrainPyramidTiles(d, view(1_000), tight).tiles;
      let total = 0;
      for (let x = 1_005; x <= 1_400; x += 5) {
        const next = selectTerrainPyramidTiles(d, view(x), {
          ...tight,
          ...(keep ? { previousTiles: previous } : {}),
        }).tiles;
        const before = new Set(previous.map(terrainPyramidTileKey));
        total += next.filter((tile) => !before.has(terrainPyramidTileKey(tile))).length;
        previous = next;
      }
      return total;
    };
    expect(
      selectTerrainPyramidTiles(d, view(1_000), tight).effectiveScreenSpaceError,
    ).toBeGreaterThan(2);
    expect(changed(true)).toBeLessThan(changed(false));
  });

  it('refines a level with a raised error multiple only nearer the camera', () => {
    const select = (refineScale?: (tile: TerrainPyramidTileAddress) => number) =>
      selectTerrainPyramidTiles(d, view(2_000), {
        maxScreenSpaceError: 150,
        viewDistance: 1_000,
        maxSelectedTiles: 512,
        ...(refineScale ? { refineScale } : {}),
      }).tiles;
    // Farthest edge of a level-5 tile from the camera, along the ground.
    const reach = (tiles: TerrainPyramidTileAddress[]): number =>
      Math.max(
        ...tiles
          .filter((tile) => tile.level === 5)
          .map((tile) =>
            Math.hypot(
              Math.max(Math.abs(tile.x * 128 - 2_000), Math.abs((tile.x + 1) * 128 - 2_000)),
              Math.max(Math.abs(tile.z * 128 - 2_048), Math.abs((tile.z + 1) * 128 - 2_048)),
            ),
          ),
      );
    const plain = select();
    const scaled = select((tile) => (tile.level === 4 ? 4 : 1));
    expect(reach(scaled)).toBeLessThan(reach(plain) / 2);
    // Coarser levels refine as before, and a multiple below 1 is no multiple.
    expect(scaled.some((tile) => tile.level === 4)).toBe(true);
    expect(select(() => 0.25)).toEqual(plain);
  });

  it('builds ahead only from spare capacity on the main thread', async () => {
    let now = 0;
    let x = 1_000;
    const grid = descriptor({ rootSize: 4096, minLevel: 4, maxLevel: 4 });
    const built: string[] = [];
    let pending = 100;
    const stream = createTerrainPyramidStream(
      grid,
      { load: async (address) => flatTile(grid, address, 0) },
      {
        ...options,
        viewDistance: 600,
        now: () => now,
        admission: {
          run: async (task) => task(),
          get pending() {
            return pending;
          },
        },
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile({ address }) {
              built.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
        ],
      },
    );
    const seen = new Set<string>();
    const fly = async (seconds: number): Promise<void> => {
      for (let step = 0; step < seconds * 10; step++) {
        now += 100;
        x += 10;
        stream.update(view(x));
        for (const tile of stream.displayedTiles()) seen.add(terrainPyramidTileKey(tile));
        await stream.whenIdle();
      }
    };
    try {
      await fly(2);
      expect(stream.stats().aheadTiles).toBeGreaterThan(0);
      // Behind the backlog, only ground the camera has selected gets built.
      expect(built.filter((key) => !seen.has(key))).toEqual([]);
      pending = 0;
      await fly(1);
      expect(built.filter((key) => !seen.has(key)).length).toBeGreaterThan(0);
    } finally {
      stream.dispose();
    }
  });

  it('lets a build finish into the cache when its tile falls out of the plan', async () => {
    let finish: (object: THREE.Object3D) => void = () => {};
    let signal: AbortSignal | undefined;
    const grid = descriptor({ rootSize: 4096, minLevel: 4, maxLevel: 4 });
    const stream = createTerrainPyramidStream(
      grid,
      { load: async (address) => flatTile(grid, address, 0) },
      {
        ...options,
        viewDistance: 200,
        maxConcurrentLayerLoads: 1,
        initialView: view(1_100),
        layers: [
          {
            id: 'detail',
            category: 'human-feature',
            createTile(context) {
              signal = context.signal;
              return new Promise<THREE.Object3D>((resolve) => {
                finish = resolve;
              });
            },
          },
        ],
      },
    );
    try {
      while (signal === undefined) await new Promise((resolve) => setTimeout(resolve, 0));
      // Far away: nothing near the first view is wanted now, but its worker job is already running.
      stream.update(view(3_500));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(signal.aborted).toBe(false);
      finish(new THREE.Group());
    } finally {
      stream.dispose();
    }
  });
});

describe('focus: finishing the ground around the camera first', () => {
  const NEAR = ['2/0/0', '2/0/1', '2/1/0', '2/1/1'];

  /** Sixteen finest tiles, four of them within 3 units of the camera; buildings wait to be told. */
  function rig(
    options: Partial<Parameters<typeof createTerrainPyramidStream>[2]> = {},
    load?: (address: TerrainPyramidTileAddress) => Promise<Heightfield>,
    focus: { radius: number } | null = { radius: 3 },
  ) {
    const d = descriptor();
    const buildings = new Map<string, (object: THREE.Object3D | undefined) => void>();
    const covers: string[] = [];
    const stream = createTerrainPyramidStream(
      d,
      { load: load ?? (async (address) => flatTile(d, address)) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 32,
        maxResidentTiles: 64,
        maxConcurrentLoads: 32,
        maxConcurrentLayerLoads: 32,
        independentLayers: ['classification'],
        ...(focus === null ? {} : { focus }),
        layers: [
          {
            id: 'cover',
            category: 'classification',
            async createTile({ address }) {
              covers.push(terrainPyramidTileKey(address));
              return new THREE.Group();
            },
          },
          {
            id: 'buildings',
            category: 'human-feature',
            createTile: ({ address }) =>
              new Promise<THREE.Object3D | undefined>((resolve) =>
                buildings.set(terrainPyramidTileKey(address), resolve),
              ),
          },
        ],
        ...options,
      },
    );
    return { stream, buildings, covers };
  }

  it('starts distant buildings only once those around the camera are done, and colors the distance meanwhile', async () => {
    const { stream, buildings, covers } = rig();
    try {
      await expect.poll(() => [...buildings.keys()].sort()).toEqual(NEAR);
      // Land cover, an independent layer, is built for everything selected, and no stand-in.
      await expect.poll(() => covers.length).toBe(16);
      expect(covers.every((key) => key.startsWith('2/'))).toBe(true);
      let idle = false;
      void stream.whenIdle().then(() => {
        idle = true;
      });
      for (const key of NEAR.slice(1)) buildings.get(key)?.(new THREE.Group());
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(buildings.size).toBe(4);
      expect(stream.viewCoverage([3])[0]).toMatchObject({ tiles: 4, complete: 3 });
      buildings.get('2/0/0')?.(new THREE.Group());
      // The rest follows with the focus still set, and the view is idle only after it.
      await expect.poll(() => buildings.size).toBe(16);
      expect(stream.viewCoverage([3])[0]).toMatchObject({ tiles: 4, complete: 4 });
      expect(idle).toBe(false);
      for (const resolve of buildings.values()) resolve(new THREE.Group());
      await stream.whenIdle();
      expect(stream.viewCoverage([3]).every((band) => band.complete === band.tiles)).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('shows finished ground while a distant tile still has no heights', async () => {
    const d = descriptor();
    // Neither the far tile nor any level between it and the root, which then stands in for it.
    const late = (address: TerrainPyramidTileAddress): Promise<Heightfield> =>
      address.level === 1 || (address.level === 2 && address.x === 3 && address.z === 3)
        ? new Promise(() => {})
        : Promise.resolve(flatTile(d, address));
    for (const focus of [{ radius: 3 }, null]) {
      const { stream, buildings } = rig({}, late, focus);
      try {
        await expect.poll(() => NEAR.every((key) => buildings.has(key))).toBe(true);
        for (const key of NEAR) buildings.get(key)?.(new THREE.Group());
        const near = () => stream.viewCoverage([3])[0]?.complete;
        if (focus !== null) await expect.poll(near).toBe(4);
        else {
          // On show, the ancestor standing in for the missing tile keeps covering the others.
          await new Promise((resolve) => setTimeout(resolve, 20));
          expect(near()).toBe(0);
        }
      } finally {
        stream.dispose();
      }
    }
  });

  it('does not wait for a layer that fails', async () => {
    const { stream, buildings } = rig({
      maxRetries: 0,
      failedRetryDelayMs: 60_000,
      onError: () => {},
    });
    try {
      await expect.poll(() => buildings.size).toBe(4);
      for (const key of NEAR.slice(1)) buildings.get(key)?.(new THREE.Group());
      buildings.get('2/0/0')?.({
        get traverse(): never {
          throw new Error('broken tile');
        },
      } as unknown as THREE.Object3D);
      await expect.poll(() => buildings.size).toBe(16);
    } finally {
      stream.dispose();
    }
  });

  it('fills the whole view again when cleared, and refuses a radius that is not one', async () => {
    const { stream, buildings } = rig();
    try {
      await expect.poll(() => buildings.size).toBe(4);
      stream.setFocus(undefined);
      await expect.poll(() => buildings.size).toBe(16);
      expect(() => stream.setFocus({ radius: 0 })).toThrow(/focus radius/);
      expect(() => rig({}, undefined, { radius: Number.NaN })).toThrow(/focus radius/);
    } finally {
      stream.dispose();
    }
  });

  it('chooses tiles for where the camera is, not for how it got there', async () => {
    const d = descriptor({ rootSize: 4096, maxLevel: 6 });
    const view = (x: number, y: number) => ({
      position: [x, y, 2048] as [number, number, number],
      verticalFov: Math.PI / 3,
      viewportHeight: 800,
    });
    const settings = {
      maxScreenSpaceError: 8,
      viewDistance: 6_000,
      maxSelectedTiles: 24,
      hysteresis: 0.25,
      refinementReserve: 0.1,
    };
    let now = 0;
    const chosen = (focus: { radius: number } | undefined): string[] => {
      const stream = createTerrainPyramidStream(
        d,
        { load: () => new Promise(() => {}) },
        {
          ...settings,
          initialView: view(1248, 900),
          maxResidentTiles: 256,
          maxConcurrentLoads: 4,
          now: () => now,
          ...(focus ? { focus } : {}),
        },
      );
      // A camera being put in place: a quick slide, read as travel.
      for (let x = 1348; x <= 2048; x += 100) {
        now += 100;
        stream.update(view(x, 900));
      }
      const { selected, speedLevel } = stream.stats();
      const coverage = stream.viewCoverage([600])[0]?.tiles;
      stream.dispose();
      return [String(selected), String(speedLevel), String(coverage)];
    };
    const fresh = selectTerrainPyramidTiles(d, view(2048, 900), settings).tiles;
    const focused = chosen({ radius: 600 });
    expect(focused[0]).toBe(String(fresh.length));
    expect(focused[1]).toBe('6');
    expect(chosen(undefined)[1]).not.toBe('6');
  });
});

describe('refreshing resident layers', () => {
  // The root and its four children. A descent leaves the children on screen with the root
  // resident behind them, hidden: both states a refresh has to deal with.
  const d = descriptor({ maxLevel: 1 });
  const HIGH = { ...VIEW, position: [2, 20_000, 2] as [number, number, number] };
  const NEAR: [number, number, number, number] = [1, 1, 2, 2];
  const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
  const names = (objects: readonly THREE.Object3D[]): string[] => objects.map((o) => o.name);

  interface HeldBuild {
    key: string;
    version: number;
    signal: AbortSignal;
    /** Finish the build with this object (default: the numbered one it would have made). */
    finish(object?: THREE.Object3D): void;
  }

  /**
   * A layer whose builds are numbered per tile, `<id>:<tile>:v<n>`, so a test can tell what is
   * drawn from what replaced it. While `state.hold` accepts a tile its builds wait in `held`.
   */
  function numbered(id: string, category: TerrainPyramidTileLayer['category'] = 'human-feature') {
    const builds = new Map<string, number>();
    const held: HeldBuild[] = [];
    const disposed: THREE.Object3D[] = [];
    const state: {
      hold: boolean | ((key: string) => boolean);
      make: (key: string, version: number) => THREE.Object3D | undefined;
      onDispose?: (object: THREE.Object3D) => void;
    } = {
      hold: false,
      make(key, version) {
        const group = new THREE.Group();
        group.name = `${id}:${key}:v${version}`;
        return group;
      },
    };
    const layer: TerrainPyramidTileLayer = {
      id,
      category,
      createTile({ address, signal }) {
        const key = terrainPyramidTileKey(address);
        const version = (builds.get(key) ?? 0) + 1;
        builds.set(key, version);
        const hold = typeof state.hold === 'function' ? state.hold(key) : state.hold;
        if (!hold) return state.make(key, version);
        return new Promise<THREE.Object3D | undefined>((resolve) =>
          held.push({
            key,
            version,
            signal,
            finish: (object) => resolve(object ?? state.make(key, version)),
          }),
        );
      },
      disposeTile(object) {
        state.onDispose?.(object);
        disposed.push(object);
      },
    };
    return { layer, builds, held, disposed, state };
  }

  type StreamOptions = Parameters<typeof createTerrainPyramidStream>[2];

  function open(
    layers: TerrainPyramidTileLayer[],
    extra: Partial<StreamOptions> = {},
  ): ReturnType<typeof createTerrainPyramidStream> {
    return createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address) },
      {
        initialView: HIGH,
        maxScreenSpaceError: 1,
        viewDistance: 30_000,
        maxSelectedTiles: 8,
        maxConcurrentLoads: 4,
        maxConcurrentLayerLoads: 8,
        maxResidentTiles: 16,
        retryDelayMs: 1,
        layers,
        ...extra,
      },
    );
  }

  /** The root built and shown from far above, then its four children from close by. */
  async function descended(
    layers: TerrainPyramidTileLayer[],
    extra: Partial<StreamOptions> = {},
  ): Promise<ReturnType<typeof createTerrainPyramidStream>> {
    const stream = open(layers, extra);
    await stream.whenIdle();
    stream.update(VIEW);
    await stream.whenIdle();
    return stream;
  }

  it('replaces a layer on screen in one step, where the rectangle reaches and for the layers named', async () => {
    const detail = numbered('detail');
    const water = numbered('water', 'hydrology');
    const stream = await descended([detail.layer, water.layer]);
    try {
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(drawn(stream, 'detail:1/0/0:v1')).toBe(true);
      const neighbour = stream.object.getObjectByName('detail:1/1/0:v1');
      // What the scene held at the moment the old object was handed back.
      const atDisposal: Array<{ name: string; attached: boolean; successor: boolean }> = [];
      detail.state.onDispose = (object) =>
        atDisposal.push({
          name: object.name,
          attached: object.parent !== null,
          successor: drawn(stream, 'detail:1/0/0:v2'),
        });
      detail.state.hold = true;
      let settled = false;
      let idle = false;
      const refreshed = stream.refreshLayers({ bounds: NEAR, layers: ['detail'] }).then(() => {
        settled = true;
      });
      void stream.whenIdle().then(() => {
        idle = true;
      });
      await tick();
      await tick();
      // One build, for the one tile on screen the rectangle reaches. The root reaches it too but
      // is hidden behind its children: its layer went at once, to be built when next wanted.
      expect(detail.held.map((build) => build.key)).toEqual(['1/0/0']);
      expect(atDisposal).toEqual([{ name: 'detail:0/0/0:v1', attached: false, successor: false }]);
      expect([...water.builds.values()]).toEqual([1, 1, 1, 1, 1]);
      // Meanwhile nothing changes on screen, and nobody is told it is done.
      expect(drawn(stream, 'detail:1/0/0:v1')).toBe(true);
      expect(settled).toBe(false);
      expect(idle).toBe(false);
      expect(stream.isAreaReady(2, 2, 1)).toBe(false);
      expect(stream.isAreaReady(12, 12, 1)).toBe(true);
      expect(stream.stats()).toMatchObject({ refreshingLayers: 1, refreshedLayers: 0 });
      detail.held[0]?.finish();
      await refreshed;
      // The old object left as the new one arrived, already drawn: never both, never neither.
      expect(atDisposal[1]).toEqual({ name: 'detail:1/0/0:v1', attached: false, successor: true });
      expect(names(detail.disposed)).toEqual(['detail:0/0/0:v1', 'detail:1/0/0:v1']);
      expect(drawn(stream, 'detail:1/0/0:v2')).toBe(true);
      expect(stream.object.getObjectByName('detail:1/0/0:v1')).toBeUndefined();
      expect(stream.object.getObjectByName('detail:1/1/0:v1')).toBe(neighbour);
      expect(stream.isAreaReady(2, 2, 1)).toBe(true);
      await stream.whenIdle();
      expect(stream.stats()).toMatchObject({
        refreshingLayers: 0,
        refreshedLayers: 1,
        rebuiltLayers: 0,
      });
      // A point on the edge two tiles share reaches both of them, and no others.
      detail.state.hold = false;
      await stream.refreshLayers({ bounds: [8, 2, 8, 2], layers: ['detail'] });
      expect(Object.fromEntries(detail.builds)).toEqual({
        '0/0/0': 1,
        '1/0/0': 3,
        '1/1/0': 2,
        '1/0/1': 1,
        '1/1/1': 1,
      });
      expect(drawn(stream, 'detail:1/0/0:v3')).toBe(true);
      expect(drawn(stream, 'detail:1/1/0:v2')).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('never brings back from the warm cache what a refresh replaced', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      const refreshed = stream.refreshLayers({ bounds: [0, 0, 16, 16] });
      // The hidden root's layer is gone before the call returns.
      expect(names(detail.disposed)).toEqual(['detail:0/0/0:v1']);
      await refreshed;
      expect(stream.stats()).toMatchObject({ refreshedLayers: 4, refreshingLayers: 0 });
      // Back up: the root is shown again, with a layer made after the change.
      stream.update(HIGH);
      await stream.whenIdle();
      expect(stream.displayedTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(drawn(stream, 'detail:0/0/0:v2')).toBe(true);
      // Asked for, each of them: none is the cache losing work.
      expect(stream.stats().rebuiltLayers).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('leaves tiles coarser than minLevel as they are', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      expect(() => stream.refreshLayers({ bounds: NEAR, minLevel: -1 })).toThrow(/minLevel/);
      expect(() => stream.refreshLayers({ bounds: NEAR, minLevel: 0.5 })).toThrow(/minLevel/);
      await stream.refreshLayers({ bounds: [0, 0, 16, 16], minLevel: 1 });
      // The four children were built again; the hidden root kept the layer it had.
      expect(Object.fromEntries(detail.builds)).toEqual({
        '0/0/0': 1,
        '1/0/0': 2,
        '1/1/0': 2,
        '1/0/1': 2,
        '1/1/1': 2,
      });
      expect(names(detail.disposed)).not.toContain('detail:0/0/0:v1');
      stream.update(HIGH);
      await stream.whenIdle();
      expect(drawn(stream, 'detail:0/0/0:v1')).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('counts objects attached under a tile and detached from it without walking the tile', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      const shown = stream.object.getObjectByName('detail:1/0/0:v1') as THREE.Object3D;
      const before = stream.pressure();
      const lights = new THREE.Mesh(new THREE.BufferGeometry());
      lights.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(300), 3));
      lights.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(64), 1));
      shown.add(lights);
      expect(stream.trackObjects(shown, { attached: [lights] })).toBe(true);
      const added = 300 * 4 + 64 * 2;
      const after = stream.pressure();
      expect(after.residentBytes - before.residentBytes).toBe(added);
      expect(after.displayedBytes - before.displayedBytes).toBe(added);
      // The same as walking every tile again.
      stream.refreshMemoryUsage('all');
      expect(stream.pressure()).toMatchObject({
        residentBytes: after.residentBytes,
        displayedBytes: after.displayedBytes,
      });
      // Counted again, it is not counted twice.
      expect(stream.trackObjects(shown, { attached: [lights] })).toBe(true);
      expect(stream.pressure().residentBytes).toBe(after.residentBytes);
      expect(stream.trackObjects(lights, { detached: [lights] })).toBe(true);
      lights.removeFromParent();
      expect(stream.pressure()).toMatchObject({
        residentBytes: before.residentBytes,
        displayedBytes: before.displayedBytes,
      });
      // Nothing of the stream's: nothing counted.
      expect(stream.trackObjects(new THREE.Group(), { attached: [lights] })).toBe(false);
      expect(stream.pressure().residentBytes).toBe(before.residentBytes);
    } finally {
      stream.dispose();
    }
  });

  it('hands itself to each layer that attaches, and lets go when disposed', async () => {
    const detail = numbered('detail');
    const hosts: TerrainPyramidLayerHost[] = [];
    let detached = 0;
    detail.layer.attach = (host) => {
      hosts.push(host);
      return () => {
        detached++;
      };
    };
    const stream = await descended([detail.layer]);
    try {
      expect(hosts).toHaveLength(1);
      expect(hosts[0]?.descriptor.maxLevel).toBeGreaterThan(0);
      // What a layer that missed detail does with it: the stream's own refresh.
      await hosts[0]?.refreshLayers({ bounds: [0, 0, 16, 16], minLevel: 1 });
      expect(detail.builds.get('1/0/0')).toBe(2);
      expect(detail.builds.get('0/0/0')).toBe(1);
    } finally {
      stream.dispose();
    }
    expect(detached).toBe(1);
    stream.dispose();
    expect(detached).toBe(1);
  });

  it('starts a build under way over, and again when a second refresh overtakes the first', async () => {
    const detail = numbered('detail');
    detail.state.hold = true;
    const stream = open([detail.layer], { initialView: VIEW });
    try {
      // First builds, none finished: the four children, bare so far.
      await expect
        .poll(() => detail.held.filter((build) => build.key.startsWith('1/')).length)
        .toBe(4);
      const first = detail.held.find((build) => build.key === '1/0/0') as HeldBuild;
      await stream.refreshLayers({ bounds: NEAR });
      // Nothing was on screen to wait for, and the build made from the old state is cancelled.
      expect(first.signal.aborted).toBe(true);
      await expect.poll(() => detail.builds.get('1/0/0')).toBe(2);
      const late = new THREE.Group();
      late.name = 'late';
      first.finish(late);
      await expect.poll(() => detail.disposed).toContain(late);
      for (const build of detail.held) if (build !== first) build.finish();
      detail.state.hold = false;
      await stream.whenIdle();
      expect(drawn(stream, 'detail:1/0/0:v2')).toBe(true);
      expect(stream.object.getObjectByName('late')).toBeUndefined();

      // On screen now. Two refreshes in a row: the second cancels the first one's build, and what
      // was there stays until the second one's lands.
      detail.held.length = 0;
      detail.state.hold = true;
      const one = stream.refreshLayers({ bounds: NEAR });
      await expect.poll(() => detail.held.length).toBe(1);
      const two = stream.refreshLayers({ bounds: NEAR });
      await expect.poll(() => detail.held.length).toBe(2);
      const [overtaken, current] = detail.held as [HeldBuild, HeldBuild];
      expect(overtaken.signal.aborted).toBe(true);
      expect(current.signal.aborted).toBe(false);
      overtaken.finish();
      await expect.poll(() => names(detail.disposed)).toContain('detail:1/0/0:v3');
      expect(drawn(stream, 'detail:1/0/0:v2')).toBe(true);
      expect(stream.stats().refreshingLayers).toBe(1);
      current.finish();
      await Promise.all([one, two]);
      expect(drawn(stream, 'detail:1/0/0:v4')).toBe(true);
      expect(names(detail.disposed).filter((name) => name === 'detail:1/0/0:v2')).toHaveLength(1);
      expect(stream.stats()).toMatchObject({ refreshedLayers: 1, refreshingLayers: 0 });
    } finally {
      stream.dispose();
    }
  });

  it('lets go of a refresh whose tiles are evicted before their replacements land', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      detail.state.hold = (key) => key.startsWith('1/');
      const refreshed = stream.refreshLayers({ bounds: [0, 0, 16, 16] });
      await expect.poll(() => detail.held.length).toBe(4);
      // Up and away with no memory to spare for hidden tiles: the root takes over and the
      // children are evicted with their replacements still building.
      stream.setBudget({ maxResidentBytes: 1 });
      stream.update(HIGH);
      await refreshed;
      expect(stream.residentTiles()).toEqual([{ level: 0, x: 0, z: 0 }]);
      expect(detail.held.every((build) => build.signal.aborted)).toBe(true);
      expect(stream.stats().refreshingLayers).toBe(0);
      for (const build of detail.held) build.finish();
      // The root's first layer, each child's, and each child's late replacement: once each.
      await expect.poll(() => detail.disposed.length).toBe(9);
      expect(new Set(detail.disposed).size).toBe(9);
      expect(drawn(stream, 'detail:0/0/0:v2')).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('lets go of a refresh whose layer is hidden, and builds anew when it is shown again', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      detail.state.hold = true;
      const refreshed = stream.refreshLayers({ bounds: NEAR });
      await expect.poll(() => detail.held.length).toBe(1);
      stream.setLayerVisible('detail', false);
      await refreshed;
      expect(detail.held[0]?.signal.aborted).toBe(true);
      expect(names(detail.disposed)).toEqual(['detail:0/0/0:v1', 'detail:1/0/0:v1']);
      detail.state.hold = false;
      stream.setLayerVisible('detail', true);
      await stream.whenIdle();
      // The refreshed tile shows a build made after the change; its neighbours what they had.
      expect(drawn(stream, 'detail:1/0/0:v3')).toBe(true);
      expect(drawn(stream, 'detail:1/1/0:v1')).toBe(true);
    } finally {
      stream.dispose();
    }
  });

  it('takes a tile layer from nothing to something and back', async () => {
    const detail = numbered('detail');
    let empty = true;
    const make = detail.state.make;
    detail.state.make = (key, version) =>
      key === '1/0/0' && empty ? undefined : make(key, version);
    const stream = await descended([detail.layer]);
    try {
      expect(stream.isAreaReady(2, 2, 1)).toBe(true);
      expect(stream.object.getObjectByName('detail:1/0/0:v1')).toBeUndefined();
      empty = false;
      await stream.refreshLayers({ bounds: NEAR });
      expect(drawn(stream, 'detail:1/0/0:v2')).toBe(true);
      empty = true;
      await stream.refreshLayers({ bounds: NEAR });
      expect(stream.object.getObjectByName('detail:1/0/0:v2')).toBeUndefined();
      expect(names(detail.disposed)).toContain('detail:1/0/0:v2');
      // Built and empty: the ground there is ready, with nothing more to wait for.
      expect(stream.isAreaReady(2, 2, 1)).toBe(true);
      await stream.whenIdle();
      expect(detail.builds.get('1/0/0')).toBe(3);
      expect(stream.stats()).toMatchObject({ refreshedLayers: 2, refreshingLayers: 0 });
    } finally {
      stream.dispose();
    }
  });

  it('keeps what was there when the replacement fails, until a later attempt succeeds', async () => {
    const detail = numbered('detail');
    let failing = false;
    const make = detail.state.make;
    detail.state.make = (key, version) => {
      if (failing) throw new Error('replacement failed');
      return make(key, version);
    };
    const onError = vi.fn();
    const stream = await descended([detail.layer], {
      maxRetries: 1,
      failedRetryDelayMs: 0,
      onError,
    });
    try {
      failing = true;
      // Resolves once the retries are spent: the caller is not left waiting on a dead build.
      await stream.refreshLayers({ bounds: NEAR });
      expect(onError).toHaveBeenCalledTimes(2);
      expect(drawn(stream, 'detail:1/0/0:v1')).toBe(true);
      expect(names(detail.disposed)).toEqual(['detail:0/0/0:v1']);
      // Abandoned work does not hold the ground back, but it is still owed.
      expect(stream.isAreaReady(2, 2, 1)).toBe(true);
      expect(stream.stats()).toMatchObject({
        refreshingLayers: 1,
        refreshedLayers: 0,
        failedLayers: 1,
      });
      failing = false;
      stream.retryFailed();
      await stream.whenIdle();
      expect(drawn(stream, 'detail:1/0/0:v4')).toBe(true);
      expect(names(detail.disposed)).toEqual(['detail:0/0/0:v1', 'detail:1/0/0:v1']);
      expect(stream.stats()).toMatchObject({
        refreshingLayers: 0,
        refreshedLayers: 1,
        failedLayers: 0,
      });
    } finally {
      stream.dispose();
    }
  });

  it('keeps the bare ground hidden under cover while the cover is replaced', async () => {
    const flat = descriptor({ maxLevel: 0, skirts: false });
    // The ground's draw mask and whether cover was drawn, as each old cover was handed back.
    const handoffs: Array<{ mask: number; covered: boolean }> = [];
    let surface: THREE.Mesh | undefined;
    const stream = createTerrainPyramidStream(
      flat,
      { load: async (address) => flatTile(flat, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 1,
        maxResidentTiles: 2,
        maxConcurrentLoads: 1,
        layers: [
          {
            id: 'landcover',
            category: 'classification',
            createTile() {
              const cover = new THREE.Group();
              cover.userData[TERRAIN_COVERS_GROUND] = true;
              return cover;
            },
            disposeTile() {
              if (surface !== undefined)
                handoffs.push({
                  mask: surface.layers.mask,
                  covered: drawn(stream, 'layer:landcover:0/0/0'),
                });
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      surface = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
      expect(surface.layers.mask).toBe(0);
      const before = stream.object.getObjectByName('layer:landcover:0/0/0');
      await stream.refreshLayers({ bounds: [0, 0, 16, 16] });
      const after = stream.object.getObjectByName('layer:landcover:0/0/0');
      expect(after).not.toBe(before);
      expect(after?.visible).toBe(true);
      // Still undrawn when the old cover was handed back, with the new cover drawn over it.
      expect(handoffs).toEqual([{ mask: 0, covered: true }]);
      expect(surface.layers.mask).toBe(0);
    } finally {
      stream.dispose();
    }
  });

  it('closes the ground openings of what it replaces, and opens those of the replacement', async () => {
    // whenIdle waits for loading, not frame-budgeted cuts: a fixed clock lets each pass finish.
    const clock = vi.spyOn(performance, 'now').mockReturnValue(0);
    const flat = descriptor({ maxLevel: 0 });
    let opening = true;
    const stream = createTerrainPyramidStream(
      flat,
      { load: async (address) => flatTile(flat, address) },
      {
        initialView: VIEW,
        maxScreenSpaceError: 10_000,
        viewDistance: 100,
        maxSelectedTiles: 4,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        layers: [
          {
            id: 'cutters',
            category: 'human-feature',
            createTile() {
              const group = new THREE.Group();
              if (!opening) return group;
              const owner = new THREE.Object3D();
              setTerrainGroundCutout(owner, [
                [2, 2],
                [6, 2],
                [6, 6],
              ]);
              group.add(owner);
              return group;
            },
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      const surface = stream.object.getObjectByName('surface:0/0/0') as THREE.Mesh;
      const cut = (): boolean => surface.geometry !== terrainGroundSourceGeometry(surface);
      expect(cut()).toBe(true);
      opening = false;
      await stream.refreshLayers({ bounds: [0, 0, 16, 16] });
      expect(cut()).toBe(false);
      opening = true;
      await stream.refreshLayers({ bounds: [0, 0, 16, 16] });
      expect(cut()).toBe(true);
    } finally {
      stream.dispose();
      clock.mockRestore();
    }
  });

  it('hands back a replacement cancelled while it waits for its frame', async () => {
    const callbacks: Array<() => void> = [];
    const queue = new FrameAdmissionQueue({
      maxJobs: 8,
      schedule: (callback) => callbacks.push(callback),
    });
    const frame = async (): Promise<void> => {
      await tick();
      callbacks.shift()?.();
      await tick();
    };
    const detail = numbered('detail');
    const stream = open([detail.layer], { initialView: VIEW, admission: queue });
    try {
      for (let i = 0; i < 60 && !stream.isAreaReady(2, 2, 1); i++) await frame();
      expect(drawn(stream, 'detail:1/0/0:v1')).toBe(true);
      for (let i = 0; i < 60 && (queue.pending > 0 || callbacks.length > 0); i++) await frame();
      const one = stream.refreshLayers({ bounds: NEAR });
      // Built and waiting in the frame queue to be published; no frame runs.
      await tick();
      await tick();
      expect(queue.pending).toBeGreaterThan(0);
      expect(drawn(stream, 'detail:1/0/0:v1')).toBe(true);
      const two = stream.refreshLayers({ bounds: NEAR });
      await tick();
      // The tile still holds the object it was to replace, so only identity tells that this one
      // was never published.
      expect(names(detail.disposed).filter((name) => name.startsWith('detail:1/0/0'))).toEqual([
        'detail:1/0/0:v2',
      ]);
      for (let i = 0; i < 60 && !drawn(stream, 'detail:1/0/0:v3'); i++) await frame();
      await Promise.all([one, two]);
      expect(drawn(stream, 'detail:1/0/0:v3')).toBe(true);
      expect(names(detail.disposed).filter((name) => name.startsWith('detail:1/0/0'))).toEqual([
        'detail:1/0/0:v2',
        'detail:1/0/0:v1',
      ]);
    } finally {
      stream.dispose();
      queue.dispose();
    }
  });

  it('refuses a layer it does not have, and a rectangle that is not one', async () => {
    const detail = numbered('detail');
    const stream = await descended([detail.layer]);
    try {
      expect(() => stream.refreshLayers({ bounds: NEAR, layers: ['buildings'] })).toThrow(
        'unknown terrain pyramid tile layer "buildings"',
      );
      expect(() => stream.refreshLayers({ bounds: [0, 0, Number.NaN, 1] })).toThrow(/rectangle/);
      expect(() => stream.refreshLayers({ bounds: [2, 0, 1, 1] })).toThrow(/rectangle/);
      // Nothing was touched by the calls that threw.
      expect(detail.disposed).toEqual([]);
      expect(stream.stats().refreshingLayers).toBe(0);
    } finally {
      stream.dispose();
    }
  });
});

describe('terrain pyramid tile bounds', () => {
  it('states where each tile draws, and keeps that true as content arrives and changes size', async () => {
    const d = descriptor();
    const source: TerrainPyramidHeightSource = { load: async (address) => flatTile(d, address) };
    // A tower 40 m tall that stands 30 m outside its tile's ground.
    const towers = (): THREE.Object3D => {
      const group = new THREE.Group();
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4, 40, 4));
      tower.position.set(-30, 20, 2);
      group.add(tower);
      return group;
    };
    const stream = createTerrainPyramidStream(d, source, {
      initialView: VIEW,
      viewDistance: 100,
      maxScreenSpaceError: 10000,
      maxSelectedTiles: 4,
      maxResidentTiles: 8,
      maxConcurrentLoads: 4,
      layers: [{ id: 'towers', category: 'human-feature', createTile: towers }],
    });
    try {
      await stream.whenIdle();
      const tile = stream.object.children.find((child) => child.name === 'tile:0/0/0');
      if (tile === undefined) throw new Error('no tile');
      const size = terrainPyramidTileSize(d, 0);
      // In the stream object's frame, as a renderer culling the tile's group reads them.
      const bounds = tile.userData[RENDER_BOUNDS] as THREE.Box3;
      expect(bounds.min.x).toBeLessThanOrEqual(tile.position.x);
      expect(bounds.max.x).toBeGreaterThanOrEqual(tile.position.x + size);
      expect(bounds.max.z).toBeGreaterThanOrEqual(tile.position.z + size);
      // The tower too, though it overhangs the ground.
      expect(bounds.min.x).toBeLessThanOrEqual(tile.position.x - 32);
      expect(bounds.max.y).toBeGreaterThanOrEqual(40);
      expect(bounds.max.y).toBeLessThan(100);
      // Content that grows after publication (a landmark's next level, say) asks for new bounds.
      const layer = tile.children.find((child) => child.name.startsWith('layer:towers'));
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1, 200, 1));
      mast.position.set(0, 100, 0);
      layer?.add(mast);
      markRenderBoundsChanged(mast);
      expect(tile.userData[RENDER_BOUNDS_STALE]).toBe(true);
      stream.updateTransitions();
      expect(tile.userData[RENDER_BOUNDS_STALE]).toBeUndefined();
      expect((tile.userData[RENDER_BOUNDS] as THREE.Box3).max.y).toBeGreaterThanOrEqual(200);
    } finally {
      stream.dispose();
    }
  });
});

describe('page copies of tile geometry', () => {
  const d = descriptor({ rootSize: 4_096, maxLevel: 2, height: { min: 0, max: 1 } });
  const at = (x: number, height: number): typeof VIEW => ({
    ...VIEW,
    position: [x, height, 1_024],
  });

  function rig(kind: 'plain' | 'ground' | 'cut' = 'plain') {
    const gl = new FakeBuffers();
    const meshes = new Map<string, THREE.Mesh>();
    const layer: TerrainPyramidTileLayer = {
      id: 'detail',
      category: 'human-feature',
      createTile({ address }) {
        const size = terrainPyramidTileSize(d, address.level);
        const geometry = new THREE.PlaneGeometry(size, size, 4, 4).rotateX(-Math.PI / 2);
        geometry.translate(size / 2, 0, size / 2);
        markRecoverable(geometry);
        const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
        if (kind !== 'plain') markTerrainGroundSurface(mesh);
        meshes.set(terrainPyramidTileKey(address), mesh);
        if (kind !== 'cut') return mesh;
        const owner = new THREE.Group();
        setTerrainGroundCutout(owner, [
          [100, 100],
          [200, 100],
          [200, 200],
          [100, 200],
        ]);
        return new THREE.Group().add(mesh, owner);
      },
      disposeTile: (object) =>
        object.traverse((part) => (part as Partial<THREE.Mesh>).geometry?.dispose()),
    };
    const stream = createTerrainPyramidStream(
      d,
      { load: async (address) => flatTile(d, address, 0) },
      {
        initialView: at(200, 60),
        maxScreenSpaceError: 1,
        viewDistance: 6_000,
        maxSelectedTiles: 64,
        maxConcurrentLoads: 8,
        maxConcurrentLayerLoads: 8,
        maxResidentTiles: 128,
        lookAhead: false,
        prepareObject: async (object) => gl.prepare(object),
        layers: [layer],
        pageCopies: { near: 250, far: 400 },
      },
    );
    const position = (key: string): ArrayBufferView & ArrayLike<number> =>
      (meshes.get(key) as THREE.Mesh).geometry.getAttribute('position').array as Float32Array;
    /** Frames enough for one look over the tiles and the work it finds. */
    const frames = (ms: number): void => {
      for (let t = 0; t < ms; t += 50) {
        vi.advanceTimersByTime(50);
        stream.updateTransitions(performance.now());
      }
    };
    return { stream, gl, meshes, position, frames };
  }

  it('keeps them by the camera, gives them up elsewhere, and reads them back on approach', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { stream, gl, meshes, position, frames } = rig();
    try {
      await stream.whenIdle();
      const near = '2/0/1';
      const far = '2/3/1';
      const whole = [...position(far)];
      const bytes = stream.pressure().geometryBytes;
      frames(1_000);
      expect(position(near).length).toBe(whole.length);
      expect(position(far).length).toBe(0);
      expect(gl.reads).toBe(0);
      // Its bytes are still on the GPU, and count as they did.
      expect(stream.pressure().geometryBytes).toBe(bytes);
      stream.refreshMemoryUsage();
      expect(stream.pressure().geometryBytes).toBe(bytes);

      stream.update(at(3_900, 60));
      await stream.whenIdle();
      frames(1_000);
      expect([...position(far)]).toEqual(whole);
      expect(position(near).length).toBe(0);
      stream.refreshMemoryUsage();
      expect(stream.pressure().geometryBytes).toBe(bytes);

      // From high above nothing is near; what someone read lately stays a while longer.
      const read = (meshes.get(near) as THREE.Mesh).geometry;
      expect(recoverGeometry(read)).toBe(true);
      stream.update(at(3_900, 900));
      stream.refreshMemoryUsage();
      frames(3_000);
      expect(position(far).length).toBe(0);
      expect(position(near).length).toBe(whole.length);
      frames(12_000);
      expect(position(near).length).toBe(0);
    } finally {
      vi.useRealTimers();
      stream.dispose();
    }
  });

  it('uploads a cut no frame has drawn, so that its copy can go as well', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { stream, gl, meshes, position, frames } = rig('cut');
    try {
      await stream.whenIdle();
      const far = '2/3/1';
      const mesh = meshes.get(far) as THREE.Mesh;
      frames(1_000);
      const cut = mesh.geometry;
      expect(terrainGroundSourceGeometry(mesh)).not.toBe(cut);
      expect(position(far).length).toBeGreaterThan(0);
      frames(3_500);
      await Promise.resolve();
      await Promise.resolve();
      frames(2_000);
      expect(mesh.geometry).toBe(cut);
      expect(position(far).length).toBe(0);
      expect(terrainGroundSourceGeometry(mesh).getAttribute('position').array.length).toBe(0);
      // The ground by the camera keeps its own, cut or not.
      expect(position('2/0/1').length).toBeGreaterThan(0);
      expect(gl.reads).toBe(0);
    } finally {
      vi.useRealTimers();
      stream.dispose();
    }
  });

  it('leaves ground its copy until its cuts are made, and frees a tile it drops at once', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { stream, position, frames } = rig('ground');
    try {
      await stream.whenIdle();
      const far = '2/3/1';
      frames(2_000);
      expect(position(far).length).toBeGreaterThan(0);
      frames(3_000);
      expect(position(far).length).toBe(0);
      const near = position('2/0/1');
      const size = near.byteLength;
      expect(size).toBeGreaterThan(0);
      stream.dispose();
      expect(isReleasedArray(near)).toBe(true);
      expect(near.length).toBe(0);
      expect(geometryBufferBytes(near.buffer)).toBe(size);
      expect(stream.pressure().geometryBytes).toBe(0);
    } finally {
      vi.useRealTimers();
      stream.dispose();
    }
  });
});

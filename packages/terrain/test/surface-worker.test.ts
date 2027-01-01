import { readFileSync } from 'node:fs';
import { SMALL_CASTER } from '@bendyline/molen-client/instancing';
import { loadFontLibrary } from '@bendyline/molen-materials/text';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { terrainGroundSurfaceKind } from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { DEFAULT_ROAD_SIGN_PROFILE } from '../src/road-sign-styles';
import { terrainRouteShieldLibrarySchema } from '../src/route-shields';
import {
  createDefaultTerrainSemanticRenderer,
  disposeTerrainSemanticObject,
} from '../src/semantic-client';
import {
  deriveTerrainSemanticTilePacket,
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import {
  createTerrainSurfaceObject,
  createTerrainSurfaceRenderer,
  disposeTerrainSurfaceObject,
} from '../src/surface-client';
import {
  createTerrainSurfaceWorkerBridge,
  createTerrainSurfaceWorkerPool,
  installTerrainSurfaceWorker,
  type TerrainSurfaceWorker,
} from '../src/surface-worker';
import { expectSameAttribute } from './helpers/attributes';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [1000, 2000],
    pyramid: {
      name: 'surface-test',
      origin: [1000, 2000],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(
      new Float32Array([0, 0.2, 0.1, 0.3, 0.8, 0.4, 0.1, 0.2, 0]),
      3,
      3,
      { origin: [1000, 2000], worldSize: [200, 200], height: { min: 0, max: 20 } },
    ),
    signal: new AbortController().signal,
    sampleSourceHeight: async () => 41,
    admission: { run: async (task) => task() },
    // A callback the stream hands every layer: the bridge keeps it from the worker, which
    // cannot be sent a function.
    refinement: () => 0.5,
  };
}

function fixture() {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push(
    {
      class: 'major_road',
      subclass: 'primary',
      width: 12,
      lanes: 4,
      lines: [
        [
          [-0.1, 0.3],
          [1.1, 0.3],
        ],
      ],
    },
    {
      class: 'minor_road',
      subclass: 'residential',
      width: 8,
      lines: [
        [
          [0.3, -0.1],
          [0.3, 1.1],
        ],
      ],
    },
  );
  tile.landcover.push({
    class: 'parking',
    polygons: [
      {
        outer: [
          [0.45, 0.45],
          [1.1, 0.45],
          [1.1, 1.1],
          [0.45, 1.1],
        ],
        holes: [
          [
            [0.6, 0.6],
            [0.6, 0.73],
            [0.73, 0.73],
            [0.73, 0.6],
          ],
        ],
      },
    ],
  });
  tile.transportation.push({
    class: 'path',
    subclass: 'footway',
    width: 2.4,
    lines: [
      [
        [0.5, 0.8],
        [1, 0.8],
      ],
    ],
  });
  tile.landcover.push({ class: 'plaza', polygons: tile.landcover[0]?.polygons ?? [] });
  tile.transportation.push({
    class: 'highway',
    bridge: true,
    deckElevation: 25,
    width: 12,
    lines: [
      [
        [0, 0.9],
        [1, 0.9],
      ],
    ],
  });
  return tile;
}

function curbTile() {
  const tile = fixture();
  // Residential land all round (without footprints, built up), so the street's curb parks.
  tile.landcover.push({
    class: 'residential',
    polygons: [
      {
        outer: [
          [-0.1, -0.1],
          [1.1, -0.1],
          [1.1, 1.1],
          [-0.1, 1.1],
        ],
      },
    ],
  });
  return tile;
}

function worker() {
  const listeners = new Map<string, (event: { data?: unknown; message?: string }) => void>();
  let handler: ((event: { data?: unknown }) => void) | undefined;
  const requests: unknown[] = [];
  const replies: unknown[] = [];
  installTerrainSurfaceWorker({
    addEventListener: (_type, listener) => {
      handler = listener;
    },
    postMessage: (message, transfer) => {
      replies.push(structuredClone(message, { transfer: transfer as ArrayBuffer[] }));
    },
  });
  const bridge: TerrainSurfaceWorker = {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    removeEventListener: (type) => {
      listeners.delete(type);
    },
    postMessage: (message, transfer) => {
      requests.push(structuredClone(message, { transfer: transfer as ArrayBuffer[] }));
    },
    terminate() {},
  };
  return {
    bridge,
    requests,
    run() {
      handler?.({ data: requests.shift() });
      listeners.get('message')?.({ data: replies.shift() });
    },
    /** An exception nothing in the worker caught, or with `lost`, the worker gone. */
    fail(lost = false) {
      listeners.get('error')?.({ message: 'worker crashed', ...(lost ? { lost } : {}) });
    },
  };
}

const readFont = async (path: string) =>
  JSON.parse(
    readFileSync(new URL(`../../../content/earth/fonts/${path}`, import.meta.url), 'utf8'),
  );
const fonts = await loadFontLibrary(await readFont('catalog.json'), readFont);
describe('surface worker', () => {
  it('marks the meshes it brings back as the ground openings cut, as a direct build marks them', async () => {
    const thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const ctx = context(),
      tile = fixture();
    const pending = bridge.generate(tile, ctx, { details: { parkedCars: false } });
    thread.run();
    const built = await pending;
    const direct = createTerrainSurfaceObject(tile, ctx, { details: { parkedCars: false } });
    const kinds = (object: THREE.Object3D): Record<string, string | undefined> => {
      const found: Record<string, string | undefined> = {};
      for (const child of object.children) {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh)
          found[mesh.name] = terrainGroundSurfaceKind(mesh);
      }
      return found;
    };
    const expected = kinds(direct);
    // Roads, areas, markings and the bridge's deck are pavement that a bore or a landmark cuts.
    expect(expected['semantic:transportation']).toBe('pavement');
    expect(expected['surface:areas']).toBe('pavement');
    expect(kinds(built)).toEqual(expected);
    disposeTerrainSurfaceObject(built);
    disposeTerrainSurfaceObject(direct);
    bridge.dispose();
  });
  it('keeps night lamps and draped pools identical across the worker path, reload and daytime changes', async () => {
    const thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const ctx = context(),
      tile = fixture();
    const renderer = createTerrainSurfaceRenderer({}, bridge);
    renderer.setNightFactor(1);
    const pending = renderer.createTileAsync(tile, ctx);
    thread.run();
    const root = await pending;
    if (!root?.children[0]) throw new Error('Missing surface result');
    const scene = new THREE.Group();
    scene.add(root);
    let visited = 0;
    renderer.visitStreetLights(() => visited++);
    expect(visited).toBeGreaterThan(0);
    scene.visible = false;
    renderer.visitStreetLights(() => {
      throw Error('Hidden lamps must not illuminate');
    });
    scene.visible = true;
    const actual = root.children[0];
    const direct = createTerrainSurfaceObject(tile, ctx);
    expect(actual.userData.streetLights.length).toBeGreaterThan(0);
    expect(actual.userData.streetLights).toEqual(direct.userData.streetLights);
    const pools = actual.getObjectByName('surface:night-pools') as THREE.Mesh;
    const reference = direct.getObjectByName('surface:night-pools') as THREE.Mesh;
    expect(pools.geometry.getAttribute('position').array).toEqual(
      reference.geometry.getAttribute('position').array,
    );
    const material = pools.material as THREE.MeshBasicMaterial;
    expect(material.visible).toBe(true);
    renderer.setNightFactor(0);
    expect(material.visible).toBe(false);
    renderer.setNightFactor(1);
    expect(material.visible).toBe(true);
    const disposed = vi.spyOn(material, 'dispose');
    const replacement = renderer.setOptions({ details: { maxStreetlightsPerTile: 8 } });
    thread.run();
    await replacement;
    const replaced = root.getObjectByName('surface:night-pools') as THREE.Mesh;
    expect((replaced.material as THREE.Material).visible).toBe(true);
    expect(renderer.stats().streetlights).toBeLessThanOrEqual(8);
    renderer.dispose();
    expect(disposed).toHaveBeenCalledTimes(1);
    disposeTerrainSurfaceObject(direct);
    bridge.dispose();
  });
  it('caches route artwork and renders identical direct/worker geometry, including clear and reload', async () => {
    const shields = terrainRouteShieldLibrarySchema.parse(
      JSON.parse(
        readFileSync(
          new URL('../../../content/earth/signs/route-shields.json', import.meta.url),
          'utf8',
        ),
      ),
    );
    const tile = fixture();
    const road = tile.transportation[0];
    if (!road) throw Error('Missing road');
    road.network = 'US:WA';
    road.shieldText = '520';
    const ctx = { ...context(), origin: [0, 0] as [number, number], tileSize: 400 };
    const thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    for (const [routeShields, update] of [
      [shields, true],
      [shields, false],
      [undefined, true],
      [undefined, false],
      [shields, true],
    ] as const) {
      const options = { fonts, routeShields, details: { parkedCars: false } };
      const pending = bridge.generate(tile, ctx, options);
      const request = thread.requests[0] as {
        options: { routeShields?: unknown };
        shieldUpdate?: unknown;
      };
      expect(request.options.routeShields).toBeUndefined();
      expect(Boolean(request.shieldUpdate)).toBe(update);
      thread.run();
      const actual = await pending;
      const direct = createTerrainSurfaceObject(tile, ctx, options);
      expect(actual?.userData.roadSigns).toEqual(direct.userData.roadSigns);
      expect(
        direct.userData.roadSigns.some((s: { pattern: string }) => s.pattern === 'route-marker'),
      ).toBe(!!routeShields);
      const a = actual?.getObjectByName('surface:road-signs') as THREE.Mesh | undefined;
      const b = direct.getObjectByName('surface:road-signs') as THREE.Mesh | undefined;
      for (const name of ['position', 'normal', 'color'])
        expectSameAttribute(a?.geometry.getAttribute(name), b?.geometry.getAttribute(name), name);
      if (actual) disposeTerrainSurfaceObject(actual);
      disposeTerrainSurfaceObject(direct);
    }
    bridge.dispose();
  }, 30_000); // Rebuilds and compares route geometry through both paths, including cache reloads.
  it("sends a regional fleet once, and places cars with the fleet's own specs", async () => {
    const thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const ctx = context();
    const other = PARKED_VEHICLES.map((vehicle) => ({ ...vehicle, spec: { ...vehicle.spec } }));
    // More fleets than either side keeps, then the first again: it is sent again.
    const fleets = [PARKED_VEHICLES, PARKED_VEHICLES, other, PARKED_VEHICLES];
    for (let i = 0; i < 12; i++) fleets.push([...PARKED_VEHICLES]);
    fleets.push(PARKED_VEHICLES, PARKED_VEHICLES);
    const sent: boolean[] = [];
    let cars = 0;
    for (const parkedVehicles of fleets) {
      const pending = bridge.generate(curbTile(), ctx, {
        details: { parkedVehicles, curbParkingOccupancy: 1 },
      });
      const request = thread.requests[0] as {
        options: { details: object };
        fleet: { vehicles?: unknown };
      };
      expect(request.options.details).toEqual({ curbParkingOccupancy: 1 });
      sent.push(request.fleet.vehicles !== undefined);
      thread.run();
      const built = await pending;
      const placed = [...built.userData.vehicles, ...built.userData.curbVehicles] as {
        kind: string;
        spec: unknown;
      }[];
      cars += placed.length;
      for (const { kind, spec } of placed)
        expect(spec).toBe(parkedVehicles.find((vehicle) => vehicle.id === kind)?.spec);
      disposeTerrainSurfaceObject(built);
    }
    expect(cars).toBeGreaterThan(0);
    expect(sent).toEqual([true, false, true, false, ...Array(12).fill(true), true, false]);
    bridge.dispose();
  });
  it('spreads tiles over a pool of workers, each to the least busy', async () => {
    const threads = [worker(), worker()];
    const pool = createTerrainSurfaceWorkerPool(threads.map((thread) => thread.bridge));
    const ctx = context();
    const first = pool.generate(fixture(), ctx, { fonts });
    const second = pool.generate(fixture(), ctx, { fonts });
    // One tile each, in flight together.
    expect(threads.map((thread) => thread.requests.length)).toEqual([1, 1]);
    for (const thread of threads) thread.run();
    const [a, b] = await Promise.all([first, second]);
    expect(a?.children.length).toBeGreaterThan(0);
    expect(b?.children.length).toBe(a?.children.length);
    for (const group of [a, b]) if (group) disposeTerrainSurfaceObject(group);
    pool.dispose();
  });
  it('transfers regional geometry and metadata and honors an explicit profile over the tile resolver', async () => {
    const tile = fixture();
    const main = tile.transportation[0];
    if (!main) throw new Error('Missing road');
    main.maxspeed = '50';
    const profile = {
      ...DEFAULT_ROAD_SIGN_PROFILE,
      id: 'test-circle',
      motorwayColor: '#245a91',
      speedSign: 'circle' as const,
      inferStopSigns: false,
      drivingSide: 'left' as const,
    };
    const ctx = context(),
      thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const direct = createTerrainSurfaceObject(tile, ctx, { signProfile: profile, fonts });
    const pending = bridge.generate(tile, ctx, { signProfile: profile, fonts });
    thread.run();
    const actual = await pending;
    expect(actual?.userData.roadSigns).toEqual(direct.userData.roadSigns);
    expect(actual?.userData.trafficSignalHeads).toEqual(direct.userData.trafficSignalHeads);
    for (const name of ['surface:markings', 'surface:fixtures']) {
      const expectedMesh = direct.getObjectByName(name) as THREE.Mesh;
      const actualMesh = actual?.getObjectByName(name) as THREE.Mesh;
      if (expectedMesh?.geometry.getAttribute('position')) {
        expect(actualMesh.geometry.getAttribute('position').array).toEqual(
          expectedMesh.geometry.getAttribute('position').array,
        );
        // Welded meshes share vertices: without their index the worker's would be other triangles.
        expect(actualMesh.geometry.index?.array).toEqual(expectedMesh.geometry.index?.array);
      }
    }
    expect(
      actual?.userData.roadSigns.some(
        (s: { appearance: { id: string } }) => s.appearance.id === profile.id,
      ),
    ).toBe(true);
    const face = actual?.getObjectByName('surface:road-signs') as THREE.Mesh;
    const directFace = direct.getObjectByName('surface:road-signs') as THREE.Mesh;
    expect(face.geometry.getAttribute('position').array).toEqual(
      directFace.geometry.getAttribute('position').array,
    );
    expect(face.geometry.index?.array).toEqual(directFace.geometry.index?.array);
    expect(face.geometry.index).not.toBeNull();
    if (actual) disposeTerrainSurfaceObject(actual);
    disposeTerrainSurfaceObject(direct);
    bridge.dispose();
    const choose = vi.fn(() => profile);
    const renderer = createTerrainSurfaceRenderer(
      { signProfile: DEFAULT_ROAD_SIGN_PROFILE },
      undefined,
      undefined,
      choose,
    );
    const object = renderer.createTile(tile, ctx);
    expect(choose).not.toHaveBeenCalled();
    expect(object.children[0]?.userData.roadSigns[0]?.appearance.id).toBe(
      DEFAULT_ROAD_SIGN_PROFILE.id,
    );
    await renderer.setOptions({ fonts });
    expect(choose).toHaveBeenCalledWith(1100, 2100);
    expect(object.children[0]?.userData.roadSigns[0]?.appearance.id).toBe(profile.id);
    renderer.dispose();
  });
  it('sends fonts once and explicitly clears or replaces them', async () => {
    const thread = worker(),
      bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    for (const [library, update] of [
      [fonts, true],
      [fonts, false],
      [undefined, true],
      [undefined, false],
      [fonts, true],
    ] as const) {
      const pending = bridge.generate(fixture(), context(), { fonts: library });
      const request = thread.requests[0] as {
        options: { fonts?: unknown };
        fontUpdate?: { fonts?: unknown };
      };
      expect(request.options.fonts).toBeUndefined();
      expect(Boolean(request.fontUpdate)).toBe(update);
      thread.run();
      const object = await pending;
      if (object) disposeTerrainSurfaceObject(object);
    }
    bridge.dispose();
  });
  it('brings back curbside cars and offers the near ones, as a direct build does', async () => {
    const tile = curbTile();
    const ctx = context();
    const thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const options = {
      fonts,
      details: { parkedVehicles: PARKED_VEHICLES, curbParkingOccupancy: 1 },
    };
    const direct = createTerrainSurfaceObject(tile, ctx, options);
    const generated = bridge.generate(tile, ctx, options);
    thread.run();
    const actual = (await generated) as THREE.Group;
    const curb = direct.userData.curbVehicles as { id: string }[];
    expect(curb.length).toBeGreaterThan(0);
    expect(actual.userData.curbVehicles).toEqual(curb);
    expect(actual.userData.vehicles).toEqual(direct.userData.vehicles);
    const at: [number, number, number] = [1060, 0, 2100];
    expect(actual.userData.vehiclesNear(at)).toEqual(direct.userData.vehiclesNear(at));
    // Every car, lot or curb, is in the one instanced batch, so a car taken over hides there.
    const ids = (group: THREE.Object3D) => {
      const found: string[] = [];
      group.traverse((child) => {
        if (child.userData.vehicleIds) found.push(...(child.userData.vehicleIds as string[]));
      });
      return found.sort();
    };
    expect(ids(actual)).toEqual(ids(direct));
    expect(ids(actual)).toEqual(expect.arrayContaining(curb.map((car) => car.id)));
    bridge.dispose();
  });
  it('selects regional parking metadata before sending a serializable worker request', async () => {
    const ctx = context(),
      thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const fleet = vi.fn(() => []);
    const renderer = createTerrainSurfaceRenderer({ style: 'modern' }, bridge, fleet);
    const pending = renderer.createTileAsync?.(fixture(), ctx);
    thread.run();
    const object = await pending;
    expect(fleet).toHaveBeenCalledWith(1100, 2100);
    expect(object).toBeDefined();
    expect(renderer.stats().parkedCars).toBe(0);
    renderer.dispose();
  });
  it.each([
    'modern',
    '1910',
    'minimal',
  ] as const)('transfers exact %s surfaces, fixtures and culling bounds without detaching resident data', async (style) => {
    const tile = fixture();
    const ctx = context();
    const thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const before = ctx.heightfield.sampleHeight(1050, 2080);
    // Repeated jobs exercise shared fixture geometry after previous transfers.
    for (let repeat = 0; repeat < 2; repeat++) {
      const direct = createTerrainSurfaceObject(tile, ctx, { style, fonts });
      const generated = bridge.generate(tile, ctx, { style, fonts });
      thread.run();
      const actual = (await generated) as THREE.Group;
      expect(actual.userData).toEqual(direct.userData);
      expect(actual.children.map((child) => child.name)).toEqual(
        direct.children.map((child) => child.name),
      );
      const directMeshes: THREE.Object3D[] = [];
      direct.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) directMeshes.push(child);
      });
      const actualMeshes: THREE.Object3D[] = [];
      actual.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) actualMeshes.push(child);
      });
      for (const [index, child] of directMeshes.entries()) {
        const expected = child as THREE.Mesh;
        const mesh = actualMeshes[index] as THREE.Mesh;
        // Exact bytes, or packed bytes within a quantization step (helpers/attributes.ts).
        for (const attr of ['position', 'normal', 'color'])
          expectSameAttribute(
            mesh.geometry.getAttribute(attr),
            expected.geometry.getAttribute(attr),
            attr,
          );
        expect(mesh.castShadow).toBe(expected.castShadow);
        // What casts though the street does not, and what casts near the camera alone.
        for (const key of ['shadowCaster', SMALL_CASTER])
          expect(mesh.userData[key]).toBe(expected.userData[key]);
        expect(Object.hasOwn(mesh, 'onBeforeShadow')).toBe(
          Object.hasOwn(expected, 'onBeforeShadow'),
        );
        expect(mesh.receiveShadow).toBe(expected.receiveShadow);
        expect((mesh.material as THREE.MeshStandardMaterial).roughness).toBe(
          (expected.material as THREE.MeshStandardMaterial).roughness,
        );
        expect((mesh.material as THREE.MeshStandardMaterial).side).toBe(
          (expected.material as THREE.MeshStandardMaterial).side,
        );
        const instances = mesh as THREE.InstancedMesh;
        const expectedInstances = expected as THREE.InstancedMesh;
        if (instances.isInstancedMesh) {
          expect(instances.count).toBe(expectedInstances.count);
          expect(instances.instanceMatrix.array).toEqual(expectedInstances.instanceMatrix.array);
          expect(instances.instanceColor?.array).toEqual(expectedInstances.instanceColor?.array);
          expectedInstances.computeBoundingSphere();
          expect(instances.boundingSphere).toEqual(expectedInstances.boundingSphere);
        } else {
          expected.geometry.computeBoundingSphere();
          expect(mesh.geometry.boundingSphere).toEqual(expected.geometry.boundingSphere);
        }
      }
      expect(ctx.heightfield.sampleHeight(1050, 2080)).toBe(before);
      disposeTerrainSurfaceObject(actual);
      disposeTerrainSurfaceObject(direct);
    }
    bridge.dispose();
  });

  it('renders a derived tile from its base packet and edits as it renders the tile itself', async () => {
    const base = fixture();
    rememberTerrainSemanticTilePacket(base, packTerrainSemanticTile(base));
    // Roads a landmark replaced: the bridge dropped, the primary road split in two.
    const [primary, ...rest] = base.transportation;
    if (primary === undefined) throw new Error('fixture has no roads');
    const derived = {
      ...base,
      transportation: [
        ...primary.lines.map((line) => ({ ...primary, lines: [line] })),
        ...rest.filter((feature) => feature.bridge !== true),
      ],
    };
    deriveTerrainSemanticTilePacket(base, derived);
    const packet = terrainSemanticTilePacket(derived);
    expect(packet?.edits).toHaveLength(1);
    const ctx = context();
    const thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const direct = createTerrainSurfaceObject(derived, ctx, { style: 'modern', fonts });
    const generated = bridge.generate(derived, ctx, { style: 'modern', fonts });
    expect((thread.requests[0] as { packet?: unknown }).packet).toBeDefined();
    thread.run();
    const actual = (await generated) as THREE.Group;
    const meshes = (group: THREE.Object3D) => {
      const found: THREE.Mesh[] = [];
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) found.push(child as THREE.Mesh);
      });
      return found;
    };
    const wanted = meshes(direct);
    const got = meshes(actual);
    expect(got.map((mesh) => mesh.name)).toEqual(wanted.map((mesh) => mesh.name));
    for (const [index, expected] of wanted.entries()) {
      const mesh = got[index] as THREE.Mesh;
      for (const attr of ['position', 'normal', 'color']) {
        expectSameAttribute(
          mesh.geometry.getAttribute(attr),
          expected.geometry.getAttribute(attr),
          attr,
        );
      }
      const instances = mesh as THREE.InstancedMesh;
      if (instances.isInstancedMesh)
        expect(instances.instanceMatrix.array).toEqual(
          (expected as THREE.InstancedMesh).instanceMatrix.array,
        );
    }
    disposeTerrainSurfaceObject(actual);
    disposeTerrainSurfaceObject(direct);
    bridge.dispose();
  });

  it('drops aborted queued jobs before copying heights and settles aborts, failures and disposal', async () => {
    const ctx = context();
    const tile = fixture();
    const thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const copies = vi.spyOn(ctx.heightfield, 'copySamples');
    const activeAbort = new AbortController();
    const queuedAbort = new AbortController();
    const active = bridge.generate(tile, { ...ctx, signal: activeAbort.signal }, {});
    const queued = bridge.generate(tile, { ...ctx, signal: queuedAbort.signal }, {});
    expect(copies).toHaveBeenCalledTimes(1);
    queuedAbort.abort();
    activeAbort.abort();
    await expect(active).resolves.toBeUndefined();
    await expect(queued).resolves.toBeUndefined();
    thread.run();
    expect(copies).toHaveBeenCalledTimes(1);
    expect(thread.requests).toHaveLength(0);
    const failed = bridge.generate(tile, ctx, {});
    const failedQueued = bridge.generate(tile, ctx, {});
    thread.fail(true);
    await expect(failed).rejects.toThrow('worker crashed');
    await expect(failedQueued).rejects.toThrow('worker crashed');
    await expect(bridge.generate(tile, ctx, {})).rejects.toThrow('worker crashed');
    bridge.dispose();
    const freshThread = worker();
    const fresh = createTerrainSurfaceWorkerBridge(freshThread.bridge);
    const pending = fresh.generate(tile, ctx, {});
    const pendingQueued = fresh.generate(tile, ctx, {});
    fresh.dispose();
    await expect(pending).resolves.toBeUndefined();
    await expect(pendingQueued).resolves.toBeUndefined();
    fresh.dispose();
  });

  it('goes on after an exception nothing in the worker caught, sending again what it carried', async () => {
    const ctx = context();
    const tile = fixture();
    const thread = worker();
    const bridge = createTerrainSurfaceWorkerBridge(thread.bridge);
    const options = { fonts, details: { parkedCars: false } };
    const first = bridge.generate(tile, ctx, options);
    thread.run();
    await first;
    const failed = bridge.generate(tile, ctx, options);
    const waiting = bridge.generate(tile, ctx, options);
    expect(thread.requests.at(-1)).not.toHaveProperty('fontUpdate');
    thread.fail();
    await expect(failed).rejects.toThrow('worker crashed');
    // The next job goes at once, with the fonts: what the worker kept of the last is unknown.
    expect(thread.requests).toHaveLength(2);
    expect(thread.requests.at(-1)).toHaveProperty('fontUpdate');
    thread.run();
    thread.run();
    expect(await waiting).toBeInstanceOf(THREE.Group);
    bridge.dispose();
  });

  it('keeps stream readiness attached to the newest style and retains visible surfaces during updates', async () => {
    const thread = worker();
    const controller = createTerrainSurfaceRenderer(
      {},
      createTerrainSurfaceWorkerBridge(thread.bridge),
    );
    const renderer = createDefaultTerrainSemanticRenderer({
      surfaceRenderer: controller,
      renderBuildings: false,
      renderLandcover: false,
      renderWater: false,
    });
    let ready = false;
    const initial = Promise.resolve(renderer.createTile(fixture(), context())).then((value) => {
      ready = true;
      return value;
    });
    const older = controller.setOptions({ style: '1910' });
    const newest = controller.setOptions({ style: 'minimal' });
    thread.run();
    await Promise.resolve();
    expect(ready).toBe(false);
    expect(controller.stats()).toMatchObject({ tiles: 1, loading: 1 });
    // The cancelled intermediate revision never reached the worker.
    expect(thread.requests).toHaveLength(1);
    thread.run();
    const object = (await initial) as THREE.Group;
    await Promise.all([older, newest]);
    expect(controller.stats()).toMatchObject({ style: 'minimal', loading: 0 });
    expect(object.getObjectByName('semantic:surfaces')?.userData.surfaceStyle).toBe('minimal');
    const initialRevision = controller.stats().geometryRevision;
    expect(initialRevision).toBeGreaterThan(0);
    const oldGeometry = (object.getObjectByName('surface:areas') as THREE.Mesh).geometry;
    const disposal = vi.spyOn(oldGeometry, 'dispose');
    const modern = controller.setOptions({
      style: 'modern',
      details: { parkedVehicles: PARKED_VEHICLES },
    });
    expect(object.getObjectByName('semantic:surfaces')?.userData.surfaceStyle).toBe('minimal');
    expect(disposal).not.toHaveBeenCalled();
    expect(controller.stats().geometryRevision).toBe(initialRevision);
    thread.run();
    await modern;
    expect(disposal).toHaveBeenCalledTimes(1);
    expect(controller.stats().parkedCars).toBeGreaterThan(0);
    const replacementRevision = controller.stats().geometryRevision;
    expect(replacementRevision).toBeGreaterThan(initialRevision);
    disposeTerrainSemanticObject(object);
    expect(controller.stats().tiles).toBe(0);
    expect(controller.stats().geometryRevision).toBeGreaterThan(replacementRevision);
    controller.dispose();
  });

  it('unregisters a cancelled initial tile without publishing a placeholder or late result', async () => {
    const thread = worker();
    const controller = createTerrainSurfaceRenderer(
      {},
      createTerrainSurfaceWorkerBridge(thread.bridge),
    );
    const abort = new AbortController();
    const initial = controller.createTileAsync(fixture(), { ...context(), signal: abort.signal });
    expect(controller.stats().loading).toBe(1);
    abort.abort();
    await expect(initial).resolves.toBeUndefined();
    expect(controller.stats()).toMatchObject({ tiles: 0, loading: 0 });
    thread.run();
    expect(controller.stats().tiles).toBe(0);
    controller.dispose();
  });
});

import { PARKED_VEHICLES } from './helpers/content';

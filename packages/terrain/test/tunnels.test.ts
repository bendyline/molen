import { WalkCollision, WalkController } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import { describe, expect, it, vi } from 'vitest';
import { markTerrainGroundSurface, TerrainGroundCutoutController } from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { TERRAIN_RAIL_HEIGHT, terrainRailOffset } from '../src/rail-features';
import type { TerrainRoadGroundCorrection } from '../src/road-grading';
import {
  createEmptyTerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import { TERRAIN_TUNNEL_MESHES } from '../src/tunnel-fittings';
import type { TerrainTunnelPortalResolver } from '../src/tunnel-portal';
import {
  createTerrainTunnelObject,
  sampleTerrainTunnel,
  sampleTerrainTunnelFloor,
  setTerrainSurfacePassages,
  terrainTunnelCeiling,
  updateTerrainTunnelFittings,
  withTerrainTunnels,
} from '../src/tunnels';

/**
 * Level ground at `low`, and a hill 70 m higher from `from` to `to` meters across the tile, with
 * cliffs 5 m wide: a bore between the cliffs' feet runs under the hill on its straight grade.
 */
function plateau(low: number, from = 10, to = 190): (x: number) => number {
  return (x) => low + 70 * Math.max(0, Math.min(1, Math.min(x - from, to - x) / 5));
}
/** A tile's ground, from its height across the tile (`x` in tile meters) on a 5 m grid. */
function field(origin: [number, number], ground: (x: number) => number): Heightfield {
  const side = 41;
  const samples = new Float32Array(side * side);
  for (let row = 0; row < side; row++)
    for (let column = 0; column < side; column++)
      samples[row * side + column] = ground(column * 5) / 100;
  return new Heightfield(samples, side, side, {
    origin,
    worldSize: [200, 200],
    height: { min: 0, max: 100 },
  });
}
function context(
  x = 0,
  height = 10,
  ground: (x: number) => number = plateau(height),
): TerrainPyramidTileLayerContext {
  const origin: [number, number] = [x * 200, 0];
  const layers = [{ name: 'ground', color: '#778855', tiling: 1 }];
  return {
    address: { level: 2, x, z: 0 },
    pyramid: {
      name: 'tunnels',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 2,
      tileResolution: 5,
      height: { min: 0, max: 100 },
      layers,
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tunnels',
      origin,
      chunkSize: 200,
      gridSize: [1, 1],
      tileResolution: 5,
      height: { min: 0, max: 100 },
      layers,
    },
    origin,
    tileSize: 200,
    signal: new AbortController().signal,
    heightfield: field(origin, ground),
  };
}
function tile(start = 0.05, end = 0.95) {
  const result = createEmptyTerrainSemanticTile();
  result.transportation.push({
    class: 'highway',
    tunnel: true,
    width: 12,
    lines: [
      [
        [start, 0.5],
        [end, 0.5],
      ],
    ],
  });
  return result;
}
/** The road continuing above ground from a portal: ordinary lines along v = 0.5. */
function surfacing(result: ReturnType<typeof tile>, ...spans: Array<[number, number]>) {
  result.transportation.push({
    class: 'highway',
    width: 12,
    lines: spans.map(([from, to]) => [
      [from, 0.5],
      [to, 0.5],
    ]),
  });
  return result;
}
function ground(shape: (x: number) => number = plateau(10)) {
  const geometry = new THREE.PlaneGeometry(200, 200, 40, 40)
    .rotateX(-Math.PI / 2)
    .translate(100, 0, 100);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, shape(p.getX(i)));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  markTerrainGroundSurface(mesh);
  return mesh;
}

describe('mapped tunnels', () => {
  it('keeps collision while streaming fittings in translated tiles and releasing their buffers', () => {
    const object = new THREE.Group();
    const bore = createTerrainTunnelObject(tile(), context(), undefined, { deferFittings: true });
    bore.position.x = 500;
    object.add(bore);
    const stream = { object, trackObjects: vi.fn(() => true), refreshMemoryUsage: vi.fn() };
    const lamps = () => bore.getObjectByName(TERRAIN_TUNNEL_MESHES.lamps) as THREE.Mesh | undefined;
    const floor = () => sampleTerrainTunnel(object, 600, 12, 100)?.floor;
    const approach = (z: number, y = 12) => updateTerrainTunnelFittings(stream, [600, y, z]);
    expect(floor()).toBeCloseTo(10.32);
    approach(100, 82);
    expect(lamps()).toBeUndefined();
    approach(100);
    const light = lamps();
    expect(light).toBeDefined();
    const dispose = vi.spyOn((light as THREE.Mesh).geometry, 'dispose');
    expect(stream.trackObjects).toHaveBeenCalledTimes(1);
    approach(190);
    expect(lamps()).toBe(light);
    approach(300);
    expect(dispose).toHaveBeenCalledOnce();
    expect(lamps()).toBeUndefined();
    expect(floor()).toBeCloseTo(10.32);
    updateTerrainTunnelFittings(stream, [600, 12, 190], 25);
    expect(lamps()).toBeDefined();
    bore.visible = false;
    approach(100);
    expect(lamps()).toBeUndefined();
    expect(stream.refreshMemoryUsage).not.toHaveBeenCalled();
  });
  it('matches the eager fittings after approaching all parts of a bore', () => {
    const eager = createTerrainTunnelObject(tile(), context());
    const object = createTerrainTunnelObject(tile(), context(), undefined, { deferFittings: true });
    const stream = { object, trackObjects: () => true, refreshMemoryUsage: vi.fn() };
    for (let i = 0; i < 12; i++) updateTerrainTunnelFittings(stream, [100, 12, 100], 50);
    const counts = (root: THREE.Object3D) =>
      root.children.reduce<Record<string, number>>((n, m) => {
        if (m instanceof THREE.Mesh)
          n[m.name] = (n[m.name] ?? 0) + m.geometry.attributes.position.count;
        return n;
      }, {});
    expect(counts(object)).toEqual(counts(eager));
  });
  it('fits a modeled portal and keeps the bore lining as an asset-load fallback', () => {
    const resolvePortal: TerrainTunnelPortalResolver = () => ({
      end: 0,
      mouth: [10, 100],
      tangent: [1, 0],
      elevation: 12,
      farElevation: 10.32,
      grade: 0.02,
      width: 4,
      springHeight: 3,
      archRise: 2,
      liningLength: 8,
      transitionLength: 12,
      liningFloorWidth: 3.5,
      liningPlacement: 'test-portal',
    });
    for (const resident of [true, false]) {
      const root = new THREE.Group();
      const object = createTerrainTunnelObject(tile(), context(), undefined, {
        portalAt: resolvePortal,
        liningIsVisible: (id) => id === 'test-portal' && resident,
      });
      root.add(object);
      root.updateMatrixWorld(true);
      // The mouth at the model's place and grade, and the far portal at its own floor.
      expect(sampleTerrainTunnel(root, 14, 13, 100)?.floor).toBeCloseTo(12.08);
      expect(sampleTerrainTunnel(root, 189, 11, 100)?.floor).toBeCloseTo(10.33, 1);
      // The bore keeps its own cross-section through the entrance: its 12 m width, not the arch's.
      expect(sampleTerrainTunnel(root, 14, 13, 105.5)).toBeDefined();
      expect(sampleTerrainTunnel(root, 14, 13, 106.5)).toBeUndefined();
      const lining = object.getObjectByName('semantic:tunnels');
      if (!lining) throw new Error('Missing tunnel surfaces');
      const sideways = new THREE.Raycaster(
        new THREE.Vector3(14, 14, 100),
        new THREE.Vector3(0, 0, 1),
      );
      expect(sideways.intersectObject(lining).length > 0).toBe(!resident);
      sideways.ray.origin.x = 44;
      expect(sideways.intersectObject(lining).length).toBeGreaterThan(0);
    }
  });

  it.each([
    false,
    true,
  ])('walks through a hill and out both portals (covered terrain=%s)', (covered) => {
    const root = new THREE.Group(),
      surface = ground();
    root.add(surface, createTerrainTunnelObject(tile(), context()));
    // The above-ground road meets each portal at the same pavement lift as the bore.
    for (const x of [5, 195]) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 12).rotateX(-Math.PI / 2));
      road.position.set(x, 10.32, 100);
      root.add(road);
    }
    if (covered) {
      // Full landcover replaces the DEM visually. Only the cover receives portal cuts;
      // the hidden original grid must not remain an invisible collision wall.
      surface.layers.disableAll();
      const cover = ground();
      cover.name = 'semantic:landcover';
      root.add(cover);
    }
    const cuts = new TerrainGroundCutoutController();
    cuts.update(root);
    const collision = new WalkCollision(),
      walker = new WalkController();
    const surfaceHeight = plateau(10);
    const supportHeight = (x: number, z: number): number =>
      sampleTerrainTunnel(root, x, walker.feet.y, z)?.floor ?? surfaceHeight(x);
    walker.reset(5, 100);
    collision.update(root, walker.feet.x, walker.feet.z);
    expect(walker.place(collision, surfaceHeight)).toBe(true);
    const move = (target: number, forward: number): void => {
      for (let frame = 0; frame < 3200 && (target - walker.feet.x) * forward > 0; frame++) {
        collision.update(root, walker.feet.x, walker.feet.z);
        walker.update(
          1 / 60,
          { forward, right: 0, yaw: 0, sprint: true, jump: false },
          collision,
          supportHeight,
        );
        expect(walker.feet.y).toBeGreaterThan(9.9);
        expect(walker.feet.y).toBeLessThan(10.5);
        expect(walker.waitingForTerrain).toBe(false);
      }
      expect(walker.feet.x).toBeCloseTo(target, 0);
    };
    move(195, 1);
    move(5, -1);
    // Above-ground placement must still land on the hill, not in the bore below it.
    walker.reset(100, 100);
    collision.update(root, walker.feet.x, walker.feet.z);
    expect(walker.place(collision, surfaceHeight)).toBe(true);
    expect(walker.feet.y).toBeCloseTo(80.02);
    walker.update(
      1 / 60,
      { forward: 0, right: 0, yaw: 0, sprint: false, jump: false },
      collision,
      supportHeight,
    );
    expect(walker.feet.y).toBeCloseTo(80, 1);
    collision.clear();
    cuts.dispose();
  });

  it('opens portals through slope triangles while retaining the hill and solid lining', () => {
    const ctx = context(),
      root = new THREE.Group(),
      surface = ground();
    root.add(surface, createTerrainTunnelObject(tile(), ctx));
    const original = surface.geometry;
    const cuts = new TerrainGroundCutoutController();
    cuts.update(root);
    root.updateMatrixWorld(true);
    // The original DEM blocks this horizontal flight. The opened bore does not.
    const ray = new THREE.Raycaster(
      new THREE.Vector3(5, 13, 100),
      new THREE.Vector3(1, 0, 0),
      0,
      190,
    );
    expect(ray.intersectObject(root, true)).toHaveLength(0);
    const down = new THREE.Raycaster(new THREE.Vector3(100, 200, 100), new THREE.Vector3(0, -1, 0));
    expect(down.intersectObject(surface)[0]?.point.y).toBeCloseTo(80);
    // The lining is what is solid; lamps and the light they throw hang just inside it.
    const lining = root.getObjectByName('semantic:tunnels');
    if (!lining) throw new Error('Missing tunnel lining');
    const wall = new THREE.Raycaster(new THREE.Vector3(100, 13, 100), new THREE.Vector3(0, 0, 1));
    expect(wall.intersectObject(lining)[0]?.distance).toBeCloseTo(6);
    const roof = new THREE.Raycaster(new THREE.Vector3(100, 13, 100), new THREE.Vector3(0, 1, 0));
    expect(roof.intersectObject(lining)[0]?.point.y).toBeCloseTo(16.82);
    const collision = new WalkCollision();
    collision.update(root, 100, 100, 13);
    const support = collision.octree.rayIntersect(
      new THREE.Ray(
        new THREE.Vector3(100 - collision.origin.x, 13, 100 - collision.origin.z),
        new THREE.Vector3(0, -1, 0),
      ),
    );
    if (!support) throw new Error('Tunnel floor must support a walker');
    expect(support.position.y).toBeCloseTo(10.32);
    const contact = collision.octree.capsuleIntersect(
      new Capsule(
        new THREE.Vector3(100 - collision.origin.x, 11, 94.1 - collision.origin.z),
        new THREE.Vector3(100 - collision.origin.x, 12, 94.1 - collision.origin.z),
        0.3,
      ),
    );
    if (!contact) throw new Error('Tunnel wall must collide with a walker');
    expect(contact.normal.z).toBeGreaterThan(0.9);
    collision.clear();
    cuts.dispose();
    expect(surface.geometry).toBe(original);
  });

  it('bounds the floors a bore answers over a footprint, for an aircraft high above it', () => {
    const root = new THREE.Group(),
      tileGroup = new THREE.Group();
    tileGroup.position.set(400, 0, 0);
    tileGroup.add(createTerrainTunnelObject(tile(), context()));
    root.add(tileGroup);
    root.updateMatrixWorld(true);
    let inside = 0;
    for (let x = 400; x <= 600; x += 7)
      for (let y = 0; y <= 30; y += 1.5) {
        const floor = sampleTerrainTunnel(root, x, y, 100)?.floor;
        if (floor === undefined) continue;
        inside++;
        expect(floor).toBeLessThanOrEqual(
          terrainTunnelCeiling(root, x - 2, 98, x + 2, 102) as number,
        );
      }
    expect(inside).toBeGreaterThan(100);
    // Beside the bore, no floor at all; and one placed by more than a translation is not bounded.
    expect(terrainTunnelCeiling(root, 400, 150, 600, 160)).toBe(Number.NEGATIVE_INFINITY);
    const turned = new THREE.Group();
    turned.rotation.y = 0.1;
    turned.add(createTerrainTunnelObject(tile(), context()));
    root.add(turned);
    root.updateMatrixWorld(true);
    expect(terrainTunnelCeiling(root, 0, 0, 10, 10)).toBeUndefined();
  });

  it('queries only visible interiors, preserves the surface above a bore and follows origin rebasing', () => {
    const root = new THREE.Group(),
      bore = createTerrainTunnelObject(tile(), context());
    root.add(bore);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.ceiling).toBeCloseTo(16.82);
    expect(sampleTerrainTunnel(root, 100, 90, 100)).toBeUndefined();
    expect(sampleTerrainTunnel(root, 100, 13, 108)).toBeUndefined();
    root.position.set(-1_000_000, -40, 2_000_000);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
    bore.visible = false;
    expect(sampleTerrainTunnel(root, 100, 13, 100)).toBeUndefined();
    // Under a translated tile group, as in a stream; and under a turned one, via its matrices.
    const placed = new THREE.Group(),
      tileGroup = new THREE.Group(),
      inner = createTerrainTunnelObject(tile(), context());
    tileGroup.position.set(500, 2, 300);
    tileGroup.add(inner);
    placed.add(tileGroup);
    expect(sampleTerrainTunnel(placed, 600, 15, 400)?.floor).toBeCloseTo(12.32);
    expect(sampleTerrainTunnel(placed, 100, 13, 100)).toBeUndefined();
    const turned = new THREE.Group(),
      spun = new THREE.Group(),
      other = createTerrainTunnelObject(tile(), context());
    spun.rotation.y = Math.PI;
    spun.add(other);
    turned.add(spun);
    expect(sampleTerrainTunnel(turned, -100, 13, -100)?.floor).toBeCloseTo(10.32);
  });

  it('answers the same for a root asked thousands of times while bores come, move out and go', () => {
    // A stream as an aircraft's ground probes see it: tiles at fixed translations under one root.
    const root = new THREE.Group();
    const place = (x: number): { layer: THREE.Group; bore: THREE.Group } => {
      const layer = new THREE.Group(),
        bore = createTerrainTunnelObject(tile(), context());
      layer.position.set(x, 0, 0);
      layer.add(bore);
      return { layer, bore };
    };
    const first = place(0);
    root.add(first.layer);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
    // Elsewhere: its place is known now, and the answer does not depend on having looked.
    for (let i = 0; i < 2000; i++)
      expect(sampleTerrainTunnel(root, 900 + i, 13, 100)).toBeUndefined();
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
    // A bore prepared before the root was first asked, attached after: found at once.
    const second = place(400);
    expect(sampleTerrainTunnel(root, 500, 13, 100)).toBeUndefined();
    root.add(second.layer);
    expect(sampleTerrainTunnel(root, 500, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
    // One made after many questions is found too.
    const third = place(800);
    root.add(third.layer);
    expect(sampleTerrainTunnel(root, 900, 13, 100)?.floor).toBeCloseTo(10.32);
    // An evicted tile keeps its known place but no longer answers; nor does a hidden one.
    root.remove(first.layer);
    expect(sampleTerrainTunnel(root, 100, 13, 100)).toBeUndefined();
    second.layer.visible = false;
    expect(sampleTerrainTunnel(root, 500, 13, 100)).toBeUndefined();
    second.layer.visible = true;
    expect(sampleTerrainTunnel(root, 500, 13, 100)?.floor).toBeCloseTo(10.32);
    // Another root sees none of them where this one placed them.
    const other = new THREE.Group();
    expect(sampleTerrainTunnel(other, 900, 13, 100)).toBeUndefined();
    expect(sampleTerrainTunnel(root, 900, 13, 100)?.floor).toBeCloseTo(10.32);
  });

  it('joins buffered neighboring fragments before grading; the same seam has the same floor', async () => {
    const left = surfacing(tile(0.1, 1.015625), [0, 0.1]),
      right = surfacing(tile(-0.015625, 0.9), [0.9, 1]);
    const source = {
      load: vi.fn(async (address: { x: number; z: number }) =>
        address.z ? undefined : address.x === 0 ? left : address.x === 1 ? right : undefined,
      ),
    };
    // A ridge over the seam: the bore rises from its western portal to its eastern one under it.
    const ridge = (x: number) =>
      x
        ? (lx: number) => 20 + 70 * Math.max(0, Math.min(1, (180 - lx) / 5))
        : (lx: number) => 10 + 70 * Math.max(0, Math.min(1, (lx - 20) / 5));
    const heights = {
      load: vi.fn(
        async (address: { x: number }) =>
          context(address.x, address.x ? 20 : 10, ridge(address.x)).heightfield,
      ),
    };
    const dispose = vi.fn();
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group(), disposeTile: dispose },
      source,
      heights,
      2,
    );
    const roots: THREE.Group[] = [];
    for (const x of [0, 1]) {
      const ctx = context(x, x ? 20 : 10, ridge(x)),
        root = new THREE.Group();
      const object = await renderer.createTile(x ? right : left, ctx);
      if (!object) throw new Error('missing tunnel');
      object.position.set(ctx.origin[0], 0, ctx.origin[1]);
      root.add(object);
      roots.push(root);
      expect(sampleTerrainTunnel(root, 200, 17, 100)?.floor).toBeCloseTo(15.32);
      expect(sampleTerrainTunnel(root, 200, 17, 100)?.ceiling).toBeCloseTo(21.82);
      renderer.disposeTile?.(object);
      expect(sampleTerrainTunnel(root, 200, 17, 100)).toBeUndefined();
    }
    expect(dispose).toHaveBeenCalledTimes(2);
    expect(left.transportation[0]?.lines[0]?.at(-1)?.[0]).toBe(1.015625);
  });

  it('reads the ground through a correction alike in every tile a bore crosses', async () => {
    const left = surfacing(tile(0.1, 1.015625), [0, 0.1]),
      right = surfacing(tile(-0.015625, 0.9), [0.9, 1]);
    const source = {
      load: async (address: { x: number; z: number }) =>
        address.z ? undefined : address.x === 0 ? left : address.x === 1 ? right : undefined,
    };
    const heights = {
      load: async (address: { x: number }) => context(address.x, address.x ? 20 : 10).heightfield,
    };
    /** The floor each of the two tiles draws where they meet. */
    const floors = async (correctReferenceGround?: TerrainRoadGroundCorrection) => {
      const renderer = withTerrainTunnels(
        { createTile: () => new THREE.Group() },
        source,
        heights,
        2,
        correctReferenceGround ? { correctReferenceGround } : {},
      );
      const result: (number | undefined)[] = [];
      for (const x of [0, 1]) {
        // Each tile's own field differs from the source: neither is read for the bore.
        const ctx = context(x, x ? 36 : 44);
        const root = new THREE.Group();
        const object = await renderer.createTile(x ? right : left, ctx);
        if (!object) throw new Error('missing tunnel');
        object.position.set(ctx.origin[0], 0, ctx.origin[1]);
        root.add(object);
        result.push(sampleTerrainTunnelFloor(root, 200, 100));
        renderer.disposeTile?.(object);
      }
      return result;
    };
    const plain = await floors();
    // A repaired surface around the west portal, 6 m over the provider's.
    const corrected = await floors((_pyramid, [x]) =>
      x < 30 ? (_x, _z, height) => height + 6 : undefined,
    );
    expect(plain[0]).toBeDefined();
    expect(plain[1]).toBeCloseTo(plain[0] as number);
    expect(corrected[0]).toBeDefined();
    expect(corrected[1]).toBeCloseTo(corrected[0] as number);
    expect(Math.abs((corrected[0] as number) - (plain[0] as number))).toBeGreaterThan(1);
    // A host may read its corrections as they are needed: the bore waits for them.
    const read = await floors(async (_pyramid, [x]) =>
      x < 30 ? (_x, _z, height) => height + 6 : undefined,
    );
    expect(read).toEqual(corrected);
  });

  it('omits incomplete clipped routes and leaves non-tunnel tiles on the ordinary renderer', async () => {
    const inner = { createTile: vi.fn(() => new THREE.Group()) };
    const source = { load: vi.fn(async () => undefined) };
    const heights = { load: vi.fn(async () => undefined) };
    const renderer = withTerrainTunnels(inner, source, heights, 2);
    const ordinary = createEmptyTerrainSemanticTile();
    await renderer.createTile(ordinary, context());
    expect(source.load).not.toHaveBeenCalled();
    const incomplete = await renderer.createTile(tile(0.1, 1.015625), context());
    expect(incomplete?.getObjectByName('semantic:tunnels')).toBeUndefined();
    expect(heights.load).not.toHaveBeenCalled();
  });

  it('grades only between portals where the route surfaces, not at gaps between buried fragments', async () => {
    const inner = { createTile: vi.fn(() => new THREE.Group()) };
    const heights = { load: vi.fn(async () => undefined) };
    const renderer = withTerrainTunnels(inner, { load: vi.fn(async () => undefined) }, heights, 2);
    // Both ends lie inside the tile, but no ordinary road continues from them.
    const hill = context(0, 10, plateau(10, 20, 180));
    const buried = await renderer.createTile(tile(0.1, 0.9), hill);
    expect(buried?.getObjectByName('terrain:tunnels')?.children).toHaveLength(0);
    // The same bore whose road surfaces at each end is graded between those portals.
    const portals = await renderer.createTile(surfacing(tile(0.1, 0.9), [0, 0.1], [0.9, 1]), hill);
    const root = new THREE.Group();
    if (portals) root.add(portals);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
  });

  /** A tunnel line under the hill, and the roads that surface from its portals. */
  function forked(lines: [number, number][][], roads: [number, number][][]) {
    const result = createEmptyTerrainSemanticTile();
    for (const line of lines)
      result.transportation.push({ class: 'highway', tunnel: true, width: 12, lines: [line] });
    for (const line of roads)
      result.transportation.push({ class: 'highway', width: 12, lines: [line] });
    return result;
  }
  async function buildForked(lines: [number, number][][], roads: [number, number][][]) {
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      { load: async () => undefined },
      { load: async () => undefined },
      2,
    );
    const built = await renderer.createTile(
      forked(lines, roads),
      context(0, 10, plateau(10, 20, 180)),
    );
    const root = new THREE.Group();
    if (built) root.add(built);
    root.updateMatrixWorld(true);
    return root;
  }
  /** Highest point of the lining within `reach` of X/Z. */
  function highestNear(root: THREE.Object3D, x: number, z: number, reach: number): number {
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining) as THREE.Mesh;
    const position = lining.geometry.getAttribute('position');
    let top = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < position.count; i++)
      if (Math.hypot(position.getX(i) - x, position.getZ(i) - z) < reach)
        top = Math.max(top, position.getY(i));
    return top;
  }
  const roads: [number, number][][] = [
    [
      [0, 0.5],
      [0.1, 0.5],
    ],
    [
      [0.9, 0.5],
      [1, 0.5],
    ],
    [
      [0.9, 0.8],
      [1, 0.8],
    ],
  ];

  it('builds every bore of a tunnel that forks inside the hill, its floors meeting at the fork', async () => {
    // The main line from x 20 to 180, a branch leaving it at x 100 for a portal at (180, 160).
    const root = await buildForked(
      [
        [
          [0.1, 0.5],
          [0.5, 0.5],
        ],
        [
          [0.5, 0.5],
          [0.9, 0.5],
        ],
        [
          [0.5, 0.5],
          [0.9, 0.8],
        ],
      ],
      roads,
    );
    // Every bore is there, under the hill on the straight grade between portals at 10 m.
    expect(sampleTerrainTunnel(root, 60, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 130)?.floor).toBeCloseTo(10.32);
    // They meet at one floor at the fork, a road's clear height under one roof.
    for (const [x, z] of [
      [97, 100],
      [103, 100],
      [102.4, 101.8],
    ] as const)
      expect(sampleTerrainTunnelFloor(root, x, z)).toBeCloseTo(10.32, 1);
    // No portal's face stands over the fork, 70 m under the hilltop.
    expect(highestNear(root, 100, 100, 14)).toBeLessThan(10.32 + 6.5 + 0.5);
  });

  it('builds a branch that leaves a line running straight on through the fork', async () => {
    const root = await buildForked(
      [
        [
          [0.1, 0.5],
          [0.5, 0.5],
          [0.9, 0.5],
        ],
        [
          [0.5, 0.5],
          [0.9, 0.8],
        ],
      ],
      roads,
    );
    expect(sampleTerrainTunnel(root, 60, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 130)?.floor).toBeCloseTo(10.32);
    expect(highestNear(root, 100, 100, 14)).toBeLessThan(10.32 + 6.5 + 0.5);
  });

  it('leaves out a branch with no way out, and keeps the line it leaves', async () => {
    // The branch stops inside the hill at (160, 145), with no road from it.
    const root = await buildForked(
      [
        [
          [0.1, 0.5],
          [0.5, 0.5],
        ],
        [
          [0.5, 0.5],
          [0.9, 0.5],
        ],
        [
          [0.5, 0.5],
          [0.8, 0.725],
        ],
      ],
      roads.slice(0, 2),
    );
    expect(sampleTerrainTunnel(root, 60, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 130)).toBeUndefined();
    // The two halves of the line meet as one bore: no face across it where the branch would leave.
    expect(highestNear(root, 100, 100, 14)).toBeLessThan(10.32 + 6.5 + 0.5);
  });

  it('builds a branch that ends partway along another tunnel, where they share no vertex', async () => {
    // Forty centimeters off the main line's one segment: what is left of a shared vertex that a
    // tile's simplified lines dropped.
    const root = await buildForked(
      [
        [
          [0.1, 0.5],
          [0.9, 0.5],
        ],
        [
          [0.5, 0.502],
          [0.9, 0.8],
        ],
      ],
      roads,
    );
    expect(sampleTerrainTunnel(root, 60, 13, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 140, 13, 130.12)?.floor).toBeCloseTo(10.32);
  });

  it('puts a fork at one floor in both tiles, though a branch passes only one of them', async () => {
    // The main line crosses the seam at x 200, 20 m short of a fork; the branch there climbs to
    // a portal 60 m on that stands 25 m higher, and holds the fork's floor up.
    const main: TerrainTransportationFeature = {
      class: 'highway',
      tunnel: true,
      width: 12,
      lines: [],
    };
    const left = createEmptyTerrainSemanticTile(),
      right = createEmptyTerrainSemanticTile();
    left.transportation.push(
      {
        ...main,
        lines: [
          [
            [0.1, 0.5],
            [1.02, 0.5],
          ],
        ],
      },
      {
        class: 'highway',
        width: 12,
        lines: [
          [
            [0, 0.5],
            [0.1, 0.5],
          ],
        ],
      },
    );
    right.transportation.push(
      {
        ...main,
        lines: [
          [
            [-0.02, 0.5],
            [0.1, 0.5],
          ],
          [
            [0.1, 0.5],
            [0.9, 0.5],
          ],
          [
            [0.1, 0.5],
            [0.1, 0.8],
          ],
        ],
      },
      {
        class: 'highway',
        width: 12,
        lines: [
          [
            [0.9, 0.5],
            [1, 0.5],
          ],
          [
            [0.1, 0.8],
            [0.1, 1],
          ],
        ],
      },
    );
    // Level at 10 m but for the hill, and for a shelf at 35 m where the branch comes out.
    const shape = (x: number) => (lx: number) => {
      const at = x * 200 + lx;
      if (at > 215 && at < 225) return 35;
      return 10 + 70 * Math.max(0, Math.min(1, Math.min(at - 20, 380 - at) / 5));
    };
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      {
        load: async ({ x, z }) => (z ? undefined : x === 0 ? left : x === 1 ? right : undefined),
      },
      { load: async ({ x }) => context(x, 10, shape(x)).heightfield },
      2,
    );
    const floors: number[] = [];
    for (const x of [0, 1]) {
      const ctx = context(x, 10, shape(x));
      const built = await renderer.createTile(x ? right : left, ctx);
      if (!built) throw new Error('missing tunnel');
      built.position.set(ctx.origin[0], 0, ctx.origin[1]);
      const root = new THREE.Group().add(built);
      floors.push(sampleTerrainTunnelFloor(root, 200, 100) as number);
      renderer.disposeTile?.(built);
    }
    expect(floors[0]).toBeCloseTo(floors[1] as number, 5);
    // Held up by the branch, well over the straight grade between the main line's portals.
    expect(floors[0]).toBeGreaterThan(15);
  });

  it('draws each way of a tunnel at its own width, along one floor', async () => {
    const result = createEmptyTerrainSemanticTile();
    const way = (
      width: number,
      line: [number, number][],
      bored = true,
    ): TerrainTransportationFeature => ({
      class: 'highway',
      width,
      ...(bored ? { tunnel: true } : {}),
      lines: [line],
    });
    result.transportation.push(
      way(12, [
        [0.1, 0.5],
        [0.5, 0.5],
      ]),
      way(6, [
        [0.5, 0.5],
        [0.9, 0.5],
      ]),
      way(
        12,
        [
          [0, 0.5],
          [0.1, 0.5],
        ],
        false,
      ),
      way(
        6,
        [
          [0.9, 0.5],
          [1, 0.5],
        ],
        false,
      ),
    );
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      { load: async () => undefined },
      { load: async () => undefined },
      2,
    );
    const built = await renderer.createTile(result, context(0, 10, plateau(10, 20, 180)));
    if (!built) throw new Error('missing tunnel');
    const root = new THREE.Group().add(built);
    for (const x of [60, 140])
      expect(sampleTerrainTunnel(root, x, 12, 100)?.floor).toBeCloseTo(10.32);
    expect(sampleTerrainTunnel(root, 60, 12, 104.5)).toBeDefined();
    expect(sampleTerrainTunnel(root, 140, 12, 102.5)).toBeDefined();
    expect(sampleTerrainTunnel(root, 140, 12, 104.5)).toBeUndefined();
  });

  it('builds a trough whose road ends in it', async () => {
    const result = tile(0.3, 0.9);
    const bored = result.transportation[0] as TerrainTransportationFeature;
    result.transportation.push({
      ...bored,
      tunnelOpen: true,
      lines: [
        [
          [0.2, 0.5],
          [0.3, 0.5],
        ],
      ],
    });
    surfacing(result, [0.9, 1]);
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      { load: async () => undefined },
      { load: async () => undefined },
      2,
    );
    const built = await renderer.createTile(result, context(0, 10, plateau(10, 60, 180)));
    if (!built) throw new Error('missing tunnel');
    const root = new THREE.Group().add(built);
    expect(sampleTerrainTunnelFloor(root, 50, 100)).toBeCloseTo(10.32);
    expect(sampleTerrainTunnelFloor(root, 100, 100)).toBeCloseTo(10.32);
  });

  /** The ground a tile draws where road grading has moved it off the map's, on a 5 m grid. */
  function graded(shape: (x: number, z: number) => number): TerrainPyramidTileLayerContext {
    const side = 41;
    const samples = new Float32Array(side * side);
    for (let row = 0; row < side; row++)
      for (let column = 0; column < side; column++)
        samples[row * side + column] = shape(column * 5, row * 5) / 100;
    return {
      ...context(),
      heightfield: new Heightfield(samples, side, side, {
        origin: [0, 0],
        worldSize: [200, 200],
        height: { min: 0, max: 100 },
      }),
    };
  }
  const mapped = plateau(10);
  const built = (
    source: ReturnType<typeof tile>,
    drawn: (x: number, z: number) => number,
    options: Parameters<typeof createTerrainTunnelObject>[3] = {},
  ): ((x: number, z?: number) => number) => {
    const root = new THREE.Group().add(
      createTerrainTunnelObject(source, graded(drawn), (x) => mapped(x), options),
    );
    return (x, z = 100) => sampleTerrainTunnelFloor(root, x, z) as number;
  };

  it('lands a bore on the road drawn at its mouth, and eases onto its own floor inside', () => {
    // The tile draws the ground a meter over the map's at the western portal, at x 10.
    const floor = built(tile(), (x) => mapped(x) + (x < 100 ? 1 : 0));
    expect(floor(10.01)).toBeCloseTo(11.32, 1);
    expect(floor(20)).toBeCloseTo(10.82, 1);
    expect(floor(40)).toBeCloseTo(10.32);
    expect(floor(189.99)).toBeCloseTo(10.32, 1);
    // Ground eight meters off was never graded to the bore: it keeps its own floor.
    const cliff = built(tile(), (x) => mapped(x) + (x < 100 ? 8 : 0));
    expect(cliff(10.01)).toBeCloseTo(10.32);
  });

  it('falls across at its mouth as the pavement does, but not as a hillside', () => {
    const across = (slope: number) => (x: number, z: number) => mapped(x) + (z - 100) * slope;
    const road = built(tile(), across(0.05));
    expect(road(10.01, 104) - road(10.01, 96)).toBeCloseTo(0.4, 1);
    expect(road(100, 104)).toBeCloseTo(road(100, 96));
    const hillside = built(tile(), across(0.4));
    expect(hillside(10.01, 104)).toBeCloseTo(hillside(10.01, 96));
    // A track is laid level across.
    const track = tile();
    Object.assign(track.transportation[0] as TerrainTransportationFeature, {
      class: 'rail',
      width: 6,
    });
    const rail = built(track, across(0.05));
    expect(rail(10.01, 102)).toBeCloseTo(rail(10.01, 98));
  });

  it('carries a landing on through a trough too short for it, into the bore behind', () => {
    const source = tile();
    const bored = source.transportation[0] as TerrainTransportationFeature;
    source.transportation.push({
      ...bored,
      tunnelOpen: true,
      lines: [
        [
          [0.035, 0.5],
          [0.05, 0.5],
        ],
      ],
    });
    const floor = built(source, (x) => mapped(x) + (x < 100 ? 1 : 0), {
      portalGround: () => 10,
    });
    expect(floor(7.01)).toBeGreaterThan(11);
    // Over the trough's three meters and the bore's first, never a step.
    let steepest = 0;
    for (let x = 7.1; x < 50; x += 0.25)
      steepest = Math.max(steepest, Math.abs(floor(x + 0.25) - floor(x)));
    expect(steepest).toBeLessThan(0.25 * 0.2);
    expect(floor(60)).toBeCloseTo(10.32, 1);
  });

  it("lands on its own road's climb to a bridge, not on one that passes beside it", () => {
    const climbing = (z: number, height: number): TerrainTransportationFeature => ({
      class: 'highway',
      width: 12,
      lines: [
        [
          [0, z],
          [0.05, z],
        ],
      ],
      bridgeApproachProfile: [
        { point: [0, z], elevation: height, flatness: 1 },
        { point: [0.05, z], elevation: height, flatness: 1 },
      ],
    });
    const own = built(tile(), (x) => mapped(x), { crossings: [climbing(0.5, 12)] });
    expect(own(10.01)).toBeCloseTo(12, 1);
    const beside = built(tile(), (x) => mapped(x), { crossings: [climbing(0.506, 12)] });
    expect(beside(10.01)).toBeCloseTo(10.32, 1);
  });

  it('omits an authored surface passage only when the renderer supplies its exact map ID', async () => {
    const id = 35185020923307;
    const input = surfacing(tile(0.1, 0.9), [0, 0.1], [0.9, 1]);
    const [passage] = input.transportation;
    if (!passage) throw new Error('missing test passage');
    passage.id = id;
    const adjacent: TerrainTransportationFeature = {
      ...passage,
      id: id + 1,
      lines: [
        [
          [0.1, 0.8],
          [0.9, 0.8],
        ],
      ],
    };
    input.transportation.push(adjacent);
    for (const line of [
      [
        [0, 0.8],
        [0.1, 0.8],
      ],
      [
        [0.9, 0.8],
        [1, 0.8],
      ],
    ] as typeof adjacent.lines)
      input.transportation.push({ ...adjacent, id: id + 2, tunnel: false, lines: [line] });
    let loaded = true;
    const inner = {
      createTile: () => {
        const group = new THREE.Group();
        if (loaded) setTerrainSurfacePassages(group, new Set([id]));
        return group;
      },
    };
    const blank = { load: vi.fn(async () => undefined) };
    const renderer = withTerrainTunnels(inner, blank, blank, 2);
    for (const modelLoaded of [true, false]) {
      loaded = modelLoaded;
      const root = new THREE.Group();
      const object = await renderer.createTile(input, context(0, 10, plateau(10, 20, 180)));
      if (!object) throw new Error('missing tile');
      root.add(object);
      const supported = sampleTerrainTunnel(root, 100, 13, 100);
      if (modelLoaded) expect(supported).toBeUndefined();
      else expect(supported?.floor).toBeCloseTo(10.32);
      expect(sampleTerrainTunnel(root, 100, 13, 160)?.floor).toBeCloseTo(10.32);
      expect(input.transportation[0]?.tunnel).toBe(true);
      renderer.disposeTile?.(object);
    }
  });

  it('takes a bore under level ground down at its grade, open to the sky until it is covered', () => {
    // No cutting at its portals: the bore starts on the ground and falls at 8% from each.
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(
        tile(),
        context(0, 10, () => 10),
      ),
    );
    root.updateMatrixWorld(true);
    const near = sampleTerrainTunnel(root, 20, 10, 100);
    expect(near?.floor).toBeCloseTo(10.32 - 0.8, 2);
    // An open cutting: retaining walls to the ground and a 0.9 m parapet, and no roof.
    expect(near?.ceiling).toBeGreaterThanOrEqual(10.9 - 0.01);
    expect(near?.ceiling).toBeLessThan(11.1);
    const up = new THREE.Raycaster(new THREE.Vector3(20, 10.5, 100), new THREE.Vector3(0, 1, 0));
    expect(up.intersectObject(root, true)).toHaveLength(0);
    // Its middle is as deep as its grade takes it from both portals.
    expect(sampleTerrainTunnel(root, 100, 4, 100)?.floor).toBeCloseTo(10.32 - 0.08 * 90, 1);
    // A hill keeps the straight grade of old.
    const hill = new THREE.Group();
    hill.add(createTerrainTunnelObject(tile(), context()));
    expect(sampleTerrainTunnel(hill, 100, 13, 100)?.floor).toBeCloseTo(10.32);
  });

  it('begins a bore at the floor of the cuttings its approaches were cut down to', () => {
    // A grading cut each approach 8.32 m: the clear height, cover and pavement under the ground.
    const root = new THREE.Group();
    const portalGround = vi.fn((x: number) => (x < 100 ? 10 - 8.32 : 10 - 8.32));
    root.add(
      createTerrainTunnelObject(
        tile(),
        context(0, 10, () => 10),
        undefined,
        { portalGround },
      ),
    );
    root.updateMatrixWorld(true);
    expect(portalGround).toHaveBeenCalledWith(10, 100);
    for (const x of [12, 100, 188]) {
      const inside = sampleTerrainTunnel(root, x, 3, 100);
      expect(inside?.floor).toBeCloseTo(2, 2);
      expect(inside?.ceiling).toBeCloseTo(8.5, 2);
    }
    // Under cover from its portal on: the roof under the ground, and a face over the opening.
    const up = new THREE.Raycaster(new THREE.Vector3(12, 3, 100), new THREE.Vector3(0, 1, 0));
    expect(up.intersectObject(root, true)[0]?.point.y).toBeCloseTo(8.5, 2);
    const ahead = new THREE.Raycaster(new THREE.Vector3(5, 9.5, 100), new THREE.Vector3(1, 0, 0));
    expect(ahead.intersectObject(root, true)[0]?.distance).toBeCloseTo(5, 2);
  });

  it.each([
    false,
    true,
  ])('keeps a stair-fed pedestrian fork below the street (steps first=%s)', async (stepsFirst) => {
    // Radial Road 6: two stairways lead to a passage with a branch under the road.
    const input = createEmptyTerrainSemanticTile();
    const line = (...points: [number, number][]) => points;
    const stairs: TerrainTransportationFeature = {
      class: 'path',
      subclass: 'steps',
      tunnel: true,
      lines: [line([0.5, 0.3], [0.5, 0.4]), line([0.5, 0.6], [0.5, 0.7])],
    };
    const paths: TerrainTransportationFeature = {
      class: 'path',
      subclass: 'footway',
      tunnel: true,
      lines: [
        line([0.5, 0.4], [0.5, 0.5], [0.5, 0.6]),
        line([0.5, 0.5], [0.1, 0.5]),
        // A separate, short ramp in the same tile must keep its gentle grade.
        line([0.7, 0.8], [0.9, 0.8]),
      ],
    };
    input.transportation.push(
      ...(stepsFirst ? [stairs, paths] : [paths, stairs]),
      { class: 'major_road', subclass: 'tertiary', lines: [line([0, 0.52], [1, 0.52])] },
      {
        class: 'path',
        lines: [
          line([0.5, 0.2], [0.5, 0.3]),
          line([0.5, 0.7], [0.5, 0.8]),
          line([0, 0.5], [0.1, 0.5]),
          line([0.6, 0.8], [0.7, 0.8]),
          line([0.9, 0.8], [1, 0.8]),
        ],
      },
    );
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      { load: async () => undefined },
      { load: async () => undefined },
      2,
    );
    const root = await renderer.createTile(
      input,
      context(0, 10, () => 10),
    );
    if (!root) throw new Error('Missing passage');
    root.updateMatrixWorld(true);
    expect(sampleTerrainTunnelFloor(root, 100, 60)).toBeCloseTo(10.43);
    expect(sampleTerrainTunnelFloor(root, 100, 100)).toBeCloseTo(5);
    expect(highestNear(root, 100, 100, 14)).toBeLessThan(10);
    expect(sampleTerrainTunnel(root, 100, 7, 104)?.ceiling).toBeCloseTo(8.5);
    expect(sampleTerrainTunnel(root, 100, 10, 104)).toBeUndefined();
    expect(sampleTerrainTunnelFloor(root, 160, 160)).toBeGreaterThan(8.7);
  });

  it('keeps a lid under a road that crosses an open stretch at grade', () => {
    const input = surfacing(tile(0.3, 0.7), [0, 0.3], [0.7, 1]);
    // A motorway across the bore's middle, on the ground.
    const motorway: TerrainTransportationFeature = {
      class: 'highway',
      subclass: 'motorway',
      width: 10,
      lines: [
        [
          [0.5, 0],
          [0.5, 1],
        ],
      ],
    };
    input.transportation.push(motorway);
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(
        input,
        context(0, 10, () => 10),
        undefined,
        {
          crossings: input.transportation,
        },
      ),
    );
    root.updateMatrixWorld(true);
    // Under the motorway: a lid just under its road.
    const under = sampleTerrainTunnel(root, 100, 8, 100);
    // As deep as its grade takes it from both portals (the floor read between 6 m stations).
    expect(Math.abs((under?.floor ?? 0) - (10.32 - 0.08 * 40))).toBeLessThan(0.3);
    const lid = new THREE.Raycaster(new THREE.Vector3(100, 8, 100), new THREE.Vector3(0, 1, 0));
    expect(lid.intersectObject(root, true)[0]?.point.y).toBeCloseTo(10 - 0.4, 1);
    // Away from it the stretch is open.
    const open = new THREE.Raycaster(new THREE.Vector3(70, 10.5, 100), new THREE.Vector3(0, 1, 0));
    expect(open.intersectObject(root, true)).toHaveLength(0);
  });

  it('never stands over the road a short underpass with no cutting passes under', () => {
    // 20 m under a motorway on level ground, its approaches not cut: it cannot get under.
    const input = surfacing(tile(0.45, 0.55), [0, 0.45], [0.55, 1]);
    input.transportation.push({
      class: 'highway',
      subclass: 'motorway',
      width: 10,
      lines: [
        [
          [0.5, 0],
          [0.5, 1],
        ],
      ],
    });
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(
        input,
        context(0, 10, () => 10),
        undefined,
        {
          crossings: input.transportation,
        },
      ),
    );
    root.updateMatrixWorld(true);
    // From above, nothing of it stands higher than a parapet over the ground; under the
    // motorway, nothing over its pavement (0.32 m over the ground).
    for (let x = 90; x <= 110; x += 2) {
      const down = new THREE.Raycaster(new THREE.Vector3(x, 50, 100), new THREE.Vector3(0, -1, 0));
      const top = down.intersectObject(root, true)[0]?.point.y ?? 0;
      expect(top).toBeLessThanOrEqual(10 + 0.9 + 0.01);
      if (x >= 96 && x <= 104) expect(top).toBeLessThan(10 + 0.32);
    }
  });

  /** Two railway bores 6 m wide along the tile, `gap` meters between their centerlines. */
  function twins(gap: number, secondStart = 0.05) {
    const result = createEmptyTerrainSemanticTile();
    for (const [start, v] of [
      [0.05, 0.5],
      [secondStart, 0.5 + gap / 200],
    ] as const)
      result.transportation.push({
        class: 'rail',
        tunnel: true,
        width: 6,
        lines: [
          [
            [start, v],
            [0.95, v],
          ],
        ],
      });
    return result;
  }
  /** How far a level ray from a point goes before it meets the lining. */
  function reach(lining: THREE.Object3D, from: [number, number, number], z: number): number {
    const ray = new THREE.Raycaster(new THREE.Vector3(...from), new THREE.Vector3(0, 0, z));
    return ray.intersectObject(lining)[0]?.distance ?? Number.POSITIVE_INFINITY;
  }

  it('makes one space of two bores that overlap, with no wall between the tracks', () => {
    const root = new THREE.Group();
    root.add(createTerrainTunnelObject(twins(4), context()));
    root.updateMatrixWorld(true);
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining);
    if (!lining) throw new Error('Missing tunnel lining');
    // From the first track: its own wall 3 m one way, and the other track's far wall the other.
    expect(reach(lining, [100, 13, 100], -1)).toBeCloseTo(3);
    expect(reach(lining, [100, 13, 100], 1)).toBeCloseTo(7);
    // And from the second, the same the other way round.
    expect(reach(lining, [100, 13, 104], 1)).toBeCloseTo(3);
    expect(reach(lining, [100, 13, 104], -1)).toBeCloseTo(7);
    // One floor and one roof across both: nothing is drawn twice where they overlap.
    for (const z of [101, 103]) {
      const down = new THREE.Raycaster(
        new THREE.Vector3(101.3, 13, z),
        new THREE.Vector3(0, -1, 0),
      );
      expect(down.intersectObject(lining)).toHaveLength(1);
      const up = new THREE.Raycaster(new THREE.Vector3(101.3, 13, z), new THREE.Vector3(0, 1, 0));
      expect(up.intersectObject(lining)).toHaveLength(1);
    }
    // A walker crosses from one track to the other.
    const collision = new WalkCollision();
    collision.update(root, 100, 102, 11);
    expect(
      collision.octree.capsuleIntersect(
        new Capsule(
          new THREE.Vector3(100 - collision.origin.x, 11, 102 - collision.origin.z),
          new THREE.Vector3(100 - collision.origin.x, 12, 102 - collision.origin.z),
          0.3,
        ),
      ),
    ).toBeFalsy();
    collision.clear();
  });

  it('joins bores that pass within two meters of touching, and leaves those farther apart alone', () => {
    const near = new THREE.Group();
    near.add(createTerrainTunnelObject(twins(7.5), context()));
    near.updateMatrixWorld(true);
    const joined = near.getObjectByName(TERRAIN_TUNNEL_MESHES.lining);
    if (!joined) throw new Error('Missing tunnel lining');
    // Walls 1.5 m apart would be a sliver: each bore is built out to the line between them.
    expect(reach(joined, [100, 13, 100], 1)).toBeCloseTo(10.5);
    expect(sampleTerrainTunnel(near, 100, 13, 103.5)).toBeDefined();
    const far = new THREE.Group();
    far.add(createTerrainTunnelObject(twins(9), context()));
    far.updateMatrixWorld(true);
    const apart = far.getObjectByName(TERRAIN_TUNNEL_MESHES.lining);
    if (!apart) throw new Error('Missing tunnel lining');
    expect(reach(apart, [100, 13, 100], 1)).toBeCloseTo(3);
    expect(sampleTerrainTunnel(far, 100, 13, 104.5)).toBeUndefined();
  });

  it('builds the bore that ends farther in out to the mouth of the one beside it', () => {
    // Level ground for 20 m at each end, then the hill: both mouths are on the level.
    const shape = plateau(10, 20, 180);
    const root = new THREE.Group();
    root.add(createTerrainTunnelObject(twins(4, 0.07), context(0, 10, shape)));
    root.updateMatrixWorld(true);
    // The second track's tunnel is mapped from 14 m: its bore begins at 10 m, with the first's.
    expect(sampleTerrainTunnelFloor(root, 11, 104)).toBeCloseTo(10.32, 1);
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining);
    if (!lining) throw new Error('Missing tunnel lining');
    // So no stretch of the first bore's wall stands alone beside the second track.
    expect(reach(lining, [12, 10.45, 100], 1)).toBeCloseTo(7);
    // A bore with no other beside it keeps the end the map gave it.
    const alone = new THREE.Group();
    const single = twins(4, 0.07);
    single.transportation.shift();
    alone.add(createTerrainTunnelObject(single, context(0, 10, shape)));
    expect(sampleTerrainTunnelFloor(alone, 11, 104)).toBeUndefined();
    expect(sampleTerrainTunnelFloor(alone, 15, 104)).toBeDefined();
  });

  it('answers the floor of the bore a way runs along, whichever shares its space', () => {
    const root = new THREE.Group(),
      bores = createTerrainTunnelObject(twins(4), context());
    root.add(bores);
    expect(sampleTerrainTunnelFloor(root, 100, 100)).toBeCloseTo(10.32);
    expect(sampleTerrainTunnelFloor(root, 100, 104)).toBeCloseTo(10.32);
    expect(sampleTerrainTunnelFloor(root, 100, 112)).toBeUndefined();
    // In the root's frame, wherever the tile sits under it.
    bores.position.set(500, 2, 300);
    const moved = new THREE.Group();
    moved.add(bores);
    expect(sampleTerrainTunnelFloor(moved, 600, 400)).toBeCloseTo(12.32);
    bores.visible = false;
    expect(sampleTerrainTunnelFloor(moved, 600, 400)).toBeUndefined();
  });

  it('lays track through a railway bore and lights it, none of it solid', () => {
    const root = new THREE.Group();
    root.add(createTerrainTunnelObject(twins(40), context()));
    root.updateMatrixWorld(true);
    const fittings = root.getObjectByName(TERRAIN_TUNNEL_MESHES.fittings) as THREE.Mesh,
      lamps = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lamps) as THREE.Mesh,
      glow = root.getObjectByName(TERRAIN_TUNNEL_MESHES.glow) as THREE.Mesh;
    for (const mesh of [fittings, lamps, glow]) {
      expect(mesh?.isMesh).toBe(true);
      expect(mesh.userData.walkIgnore).toBe(true);
      expect(mesh.castShadow).toBe(false);
    }
    // Rail heads at the gauge and height the surface layer lays them outside the portal.
    const rail = terrainRailOffset(1.435);
    for (const side of [-1, 1]) {
      const down = new THREE.Raycaster(
        new THREE.Vector3(100, 13, 100 + side * rail),
        new THREE.Vector3(0, -1, 0),
      );
      expect(down.intersectObject(fittings)[0]?.point.y).toBeCloseTo(10.32 + TERRAIN_RAIL_HEIGHT);
    }
    // Sleepers between them, a little over the ballast.
    const sleepers = new Set<number>();
    for (let x = 100; x < 101.2; x += 0.05) {
      const down = new THREE.Raycaster(new THREE.Vector3(x, 13, 100), new THREE.Vector3(0, -1, 0));
      const hit = down.intersectObject(fittings)[0];
      if (hit) {
        expect(hit.point.y).toBeGreaterThan(10.32);
        expect(hit.point.y).toBeLessThan(10.32 + 0.1);
        // Every 0.65 m from the bore's first portal, 10 m into the tile.
        sleepers.add(Math.round((x - 10) / 0.65));
      }
    }
    expect(sleepers.size).toBe(2);
    // Lamps on the walls under cover, and none out in the open at the mouths.
    const position = lamps.geometry.getAttribute('position');
    expect(position.count).toBeGreaterThan(0);
    for (let i = 0; i < position.count; i++) {
      expect(position.getX(i)).toBeGreaterThan(10);
      expect(position.getX(i)).toBeLessThan(190);
      expect(position.getY(i)).toBeGreaterThan(10.32 + 2);
      expect(position.getY(i)).toBeLessThan(10.32 + 6);
    }
    // Bare bores on request.
    const bare = createTerrainTunnelObject(twins(40), context(), undefined, { fittings: false });
    expect(bare.getObjectByName(TERRAIN_TUNNEL_MESHES.lining)).toBeDefined();
    expect(bare.getObjectByName(TERRAIN_TUNNEL_MESHES.fittings)).toBeUndefined();
    expect(bare.getObjectByName(TERRAIN_TUNNEL_MESHES.lamps)).toBeUndefined();
  });

  it("marks a road bore's lanes where the traffic drives them and lamps its roof", () => {
    const root = new THREE.Group();
    // 12 m wide, two ways: four lanes, a solid line down the middle and a broken one each side.
    root.add(createTerrainTunnelObject(tile(), context()));
    root.updateMatrixWorld(true);
    const fittings = root.getObjectByName(TERRAIN_TUNNEL_MESHES.fittings) as THREE.Mesh,
      lamps = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lamps) as THREE.Mesh;
    const paint = (x: number, z: number): boolean =>
      new THREE.Raycaster(new THREE.Vector3(x, 13, z), new THREE.Vector3(0, -1, 0))
        .intersectObject(fittings)
        .some((hit) => Math.abs(hit.point.y - 10.332) < 0.005);
    for (let x = 60; x < 72; x += 1) expect(paint(x, 100)).toBe(true);
    const dashes = Array.from({ length: 24 }, (_, i) => paint(60.5 + i, 97));
    expect(dashes.filter(Boolean).length).toBe(6);
    expect(paint(65, 98.5)).toBe(false);
    // Roof lamps hang just under the roof, in two rows.
    const position = lamps.geometry.getAttribute('position');
    const rows = new Set<number>();
    for (let i = 0; i < position.count; i++) {
      expect(position.getY(i)).toBeCloseTo(16.82 - 0.05, 1);
      rows.add(Math.sign(position.getZ(i) - 100));
    }
    expect([...rows].sort()).toEqual([-1, 1]);
  });

  it('roofs a bore and raises its walls and headwall by the ground this tile draws', () => {
    // The map's ground stands 80 m over the whole bore. The ground drawn climbs from the mouth
    // a meter in a meter, as past the end of a cutting, and only then is over the bore's roof.
    const ramp = (x: number): number => Math.min(80, Math.max(10, x));
    const built = createTerrainTunnelObject(tile(), context(0, 10, ramp), () => 80, {
      portalGround: () => 10,
    });
    const root = new THREE.Group();
    root.add(built);
    root.updateMatrixWorld(true);
    const lining = built.getObjectByName(TERRAIN_TUNNEL_MESHES.lining) as THREE.Mesh;
    const roofed = (x: number): boolean =>
      new THREE.Raycaster(
        new THREE.Vector3(x, 11, 100),
        new THREE.Vector3(0, 1, 0),
      ).intersectObject(lining).length > 0;
    // By the map alone it was roofed from its mouth, a box standing in the open for 12 m.
    expect(roofed(13)).toBe(false);
    expect(roofed(19)).toBe(false);
    expect(roofed(25)).toBe(true);
    // An open stretch's walls end a parapet over the ground beside them, not the map's.
    expect(sampleTerrainTunnel(root, 13, 11, 100)?.ceiling).toBeCloseTo(16 + 0.9, 0);
    const position = lining.geometry.getAttribute('position');
    let top = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < position.count; i++)
      if (position.getX(i) < 22.5) top = Math.max(top, position.getY(i));
    // And the headwall where the roof begins holds back the ground 2 m behind it, not 80 m.
    expect(top).toBeCloseTo(24 + 0.9, 1);
  });

  it('never roofs a trough, and lids it where a way crosses', () => {
    // The first 40 m of the way under the hill are its approach, handed to the tunnel.
    const result = createEmptyTerrainSemanticTile();
    result.transportation.push(
      {
        class: 'highway',
        tunnel: true,
        tunnelOpen: true,
        width: 12,
        lines: [
          [
            [0.3, 0.5],
            [0.5, 0.5],
          ],
        ],
      },
      {
        class: 'highway',
        tunnel: true,
        width: 12,
        lines: [
          [
            [0.5, 0.5],
            [0.7, 0.5],
          ],
        ],
      },
    );
    const street: TerrainTransportationFeature = {
      class: 'minor_road',
      width: 8,
      lines: [
        [
          [0.4, 0.3],
          [0.4, 0.7],
        ],
      ],
    };
    // Ground at 80 m all along: deep enough over both to roof them.
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(
        result,
        context(0, 80, () => 80),
        undefined,
        {
          portalGround: () => 60,
          crossings: [street],
        },
      ),
    );
    root.updateMatrixWorld(true);
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining) as THREE.Mesh;
    const over = (x: number): number | undefined =>
      new THREE.Raycaster(
        new THREE.Vector3(x, 61, 100),
        new THREE.Vector3(0, 1, 0),
      ).intersectObject(lining)[0]?.point.y;
    expect(over(65)).toBeUndefined();
    expect(over(95)).toBeUndefined();
    // Its walls hold the ground back, 20 m of them, to a parapet.
    expect(sampleTerrainTunnel(root, 65, 61, 100)?.ceiling).toBeCloseTo(80.9);
    // The street crosses on a lid: this deep, a slab at the clear height with the ground kept
    // over it.
    expect(over(80)).toBeCloseTo(60.32 + 6.5);
    // The tunnel itself is roofed from where the map's begins.
    expect(over(105)).toBeCloseTo(60.32 + 6.5);
    // No lamps hang over a trough.
    const lamps = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lamps) as THREE.Mesh;
    const lit = lamps.geometry.getAttribute('position');
    for (let i = 0; i < lit.count; i++) expect(lit.getX(i)).toBeGreaterThan(100);
  });

  /** A rectangle of platform, from x0 to x1 and z0 to z1 meters, in normalized tile coordinates. */
  const platform = (x0: number, x1: number, z0: number, z1: number) => ({
    outer: [
      [x0 / 200, z0 / 200],
      [x1 / 200, z0 / 200],
      [x1 / 200, z1 / 200],
      [x0 / 200, z1 / 200],
    ] as [number, number][],
  });
  /** Railway bores along the tile at each z (meters), under the hill. */
  function railBores(...zs: number[]) {
    const result = createEmptyTerrainSemanticTile();
    for (const z of zs)
      result.transportation.push({
        class: 'rail',
        subclass: 'rail',
        tunnel: true,
        width: 6,
        lines: [
          [
            [0.05, z / 200],
            [0.95, z / 200],
          ],
        ],
      });
    return result;
  }

  it('widens a railway bore over the platform beside its track and draws it at track level', () => {
    // A side platform from 1.2 m to 3.9 m south of the track, from x 60 to 140.
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(railBores(100), context(), undefined, {
        platforms: [platform(60, 140, 101.2, 103.9)],
      }),
    );
    root.updateMatrixWorld(true);
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining) as THREE.Mesh;
    // The wall on the platform's side stands past its far edge; the other where it was.
    expect(reach(lining, [100, 13, 100], 1)).toBeCloseTo(3.9 + 0.3, 1);
    expect(reach(lining, [100, 13, 100], -1)).toBeCloseTo(3);
    // Beyond the platform's ends, the bore is as wide as ever.
    expect(reach(lining, [40, 13, 100], 1)).toBeCloseTo(3);
    // The deck stands a main line's platform height over the floor, its edge on the track side.
    const down = (x: number, z: number) =>
      new THREE.Raycaster(new THREE.Vector3(x, 13, z), new THREE.Vector3(0, -1, 0)).intersectObject(
        lining,
      )[0]?.point.y;
    expect(down(100, 103)).toBeCloseTo(10.32 + 0.9);
    expect(down(100, 100)).toBeCloseTo(10.32);
    // Walkers and queries find the widened bore, and its floor under the platform.
    expect(sampleTerrainTunnel(root, 100, 13, 103.5)?.floor).toBeCloseTo(10.32);
  });

  it('splits an island platform between the two bores it lies between, with no wall down it', () => {
    // Tracks 12 m apart, a 6 m island between them.
    const root = new THREE.Group();
    root.add(
      createTerrainTunnelObject(railBores(94, 106), context(), undefined, {
        platforms: [platform(60, 140, 97, 103)],
      }),
    );
    root.updateMatrixWorld(true);
    const lining = root.getObjectByName(TERRAIN_TUNNEL_MESHES.lining) as THREE.Mesh;
    // From one track to the far wall of the other: one space across the island.
    expect(reach(lining, [100, 13, 94], 1)).toBeCloseTo(15);
    // One deck over the island, drawn once.
    const hits = new THREE.Raycaster(
      new THREE.Vector3(101.3, 13, 100.7),
      new THREE.Vector3(0, -1, 0),
    ).intersectObject(lining);
    expect(hits[0]?.point.y).toBeCloseTo(10.32 + 0.9);
    expect(hits.filter((hit) => Math.abs(hit.point.y - 11.22) < 0.01)).toHaveLength(1);
  });

  it('uses authored floor and clearance measurements instead of inferring them from the DEM', () => {
    const measured = tile();
    Object.assign(measured.transportation[0] as object, {
      tunnelFloorElevation: -12,
      tunnelClearance: 4.5,
    });
    const root = new THREE.Group();
    root.add(createTerrainTunnelObject(measured, context()));
    expect(sampleTerrainTunnel(root, 100, -10, 100)).toEqual({ floor: -12, ceiling: -7.5 });
  });
});

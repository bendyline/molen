import { WalkCollision, WalkController } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import { describe, expect, it, vi } from 'vitest';
import { markTerrainGroundSurface, TerrainGroundCutoutController } from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import {
  createEmptyTerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import type { TerrainTunnelPortalResolver } from '../src/tunnel-portal';
import {
  createTerrainTunnelObject,
  sampleTerrainTunnel,
  setTerrainSurfacePassages,
  withTerrainTunnels,
} from '../src/tunnels';

function context(x = 0, height = 10): TerrainPyramidTileLayerContext {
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
    heightfield: new Heightfield(new Float32Array(25).fill(height / 100), 5, 5, {
      origin,
      worldSize: [200, 200],
      height: { min: 0, max: 100 },
    }),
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
function ground() {
  const geometry = new THREE.PlaneGeometry(200, 200, 4, 4)
    .rotateX(-Math.PI / 2)
    .translate(100, 0, 100);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, p.getX(i) === 100 ? 80 : 10);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  markTerrainGroundSurface(mesh);
  return mesh;
}

describe('mapped tunnels', () => {
  it('fits a modeled portal and keeps the procedural lining as an asset-load fallback', () => {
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
      const object = createTerrainTunnelObject(
        tile(),
        context(),
        undefined,
        resolvePortal,
        (id) => id === 'test-portal' && resident,
      );
      root.add(object);
      root.updateMatrixWorld(true);
      expect(sampleTerrainTunnel(root, 14, 13, 100)?.floor).toBeCloseTo(12.08);
      expect(sampleTerrainTunnel(root, 14, 16.5, 100)?.ceiling).toBeCloseTo(17.08);
      expect(sampleTerrainTunnel(root, 14, 16.5, 101.9)).toBeUndefined();
      expect(sampleTerrainTunnel(root, 189, 11, 100)?.floor).toBeCloseTo(10.33, 1);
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
    const surfaceHeight = (x: number): number => 10 + Math.max(0, 1 - Math.abs(x - 100) / 50) * 70;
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
    const wall = new THREE.Raycaster(new THREE.Vector3(100, 13, 100), new THREE.Vector3(0, 0, 1));
    expect(wall.intersectObject(root, true)[0]?.distance).toBeCloseTo(6);
    const roof = new THREE.Raycaster(new THREE.Vector3(100, 13, 100), new THREE.Vector3(0, 1, 0));
    expect(roof.intersectObject(root, true)[0]?.point.y).toBeCloseTo(16.82);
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
    const heights = {
      load: vi.fn(
        async (address: { x: number }) => context(address.x, address.x ? 20 : 10).heightfield,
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
      const ctx = context(x, x ? 20 : 10),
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

  it('samples both portals consistently across tile owners when one provider height is corrected', async () => {
    const left = surfacing(tile(0.1, 1.015625), [0, 0.1]),
      right = surfacing(tile(-0.015625, 0.9), [0.9, 1]);
    const source = {
      load: async (address: { x: number; z: number }) =>
        address.z ? undefined : address.x === 0 ? left : address.x === 1 ? right : undefined,
    };
    const heights = {
      load: async (address: { x: number }) => context(address.x, address.x ? 20 : 10).heightfield,
    };
    const renderer = withTerrainTunnels(
      { createTile: () => new THREE.Group() },
      source,
      heights,
      2,
      (_pyramid, [x]) => (x < 30 ? (_x, _z, height) => height + 6 : undefined),
    );
    for (const x of [0, 1]) {
      const ctx = context(x, x ? 36 : 44);
      const root = new THREE.Group();
      const object = await renderer.createTile(x ? right : left, ctx);
      if (!object) throw new Error('missing corrected tunnel');
      object.position.set(ctx.origin[0], 0, ctx.origin[1]);
      root.add(object);
      expect(sampleTerrainTunnel(root, 200, 20, 100)?.floor).toBeCloseTo(18.32);
      renderer.disposeTile?.(object);
    }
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
    const buried = await renderer.createTile(tile(0.1, 0.9), context());
    expect(buried?.getObjectByName('terrain:tunnels')?.children).toHaveLength(0);
    // The same bore whose road surfaces at each end is graded between those portals.
    const portals = await renderer.createTile(
      surfacing(tile(0.1, 0.9), [0, 0.1], [0.9, 1]),
      context(),
    );
    const root = new THREE.Group();
    if (portals) root.add(portals);
    expect(sampleTerrainTunnel(root, 100, 13, 100)?.floor).toBeCloseTo(10.32);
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
      const object = await renderer.createTile(input, context());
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

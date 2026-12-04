import type * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import {
  createEmptyTerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import { createTerrainSurfaceObject, disposeTerrainSurfaceObject } from '../src/surface-client';

function context(origin: [number, number] = [0, 0]): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    origin,
    tileSize: 200,
    pyramid: {
      name: 'bridge-test',
      origin,
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    signal: new AbortController().signal,
    heightfield: new Heightfield(new Float32Array(9).fill(0.25), 3, 3, {
      origin,
      worldSize: [200, 200],
      height: { min: 0, max: 20 },
    }),
  };
}
function fixture(bridge = true) {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push({
    class: 'highway',
    bridge,
    width: 12,
    lines: [
      [
        [-0.1, 0.5],
        [1.1, 0.5],
      ],
    ],
  });
  return tile;
}
function vertices(object: THREE.Object3D, name: string) {
  const mesh = object.getObjectByName(name) as THREE.Mesh;
  expect(mesh).toBeDefined();
  return mesh.geometry.getAttribute('position');
}
describe('automatic bridge structures', () => {
  it('keeps inferred piers out of the lower carriageway', () => {
    const tile = fixture();
    tile.transportation.push({
      class: 'highway',
      width: 12,
      lines: [
        [
          [0.64, 0],
          [0.64, 1],
        ],
      ],
    });
    const object = createTerrainSurfaceObject(tile, context());
    const p = vertices(object, 'surfaces:bridges');
    const low = Array.from({ length: p.count }, (_, i) => i).filter((i) => p.getY(i) < 8);
    expect(low.length).toBeGreaterThan(0);
    expect(low.some((i) => Math.abs(p.getX(i) - 128) < 8)).toBe(false);
    disposeTerrainSurfaceObject(object);
  });
  it('opens barriers into a same-height ramp while retaining them above an underpass', () => {
    const tile = fixture();
    tile.transportation[0] = {
      ...(tile.transportation[0] as TerrainTransportationFeature),
      deckElevation: 11,
    };
    tile.transportation.push({
      class: 'highway',
      subclass: 'motorway_link',
      bridge: true,
      width: 6,
      deckElevation: 11,
      lines: [
        [
          [0.5, 0.5],
          [0.8, 0.6],
          [1, 0.8],
        ],
      ],
    });
    const object = createTerrainSurfaceObject(tile, context());
    const p = vertices(object, 'surfaces:bridges');
    // The south barrier of the main deck is at z=108.05; the ramp crosses it near x=124.
    const barrier = Array.from({ length: p.count }, (_, i) => i).filter(
      (i) => Math.abs(p.getZ(i) - 108.05) < 0.16 && p.getY(i) > 11.5,
    );
    expect(barrier.length).toBeGreaterThan(0);
    expect(barrier.some((i) => p.getX(i) > 118 && p.getX(i) < 130)).toBe(false);
    disposeTerrainSurfaceObject(object);
    tile.transportation[1] = {
      ...(tile.transportation[1] as TerrainTransportationFeature),
      deckElevation: 5.32,
    };
    const underpass = createTerrainSurfaceObject(tile, context());
    const q = vertices(underpass, 'surfaces:bridges');
    expect(
      Array.from({ length: q.count }, (_, i) => i).some(
        (i) =>
          Math.abs(q.getZ(i) - 108.05) < 0.16 &&
          q.getY(i) > 11.5 &&
          q.getX(i) > 118 &&
          q.getX(i) < 130,
      ),
    ).toBe(true);
    disposeTerrainSurfaceObject(underpass);
  });
  it('keeps ferry routes available to transport consumers without painting a road over water', () => {
    const tile = fixture(false);
    tile.transportation[0] = {
      ...(tile.transportation[0] as TerrainTransportationFeature),
      class: 'ferry',
    };
    const before = JSON.stringify(tile);
    const object = createTerrainSurfaceObject(tile, context());
    expect(object.getObjectByName('semantic:transportation')).toBeUndefined();
    expect(object.userData.surfaceStats.roads).toBe(0);
    expect(JSON.stringify(tile)).toBe(before);
    disposeTerrainSurfaceObject(object);
  });
  it('seats a raised ground approach on walls, railed where they are tall, with no bridge slab', () => {
    const tile = fixture(false);
    tile.transportation[0] = {
      class: 'path',
      width: 3,
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      bridgeConnections: [{ point: [0, 0.5], elevation: 18, radius: 40 }],
    };
    const object = createTerrainSurfaceObject(tile, context());
    expect(object.getObjectByName('surfaces:bridges')).toBeUndefined();
    // The path's surface, read back from the pavement drawn along its centerline.
    const paved = vertices(object, 'semantic:transportation');
    const heightOfPath = (x: number): number => {
      let best = Number.POSITIVE_INFINITY,
        y = 0;
      for (let i = 0; i < paved.count; i++) {
        const distance = Math.abs(paved.getX(i) - x);
        if (distance < best) {
          best = distance;
          y = paved.getY(i);
        }
      }
      return y;
    };
    const p = vertices(object, 'surfaces:approach-supports'),
      ys = Array.from({ length: p.count }, (_, i) => p.getY(i));
    expect(Math.min(...ys)).toBeLessThan(5);
    // The walls stop under the path's surface at 18 m; a 1.1 m rail stands along each drop.
    expect(ys.some((y) => Math.abs(y - 17.92) < 0.005)).toBe(true);
    expect(Math.max(...ys)).toBeCloseTo(19.1);
    expect(Array.from({ length: p.count }, (_, i) => p.getX(i)).every((x) => x <= 42)).toBe(true);
    // Rails stand off the path, either side of it, and only where there is a meter to fall:
    // the last of the ramp, where it comes down to the ground, has walls and no rail.
    const rails = Array.from({ length: p.count }, (_, i) => i).filter(
      (i) => p.getY(i) > heightOfPath(p.getX(i)) + 0.5,
    );
    expect(rails.length).toBeGreaterThan(0);
    for (const i of rails) {
      expect(Math.abs(p.getZ(i) - 100)).toBeGreaterThanOrEqual(1.4);
      expect(heightOfPath(p.getX(i)) - 5).toBeGreaterThan(0.6);
    }
    const normal = (
      object.getObjectByName('surfaces:approach-supports') as THREE.Mesh
    ).geometry.getAttribute('normal');
    expect(
      Array.from({ length: normal.count }, (_, i) => [
        normal.getX(i),
        normal.getY(i),
        normal.getZ(i),
      ])
        .flat()
        .every(Number.isFinite),
    ).toBe(true);
    const dispose = vi.fn();
    (object.getObjectByName('surfaces:approach-supports') as THREE.Mesh).geometry.addEventListener(
      'dispose',
      dispose,
    );
    disposeTerrainSurfaceObject(object);
    expect(dispose).toHaveBeenCalledOnce();
  });
  it('keeps an approach support cap below the pavement on a steep cross slope', () => {
    const tile = fixture(false);
    tile.transportation[0] = {
      class: 'primary',
      width: 12,
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      bridgeConnections: [{ point: [0, 0.5], elevation: 14, radius: 40 }],
    };
    const heightfield = new Heightfield(new Float32Array([1, 1, 1, 0.5, 0.5, 0.5, 0, 0, 0]), 3, 3, {
      origin: [0, 0],
      worldSize: [200, 200],
      height: { min: -80, max: 100 },
    });
    const object = createTerrainSurfaceObject(tile, { ...context(), heightfield });
    const support = vertices(object, 'surfaces:approach-supports');
    const heights = Array.from({ length: support.count }, (_, i) => i)
      .filter((i) => support.getX(i) <= 0.001)
      .map((i) => support.getY(i));
    expect(Math.min(...heights)).toBeLessThan(10);
    expect(Math.max(...heights)).toBeLessThanOrEqual(14.901);
    disposeTerrainSurfaceObject(object);
  });
  it('grades a connected ground approach without adding a bridge slab or a second surface lift', () => {
    const tile = fixture(false);
    tile.transportation[0] = {
      class: 'highway',
      width: 12,
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      bridgeConnections: [{ point: [0, 0.5], elevation: 18, radius: 20 }],
    };
    const object = createTerrainSurfaceObject(tile, context());
    expect(object.getObjectByName('surfaces:bridges')).toBeUndefined();
    const p = vertices(object, 'semantic:transportation');
    for (const [x, y] of [
      [0, 18],
      [200, 5.32],
    ]) {
      const ys = Array.from({ length: p.count }, (_, i) => i)
        .filter((i) => p.getX(i) === x)
        .map((i) => p.getY(i));
      expect(ys.length).toBeGreaterThan(0);
      for (const actual of ys) expect(actual).toBeCloseTo(y as number);
    }
    disposeTerrainSurfaceObject(object);
  });
  it('tapers a short authored connector to its actual shared ground-road endpoint', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push(
      {
        class: 'highway',
        bridge: true,
        width: 6,
        lines: [
          [
            [0, 0.5],
            [0.05, 0.5],
          ],
        ],
        bridgeConnections: [
          { point: [0, 0.5], elevation: 18, radius: 100 },
          { point: [-0.15, 0.5], elevation: 22, radius: 100 },
        ],
      },
      {
        class: 'highway',
        width: 6,
        lines: [
          [
            [0.05, 0.5],
            [0.1, 0.5],
          ],
        ],
      },
    );
    const object = createTerrainSurfaceObject(tile, context());
    const p = vertices(object, 'semantic:transportation');
    for (const [x, y] of [
      [0, 18],
      [10, 5.32],
    ]) {
      const ys = Array.from({ length: p.count }, (_, i) => i)
        .filter((i) => Math.abs(p.getX(i) - (x as number)) < 1e-5)
        .map((i) => p.getY(i));
      expect(ys.length).toBeGreaterThan(0);
      for (const actual of ys) expect(actual).toBeCloseTo(y as number);
    }
    disposeTerrainSurfaceObject(object);
  });
  it('opens a footbridge rail where a walkway joins it or runs beside it, not for a sidewalk', () => {
    // The Overlook Walk on Seattle's waterfront: footbridges meeting footbridges at one height.
    // Paths never opened a barrier (a sidewalk mapped beside a bridge would strip its rail), so
    // every walkway that joined a deck ran into a rail, its own rails stood across the deck, and
    // a plaza mapped as walkways side by side had a rail down the middle.
    const tile = createEmptyTerrainSemanticTile();
    const walk = (line: [number, number][], deckElevation = 11): TerrainTransportationFeature => ({
      class: 'path',
      subclass: 'footway',
      bridge: true,
      width: 3,
      deckElevation,
      lines: [line],
    });
    tile.transportation.push(
      walk([
        [-0.1, 0.5],
        [1.1, 0.5],
      ]),
      // Joining from the south at x = 100, ending on the deck's centerline.
      walk([
        [0.5, 0.5],
        [0.5, 0.8],
      ]),
      // A second walkway beside the first, north of it, for its west half.
      walk([
        [-0.1, 0.4875],
        [0.4, 0.4875],
      ]),
      // A walkway passing beneath.
      walk(
        [
          [0.25, 0.2],
          [0.25, 0.8],
        ],
        6,
      ),
      // A street bridge to the north with a sidewalk mapped beside it.
      {
        class: 'minor_road',
        subclass: 'residential',
        bridge: true,
        width: 8,
        deckElevation: 11,
        lines: [
          [
            [-0.1, 0.25],
            [1.1, 0.25],
          ],
        ],
      },
      walk([
        [-0.1, 0.2675],
        [1.1, 0.2675],
      ]),
    );
    const object = createTerrainSurfaceObject(tile, context());
    const p = vertices(object, 'surfaces:bridges');
    const rail = Array.from({ length: p.count }, (_, i) => i).filter((i) => p.getY(i) > 11.6);
    const south = rail.filter((i) => p.getZ(i) > 101 && p.getZ(i) < 103);
    // The south rail opens across the walkway and stands either side of it.
    expect(south.some((i) => p.getX(i) < 90)).toBe(true);
    expect(south.some((i) => p.getX(i) > 110)).toBe(true);
    expect(south.some((i) => Math.abs(p.getX(i) - 100) < 1.4)).toBe(false);
    // The walkway's own rails stop at the deck's edge rather than standing across it.
    expect(
      rail.some(
        (i) =>
          Math.abs(Math.abs(p.getX(i) - 100) - 1.4) < 0.4 && p.getZ(i) > 99.9 && p.getZ(i) < 101.5,
      ),
    ).toBe(false);
    // Over the walkway passing beneath, the rail is unbroken.
    expect(south.some((i) => Math.abs(p.getX(i) - 50) < 1)).toBe(true);
    // No rail between the two walkways side by side; east of the second, the first's is back.
    const between = rail.filter((i) => p.getZ(i) > 97.6 && p.getZ(i) < 99.5);
    expect(between.some((i) => p.getX(i) > 10 && p.getX(i) < 70)).toBe(false);
    expect(between.some((i) => p.getX(i) > 100)).toBe(true);
    // The street bridge keeps its rail on the sidewalk's side (z = 54.15 for an 8 m deck).
    expect(
      rail.some((i) => Math.abs(p.getZ(i) - 54.25) < 0.4 && p.getX(i) > 60 && p.getX(i) < 140),
    ).toBe(true);
    disposeTerrainSurfaceObject(object);
  });
  it('builds an elevated deck, vertical slab faces, barriers and supports on water-height terrain', () => {
    const object = createTerrainSurfaceObject(fixture(), context());
    const p = vertices(object, 'surfaces:bridges');
    const ys = Array.from({ length: p.count }, (_, i) => p.getY(i));
    expect(Math.min(...ys)).toBeCloseTo(4); // support extends below the 5 m water surface
    expect(Math.max(...ys)).toBeCloseTo(12.1); // 6 m clearance plus barrier
    expect(ys.some((y) => Math.abs(y - 9.9) < 0.001)).toBe(true); // slab underside
    for (let i = 0; i < p.count; i++) {
      expect(p.getX(i)).toBeGreaterThanOrEqual(0);
      expect(p.getX(i)).toBeLessThanOrEqual(200);
    }
    const mesh = object.getObjectByName('surfaces:bridges') as THREE.Mesh;
    const dispose = vi.spyOn(mesh.geometry, 'dispose');
    disposeTerrainSurfaceObject(object);
    expect(dispose).toHaveBeenCalledOnce();
  });
  it('draws an unbroken barrier in deck-length pieces rather than one per 2 m sample', () => {
    const object = createTerrainSurfaceObject(fixture(), context());
    const p = vertices(object, 'surfaces:bridges');
    // 200 m of deck in 6 m pieces with a barrier each side: about 2,300 vertices. With a barrier
    // prism per 2 m sample it was over 5,000, nine-tenths of them barrier.
    expect(p.count).toBeLessThan(3_000);
    // Still one barrier along the whole span.
    const tops = Array.from({ length: p.count }, (_, i) => i)
      .filter((i) => Math.abs(p.getY(i) - 12.1) < 0.01)
      .map((i) => p.getX(i));
    expect(Math.min(...tops)).toBeCloseTo(0, 0);
    expect(Math.max(...tops)).toBeCloseTo(200, 0);
    disposeTerrainSurfaceObject(object);
  });
  it('does not invent bridges for ground roads or render tunnels', () => {
    const tile = fixture(false);
    tile.transportation.push({
      ...tile.transportation[0],
      class: 'highway',
      bridge: true,
      tunnel: true,
      lines: [
        [
          [0, 0.8],
          [1, 0.8],
        ],
      ],
    });
    const object = createTerrainSurfaceObject(tile, context());
    expect(object.getObjectByName('surfaces:bridges')).toBeUndefined();
    disposeTerrainSurfaceObject(object);
  });
  it('honors absolute deck elevations and keeps clipped neighboring decks at the same height', () => {
    const tile = fixture();
    (tile.transportation[0] as TerrainTransportationFeature).deckElevation = 23;
    for (const origin of [
      [0, 0],
      [200, 0],
    ] as [number, number][]) {
      const object = createTerrainSurfaceObject(tile, context(origin));
      const p = vertices(object, 'surfaces:bridges');
      const edgeHeights = Array.from({ length: p.count }, (_, i) => i)
        .filter((i) => p.getX(i) === (origin[0] ? 0 : 200))
        .map((i) => p.getY(i));
      expect(Math.max(...edgeHeights)).toBeCloseTo(24.1);
      expect(edgeHeights.some((y) => Math.abs(y - 21.9) < 0.001)).toBe(true);
      disposeTerrainSurfaceObject(object);
    }
  });
  it('joins an authored deck at its end and blends into the inferred approach', () => {
    const tile = fixture();
    tile.transportation[0] = {
      ...tile.transportation[0],
      class: 'highway',
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      bridgeConnections: [{ point: [0, 0.5], elevation: 18, radius: 100 }],
    };
    const object = createTerrainSurfaceObject(tile, context());
    const p = vertices(object, 'semantic:transportation');
    for (const [x, y] of [
      [0, 18],
      [200, 11],
    ]) {
      const ys = Array.from({ length: p.count }, (_, i) => i)
        .filter((i) => p.getX(i) === x)
        .map((i) => p.getY(i));
      expect(ys.length).toBeGreaterThan(0);
      for (const actual of ys) expect(actual).toBeCloseTo(y as number);
    }
    disposeTerrainSurfaceObject(object);
  });
  it('meets a connected ground road and spans a valley without draping into its bottom', () => {
    const ctx = context();
    ctx.heightfield = new Heightfield(new Float32Array([1, 0, 1, 1, 0, 1, 1, 0, 1]), 3, 3, {
      origin: [0, 0],
      worldSize: [200, 200],
      height: { min: 0, max: 20 },
    });
    const tile = fixture();
    (tile.transportation[0] as TerrainTransportationFeature).lines = [
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
    ];
    tile.transportation.push({
      class: 'highway',
      width: 12,
      lines: [
        [
          [0, 0.5],
          [0.1, 0.5],
        ],
        [
          [0.9, 0.5],
          [1, 0.5],
        ],
      ],
    });
    const object = createTerrainSurfaceObject(tile, ctx);
    const mesh = object.getObjectByName('semantic:transportation') as THREE.Mesh;
    expect(mesh).toBeDefined();
    const p = mesh.geometry.getAttribute('position');
    const heights = Array.from({ length: p.count }, (_, i) => i)
      .filter((i) => Math.abs(p.getX(i) - 100) < 10)
      .map((i) => p.getY(i));
    expect(Math.min(...heights)).toBeGreaterThan(15);
    disposeTerrainSurfaceObject(object);
  });
  it.each([
    false,
    true,
  ])('keeps a tiny landmark connector surface without invented piers (connected: %s)', (connected) => {
    const tile = fixture();
    tile.transportation[0] = {
      class: 'highway',
      bridge: true,
      width: 12,
      lines: [
        [
          [63.5 / 200, 0.5],
          [64.5 / 200, 0.5],
        ],
      ],
      ...(connected
        ? {
            bridgeConnections: [
              { point: [63.5 / 200, 0.5] as [number, number], elevation: 18, radius: 100 },
            ],
          }
        : {}),
    };
    const object = createTerrainSurfaceObject(tile, context());
    try {
      const p = vertices(object, 'semantic:transportation');
      expect(p.count).toBeGreaterThan(0);
      if (connected) {
        expect(object.getObjectByName('surfaces:bridges')).toBeUndefined();
        for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBeCloseTo(18);
      } else expect(object.getObjectByName('surfaces:bridges')).toBeDefined();
    } finally {
      disposeTerrainSurfaceObject(object);
    }
  });
});

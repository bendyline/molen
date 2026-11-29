import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import type { StructurePlacement } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  EARTH_GUIDEWAY_BEAM,
  type EarthGuidewayStation,
  EarthGuideways,
  earthGuidewayStations,
  guidewayProfile,
} from '../src/client/guideway';
import { EarthRailNetwork } from '../src/client/rail';

const SIZE = 400;

/** A tile SIZE meters across at `origin`, its ground at `height` everywhere. */
function context(origin: [number, number] = [0, 0], height = 2): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: SIZE,
    origin,
    pyramid: {
      name: 'guideway-test',
      origin: [0, 0],
      rootSize: SIZE * 8,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(81).fill(height / 20), 9, 9, {
      origin,
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
    admission: { run: async (task) => task() },
  };
}

/** A monorail way through tile-local points (meters). */
function monorail(
  points: [number, number][],
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature {
  return {
    class: 'rail',
    subclass: 'monorail',
    lines: [points.map(([x, z]) => [x / SIZE, z / SIZE] as [number, number])],
    ...extra,
  };
}

function tile(transportation: TerrainTransportationFeature[]): TerrainSemanticTile {
  return { ...createEmptyTerrainSemanticTile(), transportation };
}

/** A square station around X/Z (world), its beams level at `top`. */
function station(id: string, x: number, z: number, top: number): EarthGuidewayStation {
  return {
    id,
    title: id,
    top,
    outline: [
      [x - 30, z - 10],
      [x + 30, z - 10],
      [x + 30, z + 10],
      [x - 30, z + 10],
    ],
  };
}

function mesh(object: THREE.Object3D, name: string): THREE.Mesh | undefined {
  return object.getObjectByName(name) as THREE.Mesh | undefined;
}

describe('guideway stations from placements', () => {
  it('puts a sea-level station outline and beam top in the world by the placement frame', () => {
    const placement: StructurePlacement = {
      id: 'test.station',
      title: 'Test Station',
      asset: 'test.asset',
      anchor: [-122.35, 47.62],
      heading: Math.PI / 2,
      datum: 'sea-level',
      elevation: 40,
      status: 'preview',
      source: 'https://example.com/',
      guideways: [
        {
          top: 6,
          outline: [
            [0, 0],
            [10, 0],
            [10, 4],
          ],
        },
      ],
    };
    const [found] = earthGuidewayStations([placement], 1);
    const [ax, az] = wgs84ToWorld(1, -122.35, 47.62);
    expect(found?.top).toBe(46);
    expect(found?.title).toBe('Test Station');
    // Heading a quarter turn: native +X points north (-Z), native +Z east (+X).
    const [p1, p2] = [found?.outline[1], found?.outline[2]];
    expect(p1?.[0]).toBeCloseTo(ax, 6);
    expect(p1?.[1]).toBeCloseTo(az - 10, 6);
    expect(p2?.[0]).toBeCloseTo(ax + 4, 6);
    expect(p2?.[1]).toBeCloseTo(az - 10, 6);
    // Terrain-datum placements cannot pin a guideway.
    expect(earthGuidewayStations([{ ...placement, datum: 'terrain' }], 1)).toHaveLength(0);
  });
});

describe('guideway profile', () => {
  const a = station('a', 0, 0, 10);
  const b = station('b', 1000, 0, 14);
  it('holds a station level, runs straight between two and blends a lone one into the free line', () => {
    expect(guidewayProfile([a, b], 10, 0)).toBe(10);
    expect(guidewayProfile([a, b], 990, 5)).toBe(14);
    // Halfway between the stations' outlines.
    expect(guidewayProfile([a, b], 500, 0)).toBeCloseTo(12, 6);
    expect(guidewayProfile([a], 30 + 1000, 0, () => 8)).toBeCloseTo(8, 6);
    expect(guidewayProfile([a], 30 + 125, 0, () => 8)).toBeCloseTo(9, 6);
    expect(guidewayProfile([], 0, 0, () => 8)).toBe(8);
    expect(guidewayProfile([a], 500, 0)).toBeUndefined();
  });
});

describe('guideway beams', () => {
  it('draws beams, columns and a buffer at the line end, and answers heights along them', () => {
    const guideways = new EarthGuideways({ clearance: 6.5 });
    const object = new THREE.Group();
    // A line ending at x = 60 (its buffer) and joining another piece at x = 340.
    guideways.added(
      object,
      tile([
        monorail([
          [60, 200],
          [340, 200],
        ]),
        monorail([
          [340, 200],
          [420, 200],
        ]),
      ]),
      context(),
    );
    const beams = mesh(object, 'guideway:beams');
    const columns = mesh(object, 'guideway:columns');
    const buffers = mesh(object, 'guideway:buffers');
    expect(beams && columns && buffers).toBeTruthy();
    beams?.geometry.computeBoundingBox();
    const box = beams?.geometry.boundingBox as THREE.Box3;
    // Ground at 2, beam top 6.5 above it, 1.5 deep, 0.9 wide, clipped to the tile.
    expect(box.max.y).toBeCloseTo(8.5, 4);
    expect(box.min.y).toBeCloseTo(8.5 - EARTH_GUIDEWAY_BEAM.depth, 4);
    expect(box.max.z - box.min.z).toBeCloseTo(EARTH_GUIDEWAY_BEAM.width, 4);
    expect(box.max.x).toBeLessThanOrEqual(SIZE + 1e-6);
    // Columns stand from below the ground up to the beam's underside.
    columns?.geometry.computeBoundingBox();
    expect(columns?.geometry.boundingBox?.max.y).toBeCloseTo(7, 4);
    expect(columns?.geometry.boundingBox?.min.y).toBeLessThan(2);
    // The buffer stands at the end at x = 60 only (x = 340 is a joint, 420 lies outside).
    buffers?.geometry.computeBoundingBox();
    const ends = buffers?.geometry.boundingBox as THREE.Box3;
    expect(ends.max.y).toBeGreaterThan(9);
    expect(guideways.topAt(200, 200.3)).toBeCloseTo(8.5, 6);
    expect(guideways.topAt(200, 205)).toBeUndefined();
    guideways.removed(object);
    expect(object.children).toHaveLength(0);
    expect(guideways.topAt(200, 200)).toBeUndefined();
  });

  it('holds the beams level through a station, with no columns there, and twin beams share columns', () => {
    const pinned = station('pinned', 100, 200, 12);
    const guideways = new EarthGuideways({ stations: () => [pinned] });
    const object = new THREE.Group();
    guideways.added(
      object,
      tile([
        monorail([
          [75, 197],
          [400, 197],
        ]),
        monorail([
          [75, 203],
          [400, 203],
        ]),
      ]),
      context(),
    );
    expect(guideways.topAt(100, 197)).toBe(12);
    expect(guideways.topAt(129, 203)).toBeCloseTo(12, 3);
    // A lone station blends into the free line (ground 2 + 6.5) over 250 m: halfway at 125 m.
    expect(guideways.topAt(255, 197)).toBeCloseTo(10.25, 1);
    expect(guideways.topAt(399, 197)).toBeCloseTo(8.5, 6);
    const columns = mesh(object, 'guideway:columns') as THREE.Mesh;
    const position = columns.geometry.getAttribute('position');
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    let shaft = false;
    for (let i = 0; i < position.count; i++) {
      minX = Math.min(minX, position.getX(i));
      minZ = Math.min(minZ, position.getZ(i));
      maxZ = Math.max(maxZ, position.getZ(i));
      if (Math.abs(position.getZ(i) - 200.55) < 1e-3) shaft = true;
    }
    // None inside the station (to x = 130) or its margin.
    expect(minX).toBeGreaterThan(131);
    // One shaft on the centre line between the beams, and a cross head reaching past both.
    expect(shaft).toBe(true);
    expect(minZ).toBeCloseTo(197 - 0.75, 3);
    expect(maxZ).toBeCloseTo(203 + 0.75, 3);
    guideways.dispose();
  });

  it('carries monorail trains on the beams and through building passages, other track on the ground', () => {
    const guideways = new EarthGuideways({
      stations: () => [station('west', 40, 200, 12), station('east', 360, 200, 16)],
    });
    const rail = new EarthRailNetwork();
    rail.carry(guideways);
    const object = new THREE.Group();
    const features = [
      monorail([
        [20, 200],
        [200, 200],
      ]),
      monorail(
        [
          [200, 200],
          [380, 200],
        ],
        { tunnel: true },
      ),
      {
        class: 'rail',
        subclass: 'rail',
        lines: [
          [
            [0, 0.75],
            [1, 0.75],
          ],
        ],
      } as TerrainTransportationFeature,
    ];
    const context0 = context();
    rail.added(object, tile(features), context0);
    // Two pinned stations set the height before any beam is drawn.
    expect(rail.network.elevation(100, 200)).toBeCloseTo(12 + (4 * 30) / 260, 6);
    guideways.added(object, tile(features), context0);
    // Pinned stations at both ends: straight between their outlines (x 70 to 330).
    expect(rail.network.elevation(200, 200)).toBeCloseTo(14, 6);
    expect(rail.network.elevation(300, 200)).toBeCloseTo(12 + (4 * 230) / 260, 6);
    expect(rail.network.elevation(200, 300)).toBeUndefined();
    // The building passage carries track too.
    expect(rail.network.nearest(300, 200, 1)?.tags.detail).toBe('monorail');
    guideways.dispose();
  });
});

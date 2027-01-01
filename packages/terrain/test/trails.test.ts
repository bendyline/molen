import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import type {
  TerrainBuildingFeature,
  TerrainLandcoverFeature,
  TerrainSemanticPoint,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '../src/semantic-types';
import { createTerrainSurfaceObject } from '../src/surface-client';
import { resolveTerrainSurfaceStyle } from '../src/surface-styles';
import {
  BRIDLEWAY_WIDTH,
  FIELD_PATH_WIDTH,
  TRAIL_WIDTH,
  terrainTrailGround,
  WOODS_WAY_TONE,
  withTerrainTrails,
} from '../src/trails';
import { isUnpavedTransport, transportWidth } from '../src/transport-features';

/** Trails (OSM highway=path) told from a town's walks by the ground they cross. */

const SIZE = 400;
const rectangle = (u0: number, v0: number, u1: number, v1: number): TerrainSemanticPoint[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
  [u0, v0],
];
const land = (
  kind: string,
  box: [number, number, number, number] = [0, 0, 1, 1],
  extra: Partial<TerrainLandcoverFeature> = {},
): TerrainLandcoverFeature => ({
  class: kind,
  polygons: [{ outer: rectangle(...box) }],
  ...extra,
});
/** A way across the tile, `v` of the way down it. */
const way = (
  subclass: string,
  v = 0.5,
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({
  class: 'path',
  subclass,
  lines: [
    [
      [0, v],
      [1, v],
    ],
  ],
  ...extra,
});
/** Two rows of houses along v = 0.5. */
const houses = (): TerrainBuildingFeature[] =>
  Array.from({ length: 24 }, (_, i) => {
    const u = (Math.floor(i / 2) + 0.5) / 12,
      v = i % 2 ? 0.46 : 0.54;
    return {
      id: i,
      class: 'residential',
      polygons: [{ outer: rectangle(u - 0.01, v - 0.01, u + 0.01, v + 0.01) }],
    };
  });
const tile = (
  landcover: TerrainLandcoverFeature[],
  transportation: TerrainTransportationFeature[],
  buildings: TerrainBuildingFeature[] = [],
): TerrainSemanticTile => ({
  format: 'molen/terrain-semantics@1',
  landcover,
  water: [],
  buildings,
  transportation,
});
const one = (semantic: TerrainSemanticTile): TerrainTransportationFeature => {
  const ways = withTerrainTrails(semantic, SIZE).transportation;
  expect(ways).toHaveLength(1);
  return ways[0] as TerrainTransportationFeature;
};

describe('trails', () => {
  it('makes a path through woods or open country trodden earth, as narrow as a tread', () => {
    for (const ground of [[land('forest')], [land('grassland')], [land('nature_reserve')]]) {
      const trail = one(tile(ground, [way('path')]));
      expect(trail).toMatchObject({ subclass: 'path', surface: 'ground', width: TRAIL_WIDTH });
      expect(isUnpavedTransport(trail)).toBe(true);
      expect(transportWidth(trail)).toBe(TRAIL_WIDTH);
    }
    expect(one(tile([land('wood')], [way('bridleway')])).width).toBe(BRIDLEWAY_WIDTH);
  });

  it('lays gravel, not slabs, on a footway out of town and on a park path', () => {
    // Britain maps its public footpaths over the fells as footways.
    expect(one(tile([land('grassland')], [way('footway')]))).toMatchObject({
      surface: 'fine_gravel',
      width: FIELD_PATH_WIDTH,
    });
    const path = one(tile([land('park')], [way('path')]));
    expect(path.surface).toBe('fine_gravel');
    expect(transportWidth(path)).toBe(2.4);
  });

  it('leaves a town its paving, by its houses or its land use', () => {
    for (const semantic of [
      tile([land('residential')], [way('path')]),
      tile([land('grassland')], [way('path')], houses()),
      tile([land('park')], [way('footway')]),
      // Neither land nor buildings: nothing to tell by.
      tile([], [way('path')]),
    ])
      expect(withTerrainTrails(semantic, SIZE)).toBe(semantic);
  });

  it('lets mapped woods stand over the park or estate they grow in, and classified ones under it', () => {
    const classified = land('forest', [0, 0, 1, 1], { evidence: 'classified' });
    // One house far off: without any footprint, residential land is read as built up throughout.
    const at = (...cover: TerrainLandcoverFeature[]) =>
      terrainTrailGround(tile(cover, [], houses().slice(0, 1)), SIZE)(200, 200);
    expect(at(land('park'), land('wood'))).toBe('woods');
    expect(at(land('wood'), land('residential'))).toBe('woods');
    expect(at(classified, land('park'))).toBe('green');
    expect(at(classified, land('residential'))).toBe('town');
    expect(at(classified)).toBe('woods');
    expect(at(classified, land('nature_reserve'))).toBe('woods');
    expect(at(land('nature_reserve'))).toBe('open');
  });

  it('keeps what is mapped, and every other way', () => {
    const ways = [
      way('path', 0.1, { surface: 'asphalt' }),
      way('path', 0.2, { bridge: true }),
      way('path', 0.3, { tunnel: true }),
      way('cycleway', 0.4),
      way('steps', 0.5),
      way('sidewalk', 0.6),
      way('track', 0.7),
      { ...way('residential', 0.8), class: 'minor_road' },
    ];
    const semantic = tile([land('forest')], ways);
    expect(withTerrainTrails(semantic, SIZE)).toBe(semantic);
    expect(one(tile([land('forest')], [way('path', 0.5, { width: 3 })])).width).toBe(3);
  });

  it('parts the lines of one feature by the ground each crosses', () => {
    const both = way('path', 0.25, {
      name: 'Loop',
      lines: [way('path', 0.25).lines[0] as never, way('path', 0.75).lines[0] as never],
    });
    const semantic = tile(
      [land('residential', [0, 0, 1, 0.5]), land('forest', [0, 0.5, 1, 1])],
      [both],
    );
    const ways = withTerrainTrails(semantic, SIZE).transportation;
    expect(ways.map((w) => [w.name, w.surface, w.lines[0]?.[0]?.[1]])).toEqual([
      ['Loop', undefined, 0.25],
      ['Loop', 'ground', 0.75],
    ]);
    // The tile it was given is untouched: other readers hold it.
    expect(semantic.transportation[0]).toBe(both);
    expect(both.lines).toHaveLength(2);
  });

  it('is painted earth without slabs, shoulders or ruts, and darker in the woods', () => {
    const style = resolveTerrainSurfaceStyle();
    const trail = new THREE.Color(style.trail);
    const painted = (landcover: TerrainLandcoverFeature[], subclass: string) => {
      const semantic = withTerrainTrails(tile(landcover, [way(subclass)]), SIZE);
      const context = {
        address: { level: 3, x: 0, z: 0 },
        tileSize: SIZE,
        origin: [0, 0],
        pyramid: {
          name: 'trail-test',
          origin: [0, 0],
          rootSize: 3200,
          minLevel: 0,
          maxLevel: 3,
          tileResolution: 3,
          height: { min: 0, max: 20 },
          layers: [],
          skirts: false,
        },
        descriptor: {},
        heightfield: new Heightfield(new Float32Array(9), 3, 3, {
          origin: [0, 0],
          worldSize: [SIZE, SIZE],
          height: { min: 0, max: 20 },
        }),
        signal: new AbortController().signal,
      } as unknown as TerrainPyramidTileLayerContext;
      const seen = new Set<string>();
      createTerrainSurfaceObject(semantic, context, { details: { roadSigns: false } }).traverse(
        (child) => {
          const color = (
            (child as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
          )?.getAttribute('color');
          for (let i = 0; color && i < color.count; i++)
            seen.add([color.getX(i), color.getY(i), color.getZ(i)].map((c) => c.toFixed(2)).join());
        },
      );
      return [...seen];
    };
    const key = (color: THREE.Color, tone = 1) =>
      [color.r * tone, color.g * tone, color.b * tone].map((c) => c.toFixed(2)).join();
    expect(painted([land('grassland')], 'path')).toEqual([key(trail)]);
    expect(painted([land('forest')], 'path')).toEqual([key(trail, WOODS_WAY_TONE)]);
    // A forest road and its wheel ruts stand in the same shade.
    expect(painted([land('forest')], 'track').sort()).toEqual(
      [
        key(new THREE.Color(style.dirt), WOODS_WAY_TONE),
        key(new THREE.Color('#8c795b'), WOODS_WAY_TONE),
      ].sort(),
    );
  });
});

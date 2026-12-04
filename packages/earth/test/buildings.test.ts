// The Earth view's building answers (buildings.ts) over a fake worldgen: hits turned into
// latitude/longitude with their door, the walker's building and the buildingchange tracker.

import {
  createEmptyTerrainSemanticTile,
  type TerrainPyramidTileAddress,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import type {
  WorldgenBuildingHit,
  WorldgenBuildingQuery,
} from '@bendyline/molen-worldgen-earth/client';
import { describe, expect, it } from 'vitest';
import { findEarthBuildings } from '../src/client/building-search';
import {
  BUILDING_WATCH_MS,
  type EarthBuildingChange,
  EarthBuildingWatch,
  earthBuildingHit,
  queryEarthBuildings,
  walkerBuildingAt,
} from '../src/client/buildings';

/** World X/Z to a made-up latitude/longitude: a metre is 1e-5 degrees, north is -Z. */
const toGeo = (x: number, z: number) => ({ latitude: -z * 1e-5, longitude: x * 1e-5 });
const toWorld = (latitude: number, longitude: number): [number, number] => [
  longitude * 1e5,
  -latitude * 1e5,
];

const hall: WorldgenBuildingHit = {
  kind: 'building',
  id: 'hall',
  class: 'building',
  outlines: [
    [
      [0, 0],
      [40, 0],
      [40, 30],
      [0, 30],
    ],
  ],
  bounds: [0, 0, 40, 30],
  distance: 0,
  area: 1200,
  tags: { aeroway: 'terminal' },
  use: 'terminal',
  interior: {
    identity: 'f:hall',
    profile: 'station',
    loaded: true,
    doors: [
      // On the north wall (-Z), opening south into the hall.
      {
        id: 'f:hall#door0',
        position: [20, 0, 0],
        inward: [0, 1],
        width: 2,
        open: false,
        locked: false,
      },
      // On the east wall, opening west.
      {
        id: 'f:hall#door1',
        position: [40, 0, 15],
        inward: [-1, 0],
        width: 2,
        open: true,
        locked: false,
      },
    ],
  },
};
const shed: WorldgenBuildingHit = {
  kind: 'building',
  id: 'shed',
  outlines: [
    [
      [50, 0],
      [55, 0],
      [55, 5],
      [50, 5],
    ],
  ],
  bounds: [50, 0, 55, 5],
  distance: 4,
  area: 25,
};

describe('Earth building answers', () => {
  it('turns a hit into latitude/longitude, square metres and the nearest door', () => {
    const near = earthBuildingHit(hall, toGeo, 1, [45, 15]);
    // West, south, east, north: the hall spans 40 m east and 30 m south of the origin.
    near.bounds.forEach((value, i) => {
      expect(value).toBeCloseTo([0, -30e-5, 40e-5, 0][i] as number, 12);
    });
    expect(near.outlines[0]?.[1]?.[0]).toBeCloseTo(40e-5, 12);
    expect(near.area).toBe(1200);
    expect(near.use).toBe('terminal');
    expect(near.tags).toEqual({ aeroway: 'terminal' });
    // From the east, the east door; its way in faces west.
    expect(near.interior).toMatchObject({ profile: 'station', loaded: true });
    expect(near.interior?.door).toMatchObject({ id: 'f:hall#door1', open: true, locked: false });
    expect(near.interior?.door?.heading).toBeCloseTo((3 * Math.PI) / 2, 9);
    expect(near.interior?.door?.longitude).toBeCloseTo(40e-5, 12);
    // From the north, the north door, entered heading south.
    const north = earthBuildingHit(hall, toGeo, 1, [20, -10]);
    expect(north.interior?.door?.id).toBe('f:hall#door0');
    expect(north.interior?.door?.heading).toBeCloseTo(Math.PI, 9);
    // Without an interior there is no `interior` at all.
    expect('interior' in earthBuildingHit(shed, toGeo)).toBe(false);
  });

  it('asks worldgen in world units and caps the radius, defaulting the count', () => {
    const asked: Array<[number, number, number | undefined, WorldgenBuildingQuery | undefined]> =
      [];
    const renderers = {
      buildingsNear: (
        x: number,
        z: number,
        radius?: number,
        query?: WorldgenBuildingQuery,
      ): WorldgenBuildingHit[] => {
        asked.push([x, z, radius, query]);
        return [hall];
      },
    };
    const place = toGeo(10, 10);
    const found = queryEarthBuildings(
      renderers,
      { ...place, radius: 5_000, match: ['terminal'], minArea: 500, sort: 'area' },
      toWorld,
      toGeo,
    );
    expect(found.map((hit) => hit.id)).toEqual(['hall']);
    expect(asked[0]?.[0]).toBeCloseTo(10, 6);
    expect(asked[0]?.[1]).toBeCloseTo(10, 6);
    expect(asked[0]?.[2]).toBe(2_000);
    expect(asked[0]?.[3]).toEqual({ match: ['terminal'], minArea: 500, sort: 'area', limit: 16 });
    queryEarthBuildings(renderers, place, toWorld, toGeo);
    expect(asked[1]?.[2]).toBe(30);
    expect(queryEarthBuildings(undefined, place, toWorld, toGeo)).toEqual([]);
  });

  it('says whether the walker is in a building, on its footprint or beside it', () => {
    let room: string | undefined;
    let hits: WorldgenBuildingHit[] = [];
    const renderers = { buildingsNear: () => hits, interiorAt: () => room };
    expect(walkerBuildingAt(renderers, [20, 0, 15], 6, toGeo)).toBeUndefined();
    hits = [hall, shed];
    expect(walkerBuildingAt(renderers, [20, 0, 15], 6, toGeo)?.where).toBe('footprint');
    room = 'f:hall';
    expect(walkerBuildingAt(renderers, [20, 0, 15], 6, toGeo)).toMatchObject({
      id: 'hall',
      where: 'inside',
    });
    // Rooms that are not among the buildings near are no answer: the nearest footprint is.
    room = 'f:elsewhere';
    hits = [shed];
    expect(walkerBuildingAt(renderers, [46, 0, 2], 6, toGeo)).toMatchObject({
      id: 'shed',
      where: 'beside',
      distance: 4,
    });
  });

  it('announces a change of building, or of where in it, once, and leaving it', () => {
    const changes: EarthBuildingChange[] = [];
    const watch = new EarthBuildingWatch((change) => changes.push(change));
    let where: 'inside' | 'footprint' | 'beside' = 'beside';
    let id = 'hall';
    const look = () => ({ ...earthBuildingHit(hall, toGeo), id, where });
    watch.update(0, look);
    watch.update(BUILDING_WATCH_MS / 2, look);
    watch.update(BUILDING_WATCH_MS, look);
    expect(changes).toHaveLength(1);
    expect(changes[0]?.building?.where).toBe('beside');
    expect(changes[0]?.previous).toBeUndefined();
    where = 'inside';
    // Not before its next look.
    watch.update(BUILDING_WATCH_MS * 1.5, look);
    expect(changes).toHaveLength(1);
    watch.update(BUILDING_WATCH_MS * 2, look);
    expect(changes[1]).toMatchObject({
      building: { id: 'hall', where: 'inside' },
      previous: { id: 'hall', where: 'beside' },
    });
    id = 'shed';
    watch.update(BUILDING_WATCH_MS * 3, look);
    expect(changes[2]?.previous).toEqual({ id: 'hall', where: 'inside' });
    // No walker on foot: left at once, and only once.
    watch.update(BUILDING_WATCH_MS * 3 + 1, undefined);
    watch.update(BUILDING_WATCH_MS * 4, undefined);
    expect(changes).toHaveLength(4);
    expect(changes[3]).toEqual({ building: undefined, previous: { id: 'shed', where: 'inside' } });
  });
});

describe('finding buildings before they stream', () => {
  const LEVEL = 15;
  const RAD = Math.PI / 180;
  /** Web Mercator tile coordinates at the detail level, and back. */
  const tileX = (longitude: number) => ((longitude + 180) / 360) * 2 ** LEVEL;
  const tileY = (latitude: number) =>
    ((1 - Math.log(Math.tan(latitude * RAD) + 1 / Math.cos(latitude * RAD)) / Math.PI) / 2) *
    2 ** LEVEL;
  const longitudeOf = (x: number) => (x / 2 ** LEVEL) * 360 - 180;
  const latitudeOf = (y: number) =>
    Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** LEVEL))) / RAD;
  // A terminal straddling the east edge of tile A, its check-in desk on A's side.
  const ax = Math.floor(tileX(-122.31));
  const ay = Math.floor(tileY(47.45));
  const place = { latitude: latitudeOf(ay + 0.5), longitude: longitudeOf(ax + 1) };
  const rect = (u0: number, v0: number, u1: number, v1: number) => ({
    outer: [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ] as [number, number][],
  });
  const tiles = (extraA: Partial<TerrainSemanticTile> = {}) => {
    const empty = createEmptyTerrainSemanticTile();
    return new Map<string, TerrainSemanticTile>([
      [
        `${ax}/${ay}`,
        {
          ...empty,
          buildings: [
            {
              id: 'term',
              class: 'building',
              name: 'Terminal 1',
              polygons: [rect(0.8, 0.4, 1, 0.6)],
            },
            {
              id: 'shed',
              class: 'building',
              subclass: 'shed',
              polygons: [rect(0.3, 0.3, 0.32, 0.32)],
            },
          ],
          pois: [{ class: 'check_in', point: [0.9, 0.5] }],
          ...extraA,
        },
      ],
      [
        `${ax + 1}/${ay}`,
        {
          ...empty,
          buildings: [{ id: 'term', class: 'building', polygons: [rect(0, 0.4, 0.2, 0.6)] }],
        },
      ],
    ]);
  };
  const detail = (map: Map<string, TerrainSemanticTile>, read: string[] = []) => ({
    level: LEVEL,
    load: async (address: TerrainPyramidTileAddress) => {
      read.push(`${address.x}/${address.z}`);
      return map.get(`${address.x}/${address.z}`) ?? createEmptyTerrainSemanticTile();
    },
  });

  it('reads the detail tiles round a place, merging a building cut by a tile edge, with its use', async () => {
    const read: string[] = [];
    const found = await findEarthBuildings(
      { detail: detail(tiles(), read) },
      { ...place, radius: 300 },
    );
    expect(found.map((hit) => hit.id)).toEqual(['term']);
    const [terminal] = found;
    expect(terminal).toMatchObject({
      kind: 'building',
      name: 'Terminal 1',
      use: 'terminal',
      distance: 0,
    });
    expect(terminal?.outlines).toHaveLength(2);
    // Both pieces: 0.4 by 0.2 of a tile some 827 m across at this latitude.
    const side = (40_075_016.686 * Math.cos(latitudeOf(ay + 0.5) * RAD)) / 2 ** LEVEL;
    expect(terminal?.area).toBeCloseTo(0.4 * 0.2 * side * side, -2);
    expect(terminal?.bounds[0]).toBeCloseTo(longitudeOf(ax + 0.8), 9);
    expect(terminal?.bounds[2]).toBeCloseTo(longitudeOf(ax + 1.2), 9);
    // No doors before a building is generated.
    expect(terminal?.interior).toBeUndefined();
    expect(read).toContain(`${ax}/${ay}`);
    expect(read).toContain(`${ax + 1}/${ay}`);
    // Filters as view.buildings has them.
    const query = { ...place, radius: 1_000 };
    const search = { detail: detail(tiles()) };
    expect(
      (await findEarthBuildings(search, { ...query, match: ['terminal'] })).map((hit) => hit.id),
    ).toEqual(['term']);
    expect(
      (await findEarthBuildings(search, { ...query, match: ['shed'] })).map((hit) => hit.id),
    ).toEqual(['shed']);
    expect(await findEarthBuildings(search, { ...query, enterable: true })).toEqual([]);
    expect((await findEarthBuildings(search, { ...query, sort: 'area', limit: 1 }))[0]?.id).toBe(
      'term',
    );
  });

  it('reads the land under a building from the feature tiles, for the land rules', async () => {
    // A hall with three traveller services and no check-in desk: a terminal only on airport land.
    const hall = tiles({
      buildings: [{ id: 'hall', class: 'building', polygons: [rect(0.5, 0.4, 0.7, 0.6)] }],
      pois: ['car_rental', 'information', 'ticket'].map((cls, i) => ({
        id: `p${i}`,
        class: cls,
        point: [0.6, 0.5] as [number, number],
      })),
    });
    const at = { latitude: latitudeOf(ay + 0.5), longitude: longitudeOf(ax + 0.6), radius: 100 };
    const plain = await findEarthBuildings({ detail: detail(hall) }, at);
    expect(plain[0]?.use).toBeUndefined();
    const field = createEmptyTerrainSemanticTile();
    const contexts: string[] = [];
    const features = {
      maxLevel: 13,
      load: async (address: TerrainPyramidTileAddress) => {
        contexts.push(`${address.level}/${address.x}/${address.z}`);
        return { ...field, landcover: [{ class: 'aerodrome', polygons: [rect(0, 0, 1, 1)] }] };
      },
    };
    const airport = await findEarthBuildings({ detail: detail(hall), features }, at);
    expect(airport.find((hit) => hit.id === 'hall')?.use).toBe('terminal');
    // The zoom-13 tile holding the detail tiles, read once.
    expect(new Set(contexts)).toEqual(new Set([`13/${ax >> 2}/${ay >> 2}`]));
  });

  it('answers from the buildings the view has generated, with their rooms, and reads no more', async () => {
    const read: string[] = [];
    const generated = {
      ...earthBuildingHit(hall, toGeo),
      id: 'term',
      distance: 0,
    };
    const found = await findEarthBuildings(
      {
        detail: detail(tiles(), read),
        resident: {
          has: (address) => address.x === ax + 1 && address.z === ay,
          hits: () => [generated],
        },
      },
      { ...place, radius: 300 },
    );
    expect(found[0]?.interior?.profile).toBe('station');
    expect(read).not.toContain(`${ax + 1}/${ay}`);
  });

  it('gives up on abort and on its deadline, frames or not, and refuses a huge search', async () => {
    const never = { level: LEVEL, load: () => new Promise<undefined>(() => {}) };
    const gone = new AbortController();
    gone.abort();
    await expect(
      findEarthBuildings({ detail: never }, place, { signal: gone.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    const later = new AbortController();
    const pending = findEarthBuildings({ detail: never }, place, { signal: later.signal });
    later.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await expect(
      findEarthBuildings({ detail: never }, place, { timeoutMs: 20 }),
    ).rejects.toMatchObject({ name: 'TimeoutError' });
    await expect(
      findEarthBuildings({ detail: { ...never, level: 18 } }, { ...place, radius: 2_000 }),
    ).rejects.toThrow(/smaller radius/);
  });
});

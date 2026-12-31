import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/client';
import { Heightfield, wgs84ToWorld, worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { WorldgenBuildingHit } from '@bendyline/molen-worldgen-earth/client';
import {
  createMapOverrideSet,
  type StructurePlacement,
} from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthSiteSurvey, surveyEarth, surveyWayKind } from '../src/client/site-survey';

const empty = (): TerrainSemanticTile => ({
  format: 'molen/terrain-semantics@1',
  landcover: [],
  water: [],
  transportation: [],
  buildings: [],
});
/** A pyramid of 15 levels whose finest tiles are 1 km; level-14 tiles are 2 km. */
const ROOT = 1000 * 2 ** 15;
const context = (
  origin: [number, number],
  tileSize: number,
  level = 15,
): TerrainPyramidTileLayerContext => ({
  address: { level, x: Math.floor(origin[0] / tileSize), z: Math.floor(origin[1] / tileSize) },
  pyramid: {
    origin: [0, 0],
    rootSize: ROOT,
    maxLevel: 15,
  } as unknown as TerrainPyramidTileLayerContext['pyramid'],
  descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
  origin,
  tileSize,
  heightfield: new Heightfield(new Float32Array(4), 2, 2, {
    origin,
    worldSize: [tileSize, tileSize],
    height: { min: 0, max: 1 },
  }),
  surfaceResolution: 2,
  signal: new AbortController().signal,
});

/** A 1 km tile at the origin: a named avenue, an unnamed lane, a railway, a footpath, a tunnel, a river and a pond. */
function block(): TerrainSemanticTile {
  const tile = empty();
  tile.transportation = [
    {
      id: 1,
      class: 'major_road',
      subclass: 'primary',
      name: 'Buena Road',
      width: 12,
      lines: [
        [
          [0.5, 0],
          [0.5, 1],
        ],
      ],
    },
    // Unnamed: the locator would leave it out.
    {
      class: 'minor_road',
      subclass: 'residential',
      lines: [
        [
          [0.3, 0.4],
          [0.7, 0.4],
        ],
      ],
    },
    {
      id: 7,
      class: 'rail',
      name: 'Valley Subdivision',
      lines: [
        [
          [0.55, 0],
          [0.55, 1],
        ],
      ],
    },
    {
      class: 'path',
      subclass: 'footway',
      lines: [
        [
          [0.45, 0.45],
          [0.45, 0.55],
        ],
      ],
    },
    {
      class: 'highway',
      name: 'Under Tunnel',
      tunnel: true,
      layer: -1,
      lines: [
        [
          [0.48, 0],
          [0.48, 1],
        ],
      ],
    },
    // Crosses no ground.
    {
      class: 'ferry',
      lines: [
        [
          [0.4, 0.5],
          [0.6, 0.5],
        ],
      ],
    },
    // Far from every query below.
    {
      class: 'minor_road',
      lines: [
        [
          [0.05, 0.05],
          [0.1, 0.05],
        ],
      ],
    },
  ];
  tile.water = [
    {
      id: 'pond',
      class: 'water',
      polygons: [
        {
          outer: [
            [0.46, 0.46],
            [0.49, 0.46],
            [0.49, 0.49],
            [0.46, 0.49],
          ],
        },
      ],
    },
    {
      class: 'stream',
      lines: [
        [
          [0.4, 0.6],
          [0.6, 0.6],
        ],
      ],
    },
  ];
  return tile;
}

describe('EarthSiteSurvey', () => {
  it('keeps every way that touches the ground, named or not, with its drawn width', () => {
    const survey = new EarthSiteSurvey();
    survey.observer.added(new THREE.Group(), block(), context([0, 0], 1000));
    const found = survey.query(500, 500, 120);
    expect(found.complete).toBe(true);
    expect(found.level).toBe(15);
    const byClass = new Map(found.ways.map((way) => [way.feature.class, way]));
    expect([...byClass.keys()].sort()).toEqual([
      'highway',
      'major_road',
      'minor_road',
      'path',
      'rail',
    ]);
    expect(byClass.get('rail')?.kind).toBe('rail');
    expect(byClass.get('path')?.kind).toBe('path');
    expect(byClass.get('major_road')?.width).toBe(12);
    // A road with no width mapped is drawn at its class's carriageway width (a residential street's).
    expect(byClass.get('minor_road')?.width).toBe(6);
    expect(byClass.get('minor_road')?.kind).toBe('street');
    expect(byClass.get('highway')?.feature.tunnel).toBe(true);
    // Clipped to the 240 m square: the avenue runs from z 380 to 620.
    expect(byClass.get('major_road')?.lines).toEqual([
      [
        [500, 380],
        [500, 620],
      ],
    ]);
    // The lane runs x 300..700, cut to 380..620.
    expect(byClass.get('minor_road')?.lines).toEqual([
      [
        [380, 400],
        [620, 400],
      ],
    ]);
    // Water: the pond whole, the stream clipped.
    expect(found.water).toHaveLength(2);
    const pond = found.water.find((entry) => entry.feature.id === 'pond');
    expect(pond?.outlines[0]).toHaveLength(4);
    const stream = found.water.find((entry) => entry.feature.class === 'stream');
    expect(stream?.lines).toEqual([
      [
        [400, 600],
        [600, 600],
      ],
    ]);
    expect(stream?.width).toBe(2);
    expect(surveyWayKind({ class: 'aeroway', subclass: 'runway', lines: [] })).toBe('runway');
    expect(surveyWayKind({ class: 'ferry', lines: [] })).toBeUndefined();
    // The stands and jet bridges an airport's facilities lay out are not ways to keep clear of.
    expect(surveyWayKind({ class: 'aeroway', subclass: 'jet_bridge', lines: [] })).toBeUndefined();
    expect(
      surveyWayKind({
        class: 'aeroway',
        subclass: 'parking_position',
        tags: { 'molen:stand': 'gate' },
        lines: [],
      }),
    ).toBeUndefined();
    expect(surveyWayKind({ class: 'aeroway', subclass: 'parking_position', lines: [] })).toBe(
      'runway',
    );
  });

  it('reads the finest tiles, falls back where they are missing, and drops evicted tiles', () => {
    const survey = new EarthSiteSurvey();
    // A coarse 2 km tile (level 14) holding a generalized road where the fine tile has the real one.
    const coarse = empty();
    coarse.transportation = [
      {
        class: 'major_road',
        name: 'Generalized',
        lines: [
          [
            [0.26, 0],
            [0.26, 1],
          ],
        ],
      },
    ];
    const coarseObject = new THREE.Group();
    survey.observer.added(coarseObject, coarse, context([0, 0], 2000, 14));
    // Only the coarse tile: an answer, but not complete.
    let found = survey.query(500, 500, 120);
    expect(found.complete).toBe(false);
    expect(found.level).toBe(14);
    expect(found.ways.map((way) => way.feature.name)).toEqual(['Generalized']);
    // The fine tile arrives: it replaces the coarse one there.
    const fine = new THREE.Group();
    survey.observer.added(fine, block(), context([0, 0], 1000));
    found = survey.query(500, 500, 120);
    expect(found.complete).toBe(true);
    expect(found.ways.some((way) => way.feature.name === 'Generalized')).toBe(false);
    // Across the edge of the fine tile, its neighbor at level 15 is missing: incomplete, and the
    // coarse tile answers for the part the fine one does not cover.
    found = survey.query(990, 500, 30);
    expect(found.complete).toBe(false);
    expect(found.level).toBe(15);
    // Evicted: gone from the answers.
    survey.observer.removed(fine);
    found = survey.query(500, 500, 120);
    expect(found.level).toBe(14);
    expect(found.ways.map((way) => way.feature.name)).toEqual(['Generalized']);
    survey.observer.removed(coarseObject);
    found = survey.query(500, 500, 120);
    expect(found).toEqual({ complete: false, level: undefined, ways: [], water: [] });
  });

  it('reads the copy of a rebuilt tile that came last, and one way per map id across tiles', () => {
    const survey = new EarthSiteSurvey();
    const before = block();
    const after = block();
    // An override cleared the lane from the rebuilt tile.
    after.transportation = after.transportation.filter((way) => way.subclass !== 'residential');
    survey.observer.added(new THREE.Group(), before, context([0, 0], 1000));
    survey.observer.added(new THREE.Group(), after, context([0, 0], 1000));
    expect(
      survey.query(500, 500, 120).ways.some((way) => way.feature.subclass === 'residential'),
    ).toBe(false);
    // The avenue continues into the tile south of it, under the same id.
    const south = empty();
    south.transportation = [
      {
        id: 1,
        class: 'major_road',
        subclass: 'primary',
        name: 'Buena Road',
        width: 12,
        lines: [
          [
            [0.5, -0.01],
            [0.5, 1],
          ],
        ],
      },
    ];
    survey.observer.added(new THREE.Group(), south, context([0, 1000], 1000));
    const found = survey.query(500, 1000, 50);
    expect(found.complete).toBe(true);
    const avenue = found.ways.filter((way) => way.feature.name === 'Buena Road');
    expect(avenue).toHaveLength(1);
    expect(avenue[0]?.lines).toHaveLength(2);
    survey.clear();
    expect(survey.query(500, 500, 120).ways).toEqual([]);
  });

  it('puts a survey together with buildings, landmarks loaded or not, and overrides', () => {
    // A metric frame on the equator: world meters are Web Mercator meters.
    const toGeo = (x: number, z: number) => {
      const [longitude, latitude] = worldToWgs84(1, x, z);
      return { latitude, longitude };
    };
    const toWorld = (latitude: number, longitude: number): [number, number] =>
      wgs84ToWorld(1, longitude, latitude);
    const tiles = new EarthSiteSurvey();
    tiles.observer.added(new THREE.Group(), block(), context([0, 0], 1000));
    const here = toGeo(500, 500);
    const at = (x: number, z: number): [number, number] => {
      const place = toGeo(x, z);
      return [place.longitude, place.latitude];
    };
    const building = (
      id: string,
      x: number,
      z: number,
      override?: string,
    ): WorldgenBuildingHit => ({
      kind: 'building',
      id,
      outlines: [
        [
          [x, z],
          [x + 10, z],
          [x + 10, z + 10],
          [x, z + 10],
        ],
      ],
      bounds: [x, z, x + 10, z + 10],
      distance: Math.hypot(x - 500, z - 500),
      area: 100,
      ...(override !== undefined ? { override } : {}),
    });
    const minLevels: (number | undefined)[] = [];
    const placement = (id: string, x: number, z: number, extra: Partial<StructurePlacement> = {}) =>
      ({
        id,
        title: id,
        asset: id,
        anchor: at(x, z),
        status: 'preview',
        source: 'test',
        ...extra,
      }) as StructurePlacement;
    let loaded = true;
    const set = createMapOverrideSet([
      { id: 'park', area: { center: at(540, 540), size: [20, 20] } },
      { id: 'far', area: { center: at(5000, 5000), size: [20, 20] } },
    ]);
    const survey = surveyEarth(
      {
        tiles,
        buildings: {
          buildingsNear: (_x, _z, _radius, query) => {
            minLevels.push(query?.minLevel);
            return [
              building('house', 520, 520),
              building('park-pavilion', 540, 540, 'park'),
              {
                ...building('needle', 560, 480),
                kind: 'landmark',
              },
            ];
          },
          structureFrames: () => [
            {
              entry: placement('needle', 560, 480),
              position: [560, 0, 480],
              heading: 0,
              scale: [1, 1, 1],
              drawn: true,
              distance: 60,
            },
          ],
        },
        structures: {
          isLoaded: () => loaded,
          query: () => [
            placement('needle', 560, 480),
            // Still loading: in the catalog, not placed on any tile yet.
            placement('tower', 450, 450, {
              bounds: [at(440, 460)[0], at(440, 460)[1], at(460, 440)[0], at(460, 440)[1]],
            }),
            placement('override.park.slide', 540, 540, { source: 'molen:map-override' }),
            placement('distant', 900, 900),
          ],
        },
        overrides: set,
        toWorld,
        toGeo,
      },
      { latitude: here.latitude, longitude: here.longitude },
    );
    expect(survey.radius).toBe(120);
    expect(survey.complete).toBe(true);
    expect(minLevels).toEqual([15]);
    // The tunnel is a highway's: a motorway, flagged.
    expect(survey.ways.map((way) => way.kind).sort()).toEqual([
      'motorway',
      'path',
      'rail',
      'street',
      'street',
    ]);
    const rail = survey.ways.find((way) => way.kind === 'rail');
    expect(rail?.id).toBe('7');
    expect(rail?.name).toBe('Valley Subdivision');
    expect(rail?.lines[0]?.[0]?.[0]).toBeCloseTo(at(550, 380)[0], 9);
    expect(survey.ways.find((way) => way.tunnel === true)?.layer).toBe(-1);
    // Buildings only, in degrees; an override's own flagged.
    expect(survey.buildings.map((hit) => [hit.id, hit.override])).toEqual([
      ['house', undefined],
      ['park-pavilion', 'park'],
    ]);
    expect(survey.buildings[0]?.outlines[0]?.[0]?.[0]).toBeCloseTo(at(520, 520)[0], 9);
    // Landmarks from the catalog: the placed one loaded, the one still loading not.
    expect(survey.landmarks.map((landmark) => [landmark.id, landmark.loaded])).toEqual([
      ['needle', true],
      ['tower', false],
    ]);
    expect(survey.landmarks[1]?.bounds).toBeDefined();
    expect(survey.overrides.map((override) => override.id)).toEqual(['park']);
    expect(survey.overrides[0]?.ring).toHaveLength(4);
    expect(survey.water).toHaveLength(2);
    expect(survey.water.find((water) => water.outlines !== undefined)?.class).toBe('water');

    // The catalog for the place still loading: not complete.
    loaded = false;
    const partial = surveyEarth(
      {
        tiles,
        structures: { isLoaded: () => loaded, query: () => [] },
        toWorld,
        toGeo,
      },
      { latitude: here.latitude, longitude: here.longitude, radius: 9999 },
    );
    expect(partial.complete).toBe(false);
    expect(partial.radius).toBe(500);
    // No tiles at all.
    expect(surveyEarth({ toWorld, toGeo }, { latitude: 0, longitude: 0 })).toEqual({
      center: [0, 0],
      radius: 120,
      complete: false,
      ways: [],
      water: [],
      buildings: [],
      landmarks: [],
      overrides: [],
    });
  });

  it('answers a dense tile well under a millisecond once it is indexed', () => {
    const survey = new EarthSiteSurvey();
    const tile = empty();
    // A 40 × 40 street grid with alleys: 3,200 ways, about 13,000 points.
    for (let i = 0; i < 40; i++) {
      const t = (i + 0.5) / 40;
      const line = (from: [number, number], to: [number, number]) => {
        const points: [number, number][] = [];
        for (let s = 0; s <= 3; s++)
          points.push([
            from[0] + ((to[0] - from[0]) * s) / 3,
            from[1] + ((to[1] - from[1]) * s) / 3,
          ]);
        return points;
      };
      for (let j = 0; j < 20; j++) {
        const a = j / 20;
        const b = (j + 1) / 20;
        tile.transportation.push({ class: 'minor_road', lines: [line([t, a], [t, b])] });
        tile.transportation.push({ class: 'minor_road', lines: [line([a, t], [b, t])] });
      }
    }
    survey.observer.added(new THREE.Group(), tile, context([0, 0], 1000));
    // Judged on the fastest batch after a warm-up. One pass right after the first query ran
    // several times slower than warm ones on a laptop, and 1.07 ms a call on a busy CI runner.
    let count = 0;
    for (let i = 0; i < 20; i++) count += survey.query(480 + i / 2, 500, 120).ways.length;
    let perCall = Infinity;
    for (let batch = 0; batch < 10; batch++) {
      const started = performance.now();
      for (let i = 0; i < 10; i++) count += survey.query(480 + i, 500, 120).ways.length;
      perCall = Math.min(perCall, (performance.now() - started) / 10);
    }
    expect(count).toBeGreaterThan(0);
    // Measured 0.03 to 0.08 ms a call on a laptop.
    expect(perCall).toBeLessThan(1);
  });
});

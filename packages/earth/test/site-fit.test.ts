import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  applyMapOverrides,
  projectWgs84,
  resolveMapOverride,
  unprojectMercator,
} from '@bendyline/molen-worldgen-earth/kernel';
import { describe, expect, it } from 'vitest';
import type { EarthBuildingHit } from '../src/client/building-hit';
import { fitSite, type SiteFit, type SiteFitRequest } from '../src/sites/site-fit';
import type { EarthSurvey, EarthSurveyWay } from '../src/sites/survey';

// On the equator a meter of the site's frame is a Web Mercator meter, so places read off: a
// point [x, z] is x meters east and z meters south of CENTER.
const CENTER: [number, number] = [10, 0];
const [CX, CZ] = projectWgs84(...CENTER);
const geo = (x: number, z: number): [number, number] => {
  const [longitude, latitude] = unprojectMercator(CX + x, CZ + z);
  return [longitude, latitude];
};
const meters = ([longitude, latitude]: readonly [number, number]): [number, number] => {
  const [x, z] = projectWgs84(longitude, latitude);
  return [x - CX, z - CZ];
};
/** A point of a frame turned by compass heading `angle` (radians). */
const turned = (u: number, w: number, angle: number): [number, number] => [
  u * Math.cos(angle) - w * Math.sin(angle),
  u * Math.sin(angle) + w * Math.cos(angle),
];

const survey = (parts: Partial<EarthSurvey> = {}): EarthSurvey => ({
  center: geo(0, 0),
  radius: 300,
  complete: true,
  ways: [],
  water: [],
  buildings: [],
  landmarks: [],
  overrides: [],
  ...parts,
});
const way = (
  id: string,
  points: [number, number][],
  extra: Partial<EarthSurveyWay> = {},
): EarthSurveyWay => ({
  id,
  kind: 'street',
  class: 'minor_road',
  width: 8,
  lines: [points.map(([x, z]) => geo(x, z))],
  ...extra,
});
const building = (
  id: string,
  [u0, w0, u1, w1]: [number, number, number, number],
  angle = 0,
): EarthBuildingHit => {
  const ring = (
    [
      [u0, w0],
      [u1, w0],
      [u1, w1],
      [u0, w1],
    ] as [number, number][]
  ).map(([u, w]) => geo(...turned(u, w, angle)));
  const lons = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  return {
    kind: 'building',
    id,
    outlines: [ring],
    bounds: [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)],
    distance: 0,
  };
};
const request = (extra: Partial<SiteFitRequest> = {}): SiteFitRequest => ({
  seed: { center: geo(0, 0), heading: 0 },
  size: { min: [20, 20], preferred: [40, 30], max: [80, 60] },
  ...extra,
});
/** The site's edges in its own frame, meters about CENTER: [west, north, east, south] at heading 0. */
const edges = (fit: SiteFit): [number, number, number, number] => {
  const area = fit.area;
  if (area === undefined) throw new Error('no area');
  const [cx, cz] = meters(area.center);
  return [
    cx - area.size[0] / 2,
    cz - area.size[1] / 2,
    cx + area.size[0] / 2,
    cz + area.size[1] / 2,
  ];
};
/** Four streets round a block: centers at u ±halfU and w ±halfW, running on past the corners. */
const streets = (halfU: number, halfW: number, angle = 0, width = 8): EarthSurveyWay[] => [
  way('north', [turned(-halfU - 40, -halfW, angle), turned(halfU + 40, -halfW, angle)], { width }),
  way('south', [turned(-halfU - 40, halfW, angle), turned(halfU + 40, halfW, angle)], { width }),
  way('west', [turned(-halfU, -halfW - 40, angle), turned(-halfU, halfW + 40, angle)], { width }),
  way('east', [turned(halfU, -halfW - 40, angle), turned(halfU, halfW + 40, angle)], { width }),
];

describe('fitSite', () => {
  it('fills a turned block up to its streets, squared to the building it starts from', () => {
    const angle = Math.PI / 6;
    const map = survey({
      ways: streets(50, 35, angle),
      buildings: [
        building('middle', [-10, -7, 10, 7], angle),
        building('corner', [25, -20, 35, -10], angle),
        // Across the east street.
        building('beyond', [60, -5, 70, 5], angle),
      ],
    });
    const fit = fitSite(
      map,
      request({
        // Facing roughly the block's front: the site takes the block's heading, not this one.
        seed: { center: geo(0, 0), heading: angle + 0.2, building: 'middle' },
        size: { min: [20, 20], preferred: [120, 80], max: [150, 100] },
      }),
    );
    expect(fit.ok).toBe(true);
    expect(fit.blockers).toEqual([]);
    expect(fit.area?.heading).toBeCloseTo(angle, 9);
    // Each street is 4 m to its edge, plus the 2 m setback: 88 × 58 m between them.
    expect(fit.area?.size[0]).toBeCloseTo(88, 1);
    expect(fit.area?.size[1]).toBeCloseTo(58, 1);
    const [cx, cz] = meters(fit.area?.center ?? [0, 0]);
    expect(Math.hypot(cx, cz)).toBeLessThan(0.05);
    expect(fit.removes).toEqual(['middle', 'corner']);
    expect(fit.absorbs).toEqual([]);
    // The same answer for the same question.
    expect(
      fitSite(
        map,
        request({
          seed: { center: geo(0, 0), heading: angle + 0.2, building: 'middle' },
          size: { min: [20, 20], preferred: [120, 80], max: [150, 100] },
        }),
      ),
    ).toEqual(fit);
    // Without a building, squared to the nearest street instead.
    const open = fitSite(
      survey({ ways: streets(50, 35, angle) }),
      request({ seed: { center: geo(...turned(-20, 0, angle)), heading: angle - 0.3 } }),
    );
    expect(open.area?.heading).toBeCloseTo(angle, 9);
  });

  it('stops at a railway spur by the rail setback, and the other side takes up the rest', () => {
    const fit = fitSite(
      survey({
        ways: [
          ...streets(50, 35),
          way(
            'spur',
            [
              [20, -35],
              [20, 35],
            ],
            { kind: 'rail', class: 'rail', width: 4 },
          ),
        ],
      }),
      request({
        seed: { center: geo(-10, 0), heading: 0 },
        size: { min: [20, 20], preferred: [60, 40], max: [80, 60] },
      }),
    );
    expect(fit.ok).toBe(true);
    const [west, north, east, south] = edges(fit);
    // 2 m to the rail's edge plus 6 m: the east side stops at 12; the west side runs on to the street.
    expect(east).toBeCloseTo(12, 1);
    expect(west).toBeCloseTo(-44, 1);
    expect(south - north).toBeCloseTo(40, 1);
    // With a smaller rail setback the site reaches further.
    const close = fitSite(
      survey({
        ways: [
          way(
            'spur',
            [
              [20, -35],
              [20, 35],
            ],
            { kind: 'rail', class: 'rail', width: 4 },
          ),
        ],
      }),
      request({
        seed: { center: geo(-10, 0), heading: 0 },
        size: { min: [20, 20], preferred: [60, 30], max: [80, 60] },
        setback: { rail: 1 },
      }),
    );
    expect(edges(close)[2]).toBeCloseTo(17, 1);
  });

  it('keeps water, landmarks and other overrides at their setbacks', () => {
    const square = (x0: number, z0: number, x1: number, z1: number): [number, number][] =>
      (
        [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ] as [number, number][]
      ).map(([x, z]) => geo(x, z));
    // A pond to the east: 3 m from its shore.
    const pond = fitSite(
      survey({ water: [{ class: 'water', outlines: [square(15, -10, 35, 10)] }] }),
      request(),
    );
    expect(pond.ok).toBe(true);
    expect(edges(pond)[2]).toBeCloseTo(12, 1);
    expect(edges(pond)[0]).toBeCloseTo(-28, 1);
    // A stream to the south, drawn 4 m wide: 2 + 3 m from its center line.
    const stream = fitSite(
      survey({
        water: [{ class: 'stream', lines: [[geo(-60, 12), geo(60, 12)]], width: 4 }],
      }),
      request(),
    );
    expect(edges(stream)[3]).toBeCloseTo(7, 1);
    // A landmark's extent to the east, and one with no extent to the north (15 m round it).
    const [west, south, east, north] = [
      geo(20, 10)[0],
      geo(20, 10)[1],
      geo(40, -10)[0],
      geo(40, -10)[1],
    ];
    const landmarks = fitSite(
      survey({
        landmarks: [
          {
            id: 'tower',
            title: 'Tower',
            anchor: geo(30, 0),
            bounds: [west, south, east, north],
            loaded: false,
          },
          { id: 'statue', anchor: geo(0, -40), loaded: true },
        ],
      }),
      request(),
    );
    expect(landmarks.ok).toBe(true);
    expect(edges(landmarks)[2]).toBeCloseTo(10, 1);
    expect(edges(landmarks)[1]).toBeCloseTo(-15, 1);
    // Another override to the west: 2 m from its rectangle.
    const neighbor = fitSite(
      survey({ overrides: [{ id: 'park', ring: square(-40, -20, -15, 20) }] }),
      request(),
    );
    expect(edges(neighbor)[0]).toBeCloseTo(-13, 1);
    expect(edges(neighbor)[2]).toBeCloseTo(27, 1);
    // Standing on any of them, the site is refused and says why.
    const onLandmark = fitSite(
      survey({
        landmarks: [{ id: 'needle', title: 'Space Needle', anchor: geo(0, 0), loaded: true }],
      }),
      request(),
    );
    expect(onLandmark.ok).toBe(false);
    expect(onLandmark.blockers).toContainEqual({
      kind: 'landmark',
      id: 'needle',
      name: 'Space Needle',
      distance: 0,
    });
    const onPond = fitSite(
      survey({ water: [{ class: 'water', outlines: [square(-30, -30, 30, 30)] }] }),
      request(),
    );
    expect(onPond.blockers.map((blocker) => blocker.kind)).toContain('water');
  });

  it('refuses a site too small for its minimum, naming what stopped it', () => {
    const fit = fitSite(
      survey({ ways: streets(12, 40) }),
      request({ size: { min: [20, 20], preferred: [40, 30], max: [80, 60] } }),
    );
    expect(fit.ok).toBe(false);
    // 24 m between centers, less 6 m each side: 12 m.
    expect(fit.area?.size[0]).toBeCloseTo(12, 1);
    const small = fit.blockers.find((blocker) => blocker.kind === 'small');
    expect(small?.by).toBe('way');
    expect(['west', 'east']).toContain(small?.id);
    expect(small?.distance).toBeCloseTo(8, 6);
    // Under a road: refused for the road itself.
    const onRoad = fitSite(
      survey({
        ways: [
          way(
            'avenue',
            [
              [-80, 0],
              [80, 0],
            ],
            { name: 'Avenue', subclass: 'primary' },
          ),
        ],
      }),
      request(),
    );
    expect(onRoad.ok).toBe(false);
    expect(onRoad.blockers).toContainEqual({
      kind: 'way',
      id: 'avenue',
      name: 'Avenue',
      class: 'primary',
      distance: 0,
    });
  });

  it('refuses steep ground and a survey that does not hold the whole site', () => {
    // 20 cm a meter eastward.
    const groundHeight = (latitude: number, longitude: number): number =>
      meters([longitude, latitude])[0] * 0.2;
    const steep = fitSite(survey(), request({ maxRelief: 3, groundHeight }));
    expect(steep.ok).toBe(false);
    expect(steep.blockers).toEqual([{ kind: 'relief' }]);
    expect(steep.relief?.range).toBeCloseTo(8, 3);
    expect(steep.relief?.mean).toBeCloseTo(0, 3);
    expect(fitSite(survey(), request({ maxRelief: 10, groundHeight })).ok).toBe(true);
    // Ground not streamed yet.
    expect(
      fitSite(survey(), request({ maxRelief: 10, groundHeight: () => undefined })).blockers,
    ).toEqual([{ kind: 'incomplete' }]);
    // The map not all streamed in.
    const partial = fitSite(survey({ complete: false }), request());
    expect(partial.ok).toBe(false);
    expect(partial.blockers).toEqual([{ kind: 'incomplete' }]);
    // A survey smaller than the site.
    expect(fitSite(survey({ radius: 10 }), request()).blockers).toEqual([{ kind: 'incomplete' }]);
  });

  it('takes footpaths in unless they block, and never minds a tunnel', () => {
    const map = survey({
      ways: [
        way(
          'walk',
          [
            [8, -40],
            [8, 40],
          ],
          { kind: 'path', class: 'path', subclass: 'footway', width: 2 },
        ),
        way(
          'bore',
          [
            [-60, 5],
            [60, 5],
          ],
          { kind: 'motorway', class: 'highway', tunnel: true },
        ),
      ],
    });
    const fit = fitSite(map, request());
    expect(fit.ok).toBe(true);
    expect(fit.area?.size).toEqual([40, 30]);
    expect(fit.absorbs).toEqual([{ id: 'walk', kind: 'path', class: 'footway' }]);
    const blocked = fitSite(map, request({ blocking: { paths: true } }));
    expect(edges(blocked)[2]).toBeCloseTo(5, 1);
    expect(blocked.absorbs).toEqual([]);
    // A service road blocks by default, and can be taken in.
    const alley = survey({
      ways: [
        way(
          'alley',
          [
            [8, -40],
            [8, 40],
          ],
          { kind: 'service', class: 'minor_road', subclass: 'service', width: 4 },
        ),
      ],
    });
    expect(edges(fitSite(alley, request()))[2]).toBeCloseTo(4, 1);
    expect(fitSite(alley, request({ blocking: { service: false } })).absorbs).toHaveLength(1);
  });

  it('clears exactly the buildings the map edit drops for the same rectangle', () => {
    const map = survey({
      buildings: [
        building('w30', [-35, -5, -25, 5]),
        building('w15', [-20, -5, -10, 5]),
        building('seed', [-5, -5, 5, 5]),
        building('e15', [10, -5, 20, 5]),
        building('e30', [25, -5, 35, 5]),
        // Two thirds inside the site's depth.
        building('back', [-4, 6, 4, 12]),
      ],
    });
    const fit = fitSite(
      map,
      request({
        seed: { center: geo(0, 0), heading: 0, building: 'seed' },
        size: { min: [10, 10], preferred: [56, 20], max: [60, 30] },
      }),
    );
    expect(fit.ok).toBe(true);
    // The sides that would have cut w30 and e30 by less than half came back off them.
    const [west, north, east, south] = edges(fit);
    expect(west).toBeGreaterThan(-25.2);
    expect(west).toBeLessThan(-24.9);
    expect(east).toBeLessThan(25.2);
    expect(east).toBeGreaterThan(24.9);
    expect(north).toBeCloseTo(-10, 1);
    expect(south).toBeCloseTo(10, 1);
    expect(fit.removes).toEqual(['w15', 'seed', 'e15', 'back']);

    // The same footprints in an 800 m tile around CENTER, cleared by the override fitSite describes.
    const size = 800;
    const geometry = {
      level: 15,
      x: 3,
      z: 4,
      originX: CX - size / 2,
      originZ: CZ - size / 2,
      size,
      metersPerUnit: 1,
      levelBelowMax: 0,
    };
    const tile: TerrainSemanticTile = {
      ...createEmptyTerrainSemanticTile(),
      buildings: map.buildings.map((hit) => ({
        id: hit.id,
        polygons: hit.outlines.map((outline) => ({
          outer: outline.map(([longitude, latitude]): [number, number] => {
            const [x, z] = projectWgs84(longitude, latitude);
            return [(x - geometry.originX) / size, (z - geometry.originZ) / size];
          }),
        })),
      })),
    };
    const area = fit.area;
    if (area === undefined) throw new Error('no area');
    const edited = applyMapOverrides(tile, geometry, [resolveMapOverride({ id: 'fun', area })]);
    const dropped = map.buildings
      .map((hit) => hit.id)
      .filter((id) => !edited.buildings.some((feature) => feature.id === id));
    expect(fit.removes).toEqual(dropped);
  });

  it('refuses bad sizes, and fits a few hundred obstacles in a few milliseconds', () => {
    expect(() =>
      fitSite(survey(), request({ size: { min: [30, 30], preferred: [20, 20], max: [10, 10] } })),
    ).toThrow(RangeError);
    expect(() =>
      fitSite(survey(), request({ size: { min: [1, 1], preferred: [1, 1], max: [3000, 10] } })),
    ).toThrow(/2000/);
    // A preferred size outside the limits is held to them.
    expect(
      fitSite(survey(), request({ size: { min: [20, 20], preferred: [500, 5], max: [80, 60] } }))
        .area?.size,
    ).toEqual([80, 20]);
    // A dense neighborhood: a 10 m street grid's worth of ways, a few hundred segments.
    const ways: EarthSurveyWay[] = [];
    for (let i = -6; i <= 6; i++) {
      const line = (from: [number, number], to: [number, number]): [number, number][] =>
        Array.from({ length: 11 }, (_, s) => [
          from[0] + ((to[0] - from[0]) * s) / 10,
          from[1] + ((to[1] - from[1]) * s) / 10,
        ]);
      ways.push(way(`u${i}`, line([i * 45 + 22.5, -300], [i * 45 + 22.5, 300])));
      ways.push(way(`w${i}`, line([-300, i * 45 + 22.5], [300, i * 45 + 22.5])));
    }
    const dense = survey({ ways });
    fitSite(dense, request());
    // The fastest of four batches: one pass on a busy CI runner can run several times slower
    // (site-survey's dense-tile test did, 12-03).
    let fit: SiteFit | undefined;
    let perCall = Infinity;
    for (let batch = 0; batch < 4; batch++) {
      const started = performance.now();
      for (let i = batch * 5; i < batch * 5 + 5; i++)
        fit = fitSite(dense, request({ seed: { center: geo(i / 10, 0), heading: 0 } }));
      perCall = Math.min(perCall, (performance.now() - started) / 5);
    }
    expect(fit?.ok).toBe(true);
    // Measured 1.4 ms a call on a laptop with 400 footprints round the seed as well.
    expect(perCall).toBeLessThan(10);
  });
});

import { describe, expect, it } from 'vitest';
import type {
  TerrainBuildingFeature,
  TerrainSemanticLine,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '../src/semantic-types';
import { planStreetTrees, type StreetTreeSite } from '../src/street-trees';

/**
 * A world 400 m across with an east-west residential street at z = 200, houses set back along
 * both sides, and a cross street at x = 300. Tiles cut from it see the same world geometry, with
 * a 20 m buffer past their edges, as a vector tile's buffer gives them.
 */
const STREET_Z = 200;
const CROSS_X = 300;

/**
 * Houses 10 m square every 16 m, their fronts `front` m from Elm's centerline (13 m: set back
 * behind front yards). A town centre's terrace stands at the back of the sidewalk instead.
 */
function worldHouses(front = 13): [number, number][] {
  const houses: [number, number][] = [];
  for (let x = 10; x < 400; x += 16)
    for (const z of [STREET_Z - front - 5, STREET_Z + front + 5])
      if (Math.abs(x - CROSS_X) > 14) houses.push([x, z]);
  return houses;
}

function clipLine(
  points: [number, number][],
  origin: [number, number],
  size: number,
): TerrainSemanticLine {
  const buffer = 20;
  return points
    .filter(
      ([x, z]) =>
        x >= origin[0] - buffer - 400 &&
        x <= origin[0] + size + buffer + 400 &&
        z >= origin[1] - buffer - 400 &&
        z <= origin[1] + size + buffer + 400,
    )
    .map(([x, z]) => [(x - origin[0]) / size, (z - origin[1]) / size]);
}

function tileAt(
  origin: [number, number],
  size: number,
  extra: {
    footway?: number;
    /** What the way at `footway` is mapped as (default a plain footway). */
    walk?: string;
    pois?: TerrainSemanticTile['pois'];
    name?: string;
    /** Meters from Elm's centerline to the house fronts (default 13). */
    front?: number;
    /** Half the houses' width along the street (default 5; 7.5 is a terrace). */
    half?: number;
  } = {},
): TerrainSemanticTile {
  const buffer = 20;
  const inside = (x: number, z: number): boolean =>
    x >= origin[0] - buffer &&
    x <= origin[0] + size + buffer &&
    z >= origin[1] - buffer &&
    z <= origin[1] + size + buffer;
  // The street's points every 50 m, so a tile's piece starts and ends on the same vertices.
  const streetPoints: [number, number][] = [];
  for (let x = -100; x <= 500; x += 50) streetPoints.push([x, STREET_Z]);
  const transportation: TerrainTransportationFeature[] = [
    {
      class: 'minor_road',
      subclass: 'residential',
      name: extra.name ?? 'Elm Street',
      lines: [clipLine(streetPoints, origin, size)],
    },
    {
      class: 'minor_road',
      subclass: 'residential',
      name: 'Oak Avenue',
      lines: [
        clipLine(
          [
            [CROSS_X, -100],
            [CROSS_X, 500],
          ],
          origin,
          size,
        ),
      ],
    },
  ];
  if (extra.footway !== undefined)
    transportation.push({
      class: 'path',
      subclass: extra.walk ?? 'footway',
      lines: [
        clipLine(
          [
            [-100, STREET_Z + extra.footway],
            [500, STREET_Z + extra.footway],
          ],
          origin,
          size,
        ),
      ],
    });
  const half = extra.half ?? 5;
  const buildings: TerrainBuildingFeature[] = worldHouses(extra.front)
    .filter(([x, z]) => inside(x, z))
    .map(([x, z]) => ({
      class: 'building',
      polygons: [
        {
          outer: [
            [x - half, z - 5],
            [x + half, z - 5],
            [x + half, z + 5],
            [x - half, z + 5],
          ].map(([px, pz]) => [
            ((px as number) - origin[0]) / size,
            ((pz as number) - origin[1]) / size,
          ]) as [number, number][],
        },
      ],
    }));
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [],
    water: [],
    transportation,
    buildings,
    ...(extra.pois !== undefined ? { pois: extra.pois } : {}),
  };
}

/** The tile with canopy evidence of one share over all of it (canopy-grid.ts). */
function withCanopy(tile: TerrainSemanticTile, share: number): TerrainSemanticTile {
  return {
    ...tile,
    canopy: {
      source: 'fixture',
      year: 2024,
      columns: 1,
      rows: 1,
      box: [0, 0, 1, 1],
      values: [share],
    },
  };
}

function world(sites: StreetTreeSite[], origin: [number, number]): [number, number][] {
  return sites.map((site) => [site.x + origin[0], site.z + origin[1]]);
}

/** A world of park with an unnamed footway through it at z = 150, 400 m long, and no buildings. */
function parkTile(origin: [number, number], size: number, land = 'park'): TerrainSemanticTile {
  const ring = [
    [-50, -50],
    [450, -50],
    [450, 450],
    [-50, 450],
  ].map(([x, z]) => [((x as number) - origin[0]) / size, ((z as number) - origin[1]) / size]);
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [{ class: land, polygons: [{ outer: ring as [number, number][] }] }],
    water: [],
    transportation: [
      {
        class: 'path',
        subclass: 'footway',
        lines: [
          clipLine(
            [
              [-50, 150],
              [450, 150],
            ],
            origin,
            size,
          ),
        ],
      },
    ],
    buildings: [],
  };
}

describe('planStreetTrees', () => {
  it('plants a row on each side of a built-up residential street, behind the sidewalk', () => {
    const origin: [number, number] = [0, 0];
    const sites = planStreetTrees(
      tileAt(origin, 400),
      { tileSize: 400, origin },
      { rows: 1, fill: 1 },
    );
    expect(sites.every((site) => site.planting === 'row')).toBe(true);
    expect(sites.length).toBeGreaterThan(30);
    const along = world(sites, origin).filter(([, z]) => Math.abs(z - STREET_Z) < 10);
    const north = along.filter(([, z]) => z < STREET_Z);
    const south = along.filter(([, z]) => z > STREET_Z);
    expect(north.length).toBeGreaterThan(10);
    expect(south.length).toBeGreaterThan(10);
    // Behind the curb and the 1.8 m sidewalk of a 6 m street: 3 + 0.18 + 1.8 + 1.35 m out.
    for (const [, z] of along) expect(Math.abs(Math.abs(z - STREET_Z) - 6.33)).toBeLessThan(0.01);
    // About 11 m apart along the street, give or take a missing tree.
    const xs = south.map(([x]) => x).sort((a, b) => a - b);
    const gaps = xs.slice(1).map((x, i) => x - (xs[i] as number));
    expect(Math.min(...gaps)).toBeGreaterThan(10.9);
    expect(gaps.filter((gap) => Math.abs(gap - 11) < 0.01).length).toBeGreaterThan(gaps.length / 2);
  });

  it('keeps clear of the cross street, its corners and mapped street furniture', () => {
    const origin: [number, number] = [0, 0];
    const lamp = {
      class: 'street_lamp',
      point: [100 / 400, (STREET_Z + 6.3) / 400] as [number, number],
    };
    const sites = planStreetTrees(
      tileAt(origin, 400, { pois: [lamp] }),
      { tileSize: 400, origin },
      { rows: 1, fill: 1 },
    );
    for (const [x, z] of world(sites, origin)) {
      // Never within the other street's half width plus 7.5 m (its corner sight lines): Elm's
      // trees keep off Oak's centerline, and Oak's off Elm's.
      if (Math.abs(Math.abs(z - STREET_Z) - 6.33) < 0.01)
        expect(Math.abs(x - CROSS_X)).toBeGreaterThan(10.4);
      if (Math.abs(Math.abs(x - CROSS_X) - 6.33) < 0.01)
        expect(Math.abs(z - STREET_Z)).toBeGreaterThan(10.4);
      expect(Math.hypot(x - 100, z - (STREET_Z + 6.3))).toBeGreaterThan(2.5);
    }
  });

  it('plants nothing along a street without houses', () => {
    const origin: [number, number] = [0, 0];
    const tile = { ...tileAt(origin, 400), buildings: [] };
    // Land data present (a meadow), so the frontage can tell the street is not built up.
    tile.landcover = [
      {
        class: 'grass',
        polygons: [
          {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ],
          },
        ],
      },
    ];
    expect(planStreetTrees(tile, { tileSize: 400, origin }, { rows: 1, fill: 1 })).toEqual([]);
    expect(planStreetTrees(tile, { tileSize: 400, origin }, { rows: 0, yards: 1 })).toEqual([]);
  });

  it('stands in the planting strip where the sidewalk is mapped as its own way', () => {
    const origin: [number, number] = [0, 0];
    // A mapped sidewalk 6 m south of the centerline: the strip runs from the curb (3.18 m) to
    // the footway's edge (6 - 1.2 m).
    const sites = planStreetTrees(
      tileAt(origin, 400, { footway: 6 }),
      { tileSize: 400, origin },
      { rows: 1, fill: 1 },
    );
    const south = world(sites, origin).filter(([, z]) => z > STREET_Z && z < STREET_Z + 10);
    expect(south.length).toBeGreaterThan(10);
    for (const [, z] of south) {
      expect(z - STREET_Z).toBeGreaterThan(3.3);
      expect(z - STREET_Z).toBeLessThan(4.7);
    }
  });

  it('has a wide strip to itself beside a mapped sidewalk, and shares it with an inferred one', () => {
    const origin: [number, number] = [0, 0];
    // A way 9 m south of the centerline, its edge 4.8 m behind the curb. Mapped as a sidewalk it is
    // the street's own, and the row stands midway from the curb (3.18 m) to it (7.8 m). Beside a
    // plain footway the surface draws its own sidewalk too, and the row stands between the two.
    for (const [walk, middle] of [
      ['sidewalk', 5.49],
      ['footway', 6.39],
    ] as const) {
      const sites = planStreetTrees(
        tileAt(origin, 400, { footway: 9, walk }),
        { tileSize: 400, origin },
        { rows: 1, fill: 1 },
      );
      const south = world(sites, origin).filter(([, z]) => z > STREET_Z && z < STREET_Z + 10);
      expect(south.length).toBeGreaterThan(10);
      for (const [, z] of south) expect(z - STREET_Z).toBeCloseTo(middle, 2);
    }
  });

  it('stands in a pit at the curb where buildings meet the sidewalk', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    // A town centre: a terrace (1 m gaps) whose fronts stand 6.5 m out, 1.5 m behind the 1.8 m
    // sidewalk, so the verge a row takes (6.33 m) is within 2 m of the wall.
    const core = tileAt(origin, 400, { front: 6.5, half: 7.5 });
    const rows = planStreetTrees(core, frame, { rows: 1, fill: 1 }).filter(
      (site) => Math.abs(site.dx) > 0.9,
    );
    expect(rows.length).toBeGreaterThan(20);
    expect(rows.every((site) => site.planting === 'pit')).toBe(true);
    // 1 m behind the 0.18 m curb of a 6 m street, on both sides, at the row's spacing.
    for (const site of rows)
      expect(Math.abs(Math.abs(site.z - STREET_Z) - 4.18)).toBeLessThan(0.01);
    expect(rows.some((site) => site.z < STREET_Z)).toBe(true);
    expect(rows.some((site) => site.z > STREET_Z)).toBe(true);
    // The wall, 2.3 m behind the trunk, leaves a pit tree a narrower crown than a row's 6-8 m
    // (away from the open corner lots by Oak Avenue, where the terrace stops).
    for (const site of rows)
      if (Math.abs(site.x - CROSS_X) > 25) expect(site.crown).toBeLessThan(4);
    // A stretch left to its yards has none there: its owners' trees stand in pits too, at a
    // yard's share and stray, so the street keeps the trees it would have had, not more.
    const yards = planStreetTrees(core, frame, { rows: 0 }).filter(
      (site) => Math.abs(site.dx) > 0.9,
    );
    expect(yards.length).toBeGreaterThan(3);
    expect(yards.length).toBeLessThan(rows.length / 2);
    expect(yards.every((site) => site.planting === 'pit')).toBe(true);
    for (const site of yards)
      expect(Math.abs(Math.abs(site.z - STREET_Z) - 4.18)).toBeLessThan(0.01);
  });

  it('plants no pit where the sidewalk is too narrow for one, nor in a suburb', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    // Fronts 4.5 m out: a pit 4.18 m out would stand against the wall. (The open corner lots by
    // Oak Avenue, where the terrace stops, still take a yard tree.)
    const narrow = tileAt(origin, 400, { front: 4.5, half: 7.5 });
    for (const options of [
      { rows: 1, fill: 1 },
      { rows: 0, yards: 1 },
    ])
      for (const site of planStreetTrees(narrow, frame, options).filter(
        (entry) => Math.abs(entry.dx) > 0.9,
      )) {
        expect(site.planting).not.toBe('pit');
        expect(Math.abs(site.x - CROSS_X)).toBeLessThan(25);
      }
    // Houses behind front yards: rows on the verge and trees in the yards, never a pit, even
    // where a yard tree meets a house (its verge was free: that tree is the owner's, and lost).
    for (const options of [{ rows: 1, fill: 1 }, { rows: 0, yards: 1 }, {}])
      expect(
        planStreetTrees(tileAt(origin, 400), frame, options).some(
          (site) => site.planting === 'pit',
        ),
      ).toBe(false);
  });

  it('leaves a street without a row to its front yards: a few trees, off the grid', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    const rows = planStreetTrees(tileAt(origin, 400), frame, { rows: 1 });
    const yards = planStreetTrees(tileAt(origin, 400), frame, { rows: 0 });
    expect(yards.every((site) => site.planting === 'yard')).toBe(true);
    expect(yards.length).toBeGreaterThan(3);
    expect(yards.length).toBeLessThan(rows.length / 3);
    // Every site a yard plants, to see where they stand.
    const elm = world(
      planStreetTrees(tileAt(origin, 400), frame, { rows: 0, yards: 1 }).filter(
        (site) => Math.abs(site.dx) > 0.9,
      ),
      origin,
    );
    expect(elm.length).toBeGreaterThan(20);
    // Behind the sidewalk, as far as 6 m further back (between the houses, whose fronts are 13 m
    // out, or short of them).
    const back = elm.map(([, z]) => Math.abs(z - STREET_Z));
    for (const distance of back) {
      expect(distance).toBeGreaterThan(6.32);
      expect(distance).toBeLessThan(12.34);
    }
    expect(Math.max(...back) - Math.min(...back)).toBeGreaterThan(3);
    // Not a row: neither one setback nor one spacing.
    const south = elm.filter(([, z]) => z > STREET_Z).map(([x]) => x);
    south.sort((a, b) => a - b);
    const gaps = south.slice(1).map((x, i) => x - (south[i] as number));
    expect(gaps.filter((gap) => Math.abs(gap - 11) < 0.5).length).toBeLessThan(gaps.length / 3);
  });

  it('chooses a row or the yards for a stretch of street, on both sides', () => {
    const origin: [number, number] = [0, 0];
    let rowed = 0;
    const names = Array.from({ length: 60 }, (_, i) => `Street ${i}`);
    for (const name of names) {
      const sites = planStreetTrees(
        tileAt(origin, 400, { name }),
        { tileSize: 400, origin },
        { rows: 0.2, fill: 1 },
      ).filter((site) => Math.abs(site.dx) > 0.9 && site.x > 6);
      // The street lies in one 480 m stretch (x 0-400 at z 200): one choice, both sides. (A yard
      // tree of the stretch west of x = 0 may stray a few meters past it.)
      const plantings = new Set(sites.map((site) => site.planting));
      expect(plantings.size).toBe(1);
      if (plantings.has('row')) {
        rowed++;
        expect(sites.some((site) => site.z < STREET_Z)).toBe(true);
        expect(sites.some((site) => site.z > STREET_Z)).toBe(true);
      }
    }
    // About a fifth of residential streets are planted as rows.
    expect(rowed).toBeGreaterThan(names.length * 0.08);
    expect(rowed).toBeLessThan(names.length * 0.35);
    expect(
      planStreetTrees(tileAt(origin, 400), { tileSize: 400, origin }, { rows: 0, yards: 0 }),
    ).toEqual([]);
  });

  it('plants no street tree where no canopy was seen', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    for (const extra of [{}, { front: 6.5, half: 7.5 }])
      for (const options of [{ rows: 1, fill: 1 }, { rows: 0, yards: 1 }, {}]) {
        const tile = tileAt(origin, 400, extra);
        expect(planStreetTrees(tile, frame, options).length).toBeGreaterThan(3);
        // A whole-percent grid reads 0 where a cell holds a tree or two at most.
        expect(planStreetTrees(withCanopy(tile, 0), frame, options)).toEqual([]);
      }
  });

  it("plants a town centre's street as a row where canopy was seen, else leaves it bare", () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    const core = tileAt(origin, 400, { front: 6.5, half: 7.5 });
    // Elm's terrace, away from its open ends and the corner lots by Oak Avenue (yards, so the prior).
    const elm = (sites: StreetTreeSite[]) =>
      sites.filter(
        (site) =>
          Math.abs(site.dx) > 0.9 && Math.abs(site.x - CROSS_X) > 25 && site.x > 25 && site.x < 375,
      );
    // Canopy over CANOPY_ROW: every stretch a row (in pits), whatever the prior says, and the
    // same trees a row would have had.
    const planted = elm(planStreetTrees(withCanopy(core, 0.08), frame, { rows: 0 }));
    const rows = elm(planStreetTrees(core, frame, { rows: 1 }));
    expect(planted.length).toBeGreaterThan(20);
    expect(planted.map((site) => site.identity)).toEqual(rows.map((site) => site.identity));
    expect(planted.every((site) => site.planting === 'pit')).toBe(true);
    // Between the trace and CANOPY_ROW, some stretches are rows and the rest bare: no yard share.
    let rowed = 0;
    let bare = 0;
    for (let i = 0; i < 60; i++) {
      const tile = withCanopy(
        tileAt(origin, 400, { front: 6.5, half: 7.5, name: `Street ${i}` }),
        0.02,
      );
      const sites = elm(planStreetTrees(tile, frame, { rows: 1 }));
      if (sites.length === 0) bare++;
      else {
        rowed++;
        // A row's trees, in its patches (each street its own), not a yard's fifth.
        expect(sites.length).toBeGreaterThan(planted.length * 0.3);
      }
    }
    // A chance of (0.02 - 0.005) / (0.03 - 0.005) = 0.6 per stretch.
    expect(rowed).toBeGreaterThan(60 * 0.4);
    expect(bare).toBeGreaterThan(60 * 0.2);
  });

  it('keeps the prior where a yard may hold the canopy seen', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    // Houses behind front yards: canopy there may be the owners' trees, so it decides nothing.
    for (const options of [{ rows: 1, fill: 0.7 }, { rows: 0, yards: 1 }, {}]) {
      const suburb = tileAt(origin, 400);
      expect(planStreetTrees(withCanopy(suburb, 0.3), frame, options)).toEqual(
        planStreetTrees(suburb, frame, options),
      );
    }
  });

  it('is the same planting whichever way the world is cut into tiles', () => {
    const cases = [{ rows: 1, fill: 0.7 }, { rows: 0, yards: 1 }, {}].flatMap((options) => [
      { options, extra: {} },
      // A town centre, where trees stand in pits.
      { options, extra: { front: 6.5, half: 7.5 } },
      // A town centre whose canopy makes some stretches rows (uniform, so every cut sees it).
      { options, extra: { front: 6.5, half: 7.5 }, canopy: 0.02 },
    ]);
    for (const { options, extra, canopy } of cases) {
      const cut = (tile: TerrainSemanticTile) =>
        canopy === undefined ? tile : withCanopy(tile, canopy);
      const whole = planStreetTrees(
        cut(tileAt([0, 0], 400, extra)),
        { tileSize: 400, origin: [0, 0] },
        options,
      );
      const parts = [
        [0, 0],
        [200, 0],
        [0, 200],
        [200, 200],
      ].flatMap(([x, z]) =>
        planStreetTrees(
          cut(tileAt([x as number, z as number], 200, extra)),
          { tileSize: 200, origin: [x as number, z as number] },
          options,
        ),
      );
      const ids = (sites: StreetTreeSite[]) => sites.map((site) => site.identity).sort();
      expect(whole.length).toBeGreaterThan(4);
      expect(ids(parts)).toEqual(ids(whole));
    }
  });

  it('is deterministic and keys each tree by its place on the grid, not where its line runs', () => {
    // Far from the projection's origin, as every real tile is: thousands of grid steps out.
    const frame = {
      tileSize: 400,
      origin: [-90_013, 40_029] as [number, number],
      metersPerUnit: 0.67,
    };
    const tile = tileAt([0, 0], 400);
    const sites = planStreetTrees(tile, frame);
    expect(sites).toEqual(planStreetTrees(tileAt([0, 0], 400), frame));
    // Elm as a coarser tile's simplified line has it: 0.3 m off and turned half a degree. A grid
    // that followed the line's exact angle slid every site several meters along it, and keys of
    // the exact position changed every tree's seed: the trees a coarse tile drew all moved when
    // the finer one replaced it.
    const turn = Math.tan(Math.PI / 360);
    const coarse = structuredClone(tile);
    const elm = coarse.transportation[0] as (typeof coarse.transportation)[number];
    elm.lines = (elm.lines ?? []).map((line) =>
      line.map(([u, v]) => [u, v + (0.3 + (u * 400 - 200) * turn) / 400] as [number, number]),
    );
    const along = (list: StreetTreeSite[]) => list.filter((site) => Math.abs(site.dx) > 0.9);
    const before = new Map(along(sites).map((site) => [site.identity, site]));
    const after = along(planStreetTrees(coarse, frame));
    expect(before.size).toBeGreaterThan(20);
    const kept = after.filter((site) => before.has(site.identity));
    expect(kept.length).toBeGreaterThan(before.size * 0.9);
    for (const site of kept) {
      const was = before.get(site.identity) as StreetTreeSite;
      expect(Math.abs(site.x - was.x), site.identity).toBeLessThan(0.1);
      expect(Math.abs(site.z - was.z), site.identity).toBeLessThan(2.2);
      expect(site.seed).toBe(was.seed);
      expect(site.planting).toBe(was.planting);
    }
  });

  it('plants a park path as an avenue, a row each side of it', () => {
    const origin: [number, number] = [0, 0];
    const frame = { tileSize: 400, origin };
    const sites = planStreetTrees(parkTile(origin, 400), frame, { avenues: 1, fill: 1 });
    expect(sites.length).toBeGreaterThan(50);
    expect(sites.every((site) => site.planting === 'row')).toBe(true);
    // The path is 2.4 m wide and its trees stand 2.2 m past its edge.
    for (const site of sites) expect(Math.abs(site.z - 150)).toBeCloseTo(3.4, 5);
    // Only so many of a park's paths are avenues, and a path across a field is not one.
    const usual = planStreetTrees(parkTile(origin, 400), frame);
    expect(usual.length).toBeLessThan(sites.length);
    expect(planStreetTrees(parkTile(origin, 400), frame, { avenues: 0 })).toEqual([]);
    expect(planStreetTrees(parkTile(origin, 400, 'grassland'), frame, { avenues: 1 })).toEqual([]);
  });

  it('runs an avenue across a tile edge without a gap or a doubled tree', () => {
    const whole = planStreetTrees(
      parkTile([0, 0], 400),
      { tileSize: 400, origin: [0, 0] },
      { avenues: 1 },
    );
    const halves = (
      [
        [0, 0],
        [200, 0],
      ] as [number, number][]
    ).flatMap((origin) =>
      planStreetTrees(parkTile(origin, 200), { tileSize: 200, origin }, { avenues: 1 }),
    );
    expect(halves.map((site) => site.identity).sort()).toEqual(
      whole.map((site) => site.identity).sort(),
    );
  });
});

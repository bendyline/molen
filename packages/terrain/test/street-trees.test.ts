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

function worldHouses(): [number, number][] {
  const houses: [number, number][] = [];
  for (let x = 10; x < 400; x += 16)
    for (const z of [STREET_Z - 18, STREET_Z + 18])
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
  extra: { footway?: number; pois?: TerrainSemanticTile['pois']; name?: string } = {},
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
      subclass: 'footway',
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
  const buildings: TerrainBuildingFeature[] = worldHouses()
    .filter(([x, z]) => inside(x, z))
    .map(([x, z]) => ({
      class: 'building',
      polygons: [
        {
          outer: [
            [x - 5, z - 5],
            [x + 5, z - 5],
            [x + 5, z + 5],
            [x - 5, z + 5],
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

function world(sites: StreetTreeSite[], origin: [number, number]): [number, number][] {
  return sites.map((site) => [site.x + origin[0], site.z + origin[1]]);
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
      ).filter((site) => Math.abs(site.dx) > 0.9);
      // The street lies in one 480 m stretch (x 0-400 at z 200): one choice, both sides.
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

  it('is the same planting whichever way the world is cut into tiles', () => {
    for (const options of [{ rows: 1, fill: 0.7 }, { rows: 0, yards: 1 }, {}]) {
      const whole = planStreetTrees(
        tileAt([0, 0], 400),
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
          tileAt([x as number, z as number], 200),
          { tileSize: 200, origin: [x as number, z as number] },
          options,
        ),
      );
      const ids = (sites: StreetTreeSite[]) => sites.map((site) => site.identity).sort();
      expect(whole.length).toBeGreaterThan(4);
      expect(ids(parts)).toEqual(ids(whole));
    }
  });

  it('is deterministic and keeps identities in projected units', () => {
    const origin: [number, number] = [0, 0];
    const a = planStreetTrees(tileAt(origin, 400), {
      tileSize: 400,
      origin,
      metersPerUnit: 0.67,
    });
    const b = planStreetTrees(tileAt(origin, 400), {
      tileSize: 400,
      origin,
      metersPerUnit: 0.67,
    });
    expect(a).toEqual(b);
    const first = a[0] as StreetTreeSite;
    const [, px, pz] = first.identity.split(':').map(Number);
    expect(px).toBe(Math.round(((first.x + origin[0]) / 0.67) * 10));
    expect(pz).toBe(Math.round(((first.z + origin[1]) / 0.67) * 10));
  });
});

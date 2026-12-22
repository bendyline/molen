import { describe, expect, it } from 'vitest';
import {
  createEmptyTerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import {
  findTerrainTunnelPortals,
  linkTerrainTunnelCuttings,
  type TerrainTunnelPortalSeed,
  terrainTunnelBoreProfile,
  terrainTunnelCutStart,
  terrainTunnelCutting,
  terrainTunnelCuttingDepths,
  terrainTunnelCuttingLines,
  terrainTunnelEndsWithin,
  terrainTunnelTrough,
  terrainTunnelTroughEnd,
  terrainTunnelTroughLength,
  terrainTunnelWays,
  withTerrainTunnelApproaches,
} from '../src/tunnel-portals';

const SIZE = 1000;
/** A road's clear height, the cover over its bore and its pavement's lift. */
const FULL = 6.5 + 1.5 + 0.32;
const road = (
  line: [number, number][],
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({
  class: 'major_road',
  subclass: 'primary',
  width: 10,
  lines: [line],
  ...extra,
});
const tunnel = (line: [number, number][], extra: Partial<TerrainTransportationFeature> = {}) =>
  road(line, { tunnel: true, ...extra });
/** An underpass 60 m long, from 500 m to 560 m east, with 300 m of road either side of it. */
const underpass = (...more: TerrainTransportationFeature[]): TerrainTransportationFeature[] => [
  road([
    [0.2, 0.5],
    [0.5, 0.5],
  ]),
  tunnel([
    [0.5, 0.5],
    [0.56, 0.5],
  ]),
  road([
    [0.56, 0.5],
    [0.86, 0.5],
  ]),
  ...more,
];
const portals = (
  tiles: { dx: number; dz: number; transportation: TerrainTransportationFeature[] }[],
): TerrainTunnelPortalSeed[] => findTerrainTunnelPortals(terrainTunnelWays(tiles, [0, 0], SIZE));
const west = (transportation: TerrainTransportationFeature[]): TerrainTunnelPortalSeed => {
  const seed = portals([{ dx: 0, dz: 0, transportation }]).find((s) => Math.abs(s.x - 500) < 1e-6);
  if (!seed) throw new Error('no western portal');
  return seed;
};
const flat = (): number => 0;

describe('tunnel portals', () => {
  it("says from the tunnels' own ends where no portal can be, and never where one is", () => {
    // Seeded neighborhoods of nine tiles whose lines end inside, on and past their tiles' edges.
    let state = 20261221;
    const random = (): number => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 2 ** 32;
    };
    const coordinates = [-0.05, 0, 1e-10, 0.1, 0.3, 0.5, 0.7, 0.9, 1 - 1e-10, 1, 1.05];
    const point = (): [number, number] => [
      coordinates[Math.floor(random() * coordinates.length)] as number,
      coordinates[Math.floor(random() * coordinates.length)] as number,
    ];
    let withPortals = 0,
      ruledOut = 0;
    for (let round = 0; round < 8000; round++) {
      const tiles: { dx: number; dz: number; transportation: TerrainTransportationFeature[] }[] =
        [];
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const transportation: TerrainTransportationFeature[] = [];
          for (let way = 0; way < 2; way++) {
            const [a, b, c] = [point(), point(), point()];
            if (random() < 0.35) transportation.push(tunnel([a, b]), road([b, c]));
            else transportation.push(road([a, b]));
          }
          tiles.push({ dx, dz, transportation });
        }
      const x = random() * 1500 - 500,
        z = random() * 1500 - 500,
        side = 50 + random() * 700;
      const near: [number, number, number, number] = [x, z, x + side, z + side];
      const found = findTerrainTunnelPortals(terrainTunnelWays(tiles, [0, 0], SIZE), near);
      const possible = terrainTunnelEndsWithin(tiles, [0, 0], SIZE, near);
      if (found.length > 0) {
        withPortals++;
        expect(possible).toBe(true);
      }
      if (!possible) ruledOut++;
    }
    expect(withPortals).toBeGreaterThan(100);
    expect(ruledOut).toBeGreaterThan(100);
  });

  it('finds both portals of an underpass and cuts each approach down by the bore it needs', () => {
    const found = portals([{ dx: 0, dz: 0, transportation: underpass() }]);
    expect(found.map((s) => [s.x, s.z])).toEqual([
      [500, 500],
      [560, 500],
    ]);
    for (const seed of found) {
      expect(seed.limit).toBe(Number.POSITIVE_INFINITY);
      expect(seed.length).toBeCloseTo(60);
      const cutting = terrainTunnelCutting(seed, flat);
      // What the ways are, and not where they run: a cutting outlives the tiles they came in.
      expect([cutting.approach.lines, cutting.tunnel.lines]).toEqual([[], []]);
      expect(cutting.approach).toEqual({ ...seed.approach, lines: [] });
      expect(cutting.depth).toBeCloseTo(FULL);
      expect(cutting.ground).toBeCloseTo(-FULL);
      expect(cutting.grade).toBe(0.08);
    }
    // The approach, from the portal outward.
    const seed = west(underpass());
    expect([seed.chain[0], seed.chain[1], seed.chain.at(-2)]).toEqual([500, 500, 200]);
  });

  it('cuts an approach no deeper than it can climb back from by where it must be on the ground', () => {
    const depth = (...more: TerrainTransportationFeature[]): number =>
      terrainTunnelCutting(west(underpass(...more)), flat).depth;
    // A side street joins 40 m short of the portal.
    const tee = road([
      [0.46, 0.5],
      [0.46, 0.2],
    ]);
    expect(depth(tee)).toBeCloseTo(0.08 * 40);
    // A street crosses it at grade 60 m out; a bridge over it there does not count.
    const across: [number, number][] = [
      [0.44, 0.4],
      [0.44, 0.6],
    ];
    expect(depth(road(across))).toBeCloseTo(0.08 * 60);
    expect(depth(road(across, { bridge: true }))).toBeCloseTo(FULL);
    // A way that stops 30 m out is on the ground where it stops: no pit at its end.
    const [, shortBore, shortFar] = underpass();
    const stub = [
      road([
        [0.47, 0.5],
        [0.5, 0.5],
      ]),
      shortBore as TerrainTransportationFeature,
      shortFar as TerrainTransportationFeature,
    ];
    expect(terrainTunnelCutting(west(stub), flat).depth).toBeCloseTo(0.08 * 30);
    // A junction at the portal's mouth: it is on the ground there.
    expect(
      depth(
        road([
          [0.5, 0.5],
          [0.5, 0.2],
        ]),
      ),
    ).toBe(0);
    // An approach that goes on over a bridge stays up with it.
    const [, bore, far] = underpass();
    const bridged = [
      road(
        [
          [0.2, 0.5],
          [0.5, 0.5],
        ],
        { bridge: true },
      ),
      bore as TerrainTransportationFeature,
      far as TerrainTransportationFeature,
    ];
    expect(terrainTunnelCutting(west(bridged), flat).depth).toBe(0);
  });

  it('cuts little or nothing where a hillside closes over the portal', () => {
    const hillside = (slope: number) => (x: number) => Math.max(0, x - 500) * slope;
    expect(terrainTunnelCutting(west(underpass()), hillside(1)).depth).toBe(0);
    const gentle = terrainTunnelCutting(west(underpass()), hillside(0.6)).depth;
    expect(gentle).toBeGreaterThan(0);
    expect(gentle).toBeLessThan(FULL / 2);
  });

  it('follows an approach over a tile edge, and stops where the tile beyond is not known', () => {
    const near = {
      dx: 1,
      dz: 0,
      transportation: [
        road([
          [-0.02, 0.5],
          [0.05, 0.5],
        ]),
        tunnel([
          [0.05, 0.5],
          [0.11, 0.5],
        ]),
        road([
          [0.11, 0.5],
          [0.3, 0.5],
        ]),
      ],
    };
    const beyond = {
      dx: 0,
      dz: 0,
      transportation: [
        road([
          [0.7, 0.5],
          [1.02, 0.5],
        ]),
      ],
    };
    const portal = (tiles: (typeof near)[]): TerrainTunnelPortalSeed => {
      const seed = portals(tiles).find((s) => Math.abs(s.x - 1050) < 1e-6);
      if (!seed) throw new Error('no portal');
      return seed;
    };
    const across = portal([beyond, near]);
    expect(across.limit).toBe(Number.POSITIVE_INFINITY);
    expect(across.chain.at(-2)).toBeCloseTo(700);
    expect(terrainTunnelCutting(across, flat).depth).toBeCloseTo(FULL);
    const cut = portal([near]);
    expect(cut.limit).toBeCloseTo(50);
    expect(terrainTunnelCutting(cut, flat).depth).toBeCloseTo(0.08 * 50);
  });

  it('cuts the stations along an approach, and nothing beside or across it', () => {
    const cutting = terrainTunnelCutting(west(underpass()), flat);
    const stations = (from: [number, number], to: [number, number]) => {
      const points: number[] = [];
      for (let k = 0; k <= 60; k++)
        points.push(from[0] + ((to[0] - from[0]) * k) / 60, from[1] + ((to[1] - from[1]) * k) / 60);
      return {
        points: Float64Array.from(points),
        bounds: [
          Math.min(from[0], to[0]),
          Math.min(from[1], to[1]),
          Math.max(from[0], to[0]),
          Math.max(from[1], to[1]),
        ] as [number, number, number, number],
      };
    };
    const along = stations([200, 500], [500, 500]);
    const depths = terrainTunnelCuttingDepths(along.points, along.bounds, [cutting]);
    expect(depths?.[60]).toBeCloseTo(FULL);
    expect(depths?.[50]).toBeCloseTo(FULL - 0.08 * 50);
    expect(depths?.[0]).toBe(0);
    const beside = stations([200, 510], [500, 510]);
    expect(terrainTunnelCuttingDepths(beside.points, beside.bounds, [cutting])).toBeUndefined();
    const crossing = stations([480, 350], [480, 650]);
    expect(terrainTunnelCuttingDepths(crossing.points, crossing.bounds, [cutting])).toBeUndefined();
  });

  /** Stations every 5 m along a straight line, as the earthworks lay them. */
  const stationsAlong = (from: [number, number], to: [number, number]) => {
    const count = Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 5);
    const points: number[] = [];
    for (let k = 0; k <= count; k++)
      points.push(
        from[0] + ((to[0] - from[0]) * k) / count,
        from[1] + ((to[1] - from[1]) * k) / count,
      );
    return {
      points: Float64Array.from(points),
      bounds: [
        Math.min(from[0], to[0]),
        Math.min(from[1], to[1]),
        Math.max(from[0], to[0]),
        Math.max(from[1], to[1]),
      ] as [number, number, number, number],
    };
  };

  it('stops a cutting a trough short of its portal, by what the grid it is graded on needs', () => {
    const cutting = terrainTunnelCutting(west(underpass()), flat);
    // Where the cutting stops: three quarters of a cell held, a cell's diagonal, a station and a
    // meter. The trough begins a cell and a half farther out, where the ground has come down to
    // the cutting's floor. 16 m cells are the finest city tiles at default quality.
    expect(terrainTunnelTroughLength(16)).toBeCloseTo(5 + 12 + 16 * Math.SQRT2 + 1 + 24);
    expect(terrainTunnelTroughLength(2)).toBeCloseTo(5 + 2 + 2 * Math.SQRT2 + 1 + 3);
    expect(terrainTunnelTroughLength(0.5)).toBe(10);
    expect(terrainTunnelTroughLength(40)).toBe(96);
    // A wide way holds its own footprint, however fine the grid.
    expect(terrainTunnelTroughLength(4, 10)).toBeCloseTo(5 + 12 + 4 * Math.SQRT2 + 1 + 6);
    const trough = terrainTunnelTrough(cutting, 16);
    expect(trough).toBeCloseTo(terrainTunnelTroughLength(16, 5));
    const start = terrainTunnelCutStart(cutting, 16);
    expect(start).toBeCloseTo(trough - 24);
    const along = stationsAlong([200, 500], [500, 500]);
    const depths = terrainTunnelCuttingDepths(along.points, along.bounds, [cutting], 16);
    for (let i = 0; i <= 60; i++) {
      const out = 500 - (along.points[i * 2] as number);
      if (out < start - 1e-6) expect(depths?.[i]).toBe(0);
      else expect(depths?.[i]).toBeCloseTo(Math.max(0, FULL - 0.08 * out));
    }
    // The bore that is the trough begins where it ends, on the cutting's floor there.
    const end = terrainTunnelTroughEnd(cutting, 16);
    expect(end?.x).toBeCloseTo(500 - trough);
    expect(end?.ground).toBeCloseTo(-(FULL - 0.08 * trough));
    // A portal the hill closes over at once has no cutting, and so no trough.
    expect(terrainTunnelTrough({ ...cutting, depth: 0 }, 16)).toBe(0);
  });

  it('makes troughs of both ends of a stretch between two tunnels, and cuts neither', () => {
    // Two tunnels with 120 m of track between them: an underground station mapped open.
    const rail = (line: [number, number][], extra: Partial<TerrainTransportationFeature> = {}) =>
      road(line, { class: 'rail', subclass: 'rail', width: 6, ...extra });
    const transportation = [
      rail([
        [0.1, 0.5],
        [0.3, 0.5],
      ]),
      rail(
        [
          [0.3, 0.5],
          [0.5, 0.5],
        ],
        { tunnel: true },
      ),
      rail([
        [0.5, 0.5],
        [0.62, 0.5],
      ]),
      rail(
        [
          [0.62, 0.5],
          [0.8, 0.5],
        ],
        { tunnel: true },
      ),
      rail([
        [0.8, 0.5],
        [0.95, 0.5],
      ]),
    ];
    const seeds = portals([{ dx: 0, dz: 0, transportation }]);
    const inner = seeds.filter((seed) => seed.x > 499 && seed.x < 621);
    expect(inner.map((seed) => seed.x).sort((a, b) => a - b)).toEqual([500, 620]);
    const cuttings = inner.map((seed) => terrainTunnelCutting(seed, flat));
    // Nothing holds the stretch on the ground: each portal is cut the bore's full depth.
    for (const cutting of cuttings) expect(cutting.depth).toBeCloseTo(6 + 1.5 + 0.32);
    const along = stationsAlong([500, 500], [620, 500]);
    // On an 8 m grid each trough is 35 m and its cutting digs from 23 m out: the middle is cut,
    // by the nearer portal's cutting, and neither digs into the other's trough.
    const first = cuttings[0] as (typeof cuttings)[number];
    const trough = terrainTunnelTrough(first, 8);
    const start = terrainTunnelCutStart(first, 8);
    expect(trough).toBeCloseTo(start + 12);
    const depths = terrainTunnelCuttingDepths(along.points, along.bounds, cuttings, 8);
    for (let i = 0; i < along.points.length / 2; i++) {
      const x = along.points[i * 2] as number;
      const nearer = Math.min(x - 500, 620 - x);
      if (nearer < start - 1e-6) expect(depths?.[i]).toBe(0);
      else expect(depths?.[i]).toBeGreaterThan(5);
    }
    // And the tile is handed on with the stretch in two troughs, one to each tunnel, that meet.
    const tile = { ...createEmptyTerrainSemanticTile(), transportation };
    const handed = withTerrainTunnelApproaches(tile, [0, 0], SIZE, cuttings, 28);
    const troughs = handed.transportation.filter((feature) => feature.tunnelOpen);
    const spans = troughs
      .flatMap((feature) => feature.lines)
      .map((line) => line.map(([u]) => Math.round(u * SIZE * 1000) / 1000).sort((a, b) => a - b))
      .sort((a, b) => (a[0] as number) - (b[0] as number));
    expect(spans[0]?.[0]).toBeCloseTo(500);
    expect(spans.at(-1)?.at(-1)).toBeCloseTo(620);
    for (let i = 1; i < spans.length; i++)
      expect(spans[i]?.[0]).toBeCloseTo(spans[i - 1]?.at(-1) as number);
    expect(troughs.every((feature) => feature.tunnel && feature.class === 'rail')).toBe(true);
    // Nothing of the stretch is left a railway on the ground; the lines beyond the tunnels are.
    const ground = handed.transportation
      .filter((feature) => !feature.tunnel)
      .flatMap((feature) => feature.lines)
      .map((line) => line.map(([u]) => Math.round(u * SIZE)));
    expect(ground).toEqual([
      [100, 300],
      [800, 950],
    ]);
    // On a fine grid, the middle stays a railway in its cutting.
    const fine = withTerrainTunnelApproaches(tile, [0, 0], SIZE, cuttings, 8);
    const kept = fine.transportation
      .filter((feature) => !feature.tunnel)
      .flatMap((feature) => feature.lines)
      .map((line) => line.map(([u]) => Math.round(u * SIZE * 10) / 10));
    expect(kept).toContainEqual([
      Math.round((500 + trough) * 10) / 10,
      Math.round((620 - trough) * 10) / 10,
    ]);
    // Handed on again, nothing changes.
    expect(withTerrainTunnelApproaches(fine, [0, 0], SIZE, cuttings, 8)).toBe(fine);
  });

  /** The troughs a tile's ways are handed over as, as spans of world X. */
  const troughSpans = (
    transportation: TerrainTransportationFeature[],
    cuttings: Parameters<typeof withTerrainTunnelApproaches>[3],
    dx = 0,
    spacing = 14,
  ): [number, number][] =>
    withTerrainTunnelApproaches(
      { ...createEmptyTerrainSemanticTile(), transportation },
      [dx * SIZE, 0],
      SIZE,
      cuttings,
      spacing,
    )
      .transportation.filter((feature) => feature.tunnelOpen)
      .flatMap((feature) => feature.lines)
      .map((line) => line.map(([u]) => (u + dx) * SIZE).sort((p, q) => p - q))
      .map((xs): [number, number] => [xs[0] as number, xs.at(-1) as number]);

  it('hands over a trough that ends short of a tile edge or a side street, from every tile', () => {
    // The approach runs west from a portal 30 m inside the tile, over its edge: the line this
    // tile has goes on past the edge, and the next tile's own begins there.
    const here = [
      road([
        [-0.05, 0.5],
        [0.03, 0.5],
      ]),
      tunnel([
        [0.03, 0.5],
        [0.2, 0.5],
      ]),
    ];
    const west = [
      road([
        [0.5, 0.5],
        [1.05, 0.5],
      ]),
    ];
    const seed = portals([
      { dx: 0, dz: 0, transportation: here },
      { dx: -1, dz: 0, transportation: west },
    ]).find((s) => Math.abs(s.x - 30) < 1e-6);
    if (!seed) throw new Error('no portal');
    const cutting = terrainTunnelCutting(seed, flat);
    const trough = terrainTunnelTrough(cutting, 14);
    expect(trough).toBeGreaterThan(30);
    expect(trough).toBeLessThan(80);
    expect(troughSpans(here, [cutting])[0]?.[0]).toBeCloseTo(30 - trough);
    expect(troughSpans(here, [cutting])[0]?.[1]).toBeCloseTo(30);
    expect(troughSpans(west, [cutting], -1)[0]?.[0]).toBeCloseTo(30 - trough);

    // And where a side street joins the approach partway along one of its line's segments, with
    // the cutting followed no farther than that.
    const joined = underpass(
      road([
        [0.47, 0.5],
        [0.47, 0.3],
      ]),
    );
    const cut = portals([{ dx: 0, dz: 0, transportation: joined }]).map((s) =>
      terrainTunnelCutting(s, flat),
    );
    const spans = troughSpans(joined, cut);
    const portal = cut.find((c) => Math.abs(c.x - 500) < 1e-6);
    if (!portal) throw new Error('no western portal');
    const reach = terrainTunnelTrough(portal, 14);
    expect(spans.some(([from, to]) => Math.abs(to - 500) < 0.01 && to - from > 5)).toBe(true);
    expect(Math.min(...spans.map(([from]) => from))).toBeCloseTo(500 - reach);
  });

  it('keeps the two ends of a short tunnel within what its grade can climb between them', () => {
    // Six meters of tunnel, its eastern road on the ground at a bridge 4 m on.
    const seeds = portals([
      {
        dx: 0,
        dz: 0,
        transportation: [
          road([
            [0.2, 0.5],
            [0.5, 0.5],
          ]),
          tunnel([
            [0.5, 0.5],
            [0.506, 0.5],
          ]),
          road([
            [0.506, 0.5],
            [0.51, 0.5],
          ]),
          road(
            [
              [0.51, 0.5],
              [0.6, 0.5],
            ],
            { bridge: true },
          ),
        ],
      },
    ]);
    const cuttings = seeds.map((seed) => terrainTunnelCutting(seed, flat));
    const step = (cuts: typeof cuttings): number =>
      Math.abs((cuts[0]?.ground as number) - (cuts[1]?.ground as number));
    expect(cuttings).toHaveLength(2);
    expect(step(cuttings)).toBeGreaterThan(3);
    const linked = linkTerrainTunnelCuttings(seeds, cuttings);
    expect(step(linked)).toBeLessThanOrEqual((cuttings[0]?.grade as number) * 6 + 1e-6);
    linked.forEach((cutting, i) => {
      const before = cuttings[i] as (typeof cuttings)[number];
      // Raised only, and never over the ground: floor and depth still add up to it.
      expect(cutting.ground).toBeGreaterThanOrEqual(before.ground);
      expect(cutting.ground + cutting.depth).toBeCloseTo(before.ground + before.depth);
    });
    // Portals a long tunnel lies between keep the cuttings they had.
    const apart = portals([{ dx: 0, dz: 0, transportation: underpass() }]);
    const own = apart.map((seed) => terrainTunnelCutting(seed, flat));
    expect(linkTerrainTunnelCuttings(apart, own)).toEqual(own);
  });

  it('opens a tunnel that ends partway along a street on the ground there, and digs to no dead end', () => {
    // A garage's ramp: from a street's middle, where the street has no vertex, to another's.
    const street = (z: number) =>
      road([
        [0.2, z],
        [0.8, z],
      ]);
    const ramp = tunnel([
      [0.5, 0.5],
      [0.5, 0.56],
    ]);
    const seeds = portals([{ dx: 0, dz: 0, transportation: [street(0.5), street(0.56), ramp] }]);
    expect(seeds.map((seed) => [seed.x, Math.round(seed.z), seed.limit])).toEqual([
      [500, 500, 0],
      [500, 560, 0],
    ]);
    for (const seed of seeds) {
      expect(Math.abs(seed.along?.[0] ?? 0)).toBeCloseTo(1);
      expect(terrainTunnelCutting(seed, flat).depth).toBeCloseTo(0);
    }
    // Its approach is a road's own end, but the tunnel ends in the ground: nothing is dug.
    const stub = [
      road([
        [0.2, 0.5],
        [0.5, 0.5],
      ]),
      tunnel([
        [0.5, 0.5],
        [0.53, 0.5],
      ]),
    ];
    expect(portals([{ dx: 0, dz: 0, transportation: stub }])).toEqual([]);
  });

  it('grades the approach to a footpath tunnel, which the ground is not graded for otherwise', () => {
    const path = (line: [number, number][], extra: Partial<TerrainTransportationFeature> = {}) =>
      road(line, { class: 'path', subclass: 'footway', width: 2.4, ...extra });
    const seed = west([
      path([
        [0.2, 0.5],
        [0.5, 0.5],
      ]),
      path(
        [
          [0.5, 0.5],
          [0.53, 0.5],
        ],
        { tunnel: true },
      ),
      path([
        [0.53, 0.5],
        [0.8, 0.5],
      ]),
    ]);
    const cutting = terrainTunnelCutting(seed, flat);
    const full = 3.5 + 1.5 + 0.43;
    expect(cutting.depth).toBeCloseTo(full);
    expect(cutting.grade).toBe(0.083);
    const [line] = terrainTunnelCuttingLines([cutting]);
    expect(line?.halfWidth).toBeCloseTo(1.8);
    expect(line?.depths?.[0]).toBeCloseTo(full);
    expect(line?.depths?.at(-1)).toBeCloseTo(0);
    expect(line?.points[0]).toBe(500);
    // A road's approach has an earthwork line of its own.
    expect(terrainTunnelCuttingLines([terrainTunnelCutting(west(underpass()), flat)])).toEqual([]);
  });

  it('fits a bore under level ground, runs it straight through a hill, and keeps its portals', () => {
    const level = terrainTunnelBoreProfile(180, () => 10, 10.32, 10.32, {
      grade: 0.08,
      clearance: 6.5,
    });
    expect(level.floorAt(0)).toBeCloseTo(10.32);
    expect(level.floorAt(90)).toBeCloseTo(10.32 - 0.08 * 90);
    expect(level.floorAt(180)).toBeCloseTo(10.32);
    expect(level.groundAt(42)).toBe(10);
    const hill = terrainTunnelBoreProfile(180, () => 80, 10.32, 10.32, {
      grade: 0.08,
      clearance: 6.5,
    });
    expect(hill.floorAt(90)).toBeCloseTo(10.32);
    // From the floors of their cuttings, under cover all the way.
    const cut = terrainTunnelBoreProfile(180, () => 10, 2, 2, { grade: 0.08, clearance: 6.5 });
    expect(cut.floorAt(60)).toBeCloseTo(2);
    // Portals farther apart in height than the grade climbs: still met exactly.
    const steep = terrainTunnelBoreProfile(100, () => 200, 0, 20, { grade: 0.08, clearance: 6.5 });
    expect(steep.floorAt(0)).toBeCloseTo(0);
    expect(steep.floorAt(50)).toBeCloseTo(10);
    expect(steep.floorAt(100)).toBeCloseTo(20);
    // A dip in the hill: under it with cover, going down to it at the grade, no further.
    const dip = terrainTunnelBoreProfile(600, (d) => (d > 270 && d < 330 ? 0 : 40), 10, 10, {
      grade: 0.08,
      clearance: 6.5,
    });
    expect(dip.floorAt(300)).toBeCloseTo(-8);
    expect(dip.floorAt(240)).toBeCloseTo(-8 + 0.08 * 36);
    expect(dip.floorAt(20)).toBeCloseTo(10);
    // Deeper than the grade can reach from the portals: as low as it can.
    const gorge = terrainTunnelBoreProfile(300, (d) => (d > 120 && d < 180 ? -20 : 40), 10, 10, {
      grade: 0.08,
      clearance: 6.5,
    });
    expect(gorge.floorAt(150)).toBeCloseTo(10 - 0.08 * 150);
  });
});

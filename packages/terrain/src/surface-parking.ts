/** Recover parking pavement when a basemap retains aisles but omits parking polygons. */
import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import { pointInPolygon, polygonBounds } from './polygon';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
} from './semantic-types';
import type { SurfaceNetwork } from './surface-network';
import {
  nearParkingPolygon,
  parkingBuildings,
  parkingLoops,
  parkingRoad,
  taggedParkingRoad,
} from './surface-parking-loops';

const coordinates = (polygon: TerrainSemanticPolygon): Polygon => [
  polygon.outer,
  ...(polygon.holes ?? []),
];

/**
 * Strip corners go on a binary lattice (about 1.5 cm in a z15 tile), as source vertices already are
 * (1/4096): polygon-clipping's sweep can lose a segment between near-coincident corners of
 * overlapping strips, or overflow its stack. A lot it still fails on is tried again on a coarser
 * lattice (about 12 cm), then with each cut subtracted on its own.
 */
const ATTEMPTS = [
  { lattice: 65_536, oneByOne: false },
  { lattice: 8_192, oneByOne: false },
  { lattice: 8_192, oneByOne: true },
];
const onLattice = (polygon: Polygon, lattice: number): Polygon =>
  polygon.map((ring) =>
    ring.map(([x, z]): [number, number] => [
      Math.round(x * lattice) / lattice,
      Math.round(z * lattice) / lattice,
    ]),
  );

type Bounds = [number, number, number, number];
const ringBounds = (polygon: Polygon): Bounds => {
  const b: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of polygon[0] ?? []) {
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], z);
    b[2] = Math.max(b[2], x);
    b[3] = Math.max(b[3], z);
  }
  return b;
};

/** Polygons grouped by touching bounds (sweep on x, union-find), in first-member order. */
function clusters(polygons: Polygon[]): { members: Polygon[]; bounds: Bounds }[] {
  const bounds = polygons.map(ringBounds);
  const parent = polygons.map((_, i) => i);
  const root = (i: number): number => {
    let r = i;
    while (parent[r] !== r) {
      const up = parent[parent[r] as number] as number;
      parent[r] = up;
      r = up;
    }
    return r;
  };
  const order = polygons
    .map((_, i) => i)
    .sort((a, b) => (bounds[a]?.[0] ?? 0) - (bounds[b]?.[0] ?? 0));
  for (const [k, i] of order.entries()) {
    const a = bounds[i] as Bounds;
    for (let m = k + 1; m < order.length; m++) {
      const j = order[m] as number,
        b = bounds[j] as Bounds;
      if (b[0] > a[2]) break;
      if (b[1] <= a[3] && b[3] >= a[1]) parent[root(j)] = root(i);
    }
  }
  const groups = new Map<number, { members: Polygon[]; bounds: Bounds }>();
  for (const [i, polygon] of polygons.entries()) {
    const b = bounds[i] as Bounds,
      key = root(i);
    const group = groups.get(key);
    if (!group) groups.set(key, { members: [polygon], bounds: [...b] });
    else {
      group.members.push(polygon);
      group.bounds = [
        Math.min(group.bounds[0], b[0]),
        Math.min(group.bounds[1], b[1]),
        Math.max(group.bounds[2], b[2]),
        Math.max(group.bounds[3], b[3]),
      ];
    }
  }
  return [...groups.values()];
}

/** One union, or member by member when the sweep fails: a member it cannot add is left out. */
function unite(members: Polygon[]): MultiPolygon {
  try {
    return polygonClipping.union(members[0] as Polygon, ...members.slice(1));
  } catch {
    let union: MultiPolygon = [];
    for (const member of members) {
      try {
        union = union.length ? polygonClipping.union(union, member) : [member];
      } catch {
        // Left out: the rest of the lot is still paved.
      }
    }
    return union;
  }
}

interface Aisle {
  a: TerrainSemanticPoint;
  b: TerrainSemanticPoint;
  width: number;
  length: number;
  tagged: boolean;
}
/** A lot to pave, with the middles of the two aisles it was read from, where it was. */
interface LotPart {
  polygon: Polygon;
  aisles?: readonly [TerrainSemanticPoint, TerrainSemanticPoint];
}
interface Strip {
  a: number;
  b: number;
  polygon: Polygon;
  supported: boolean;
  aisles?: LotPart['aisles'];
  /** Offset of run `b` across run `a`, and the overlap along `a`, in metres. */
  separation: number;
  start: number;
  end: number;
}

/** Pairings per tile, and strips per site: bounds for pathological source, far above real lots. */
const MAX_PAIRINGS = 50_000;
const MAX_STRIPS = 1_024;

/**
 * Aisles this close across one row of parked cars or two are laid out as a car park (a double row
 * and an aisle are 18 m), whatever area they lie in: see `greenAround`.
 */
const TIGHT_AISLES = 26;

/** Collapse almost-straight source vertices into aisle runs; curves remain separate runs. */
function aisleRuns(network: SurfaceNetwork): Aisle[] {
  const runs: Aisle[] = [];
  for (const road of network.roads) {
    if (!parkingRoad(road)) continue;
    const points = road.path.points;
    let start = 0;
    const emit = (end: number): void => {
      const a = points[start],
        b = points[end];
      if (!a || !b) return;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length > 0)
        runs.push({ a, b, width: road.width, length, tagged: taggedParkingRoad(road) });
      start = end;
    };
    for (let end = 2; end < points.length; end++) {
      const a = points[start] as TerrainSemanticPoint,
        b = points[end] as TerrainSemanticPoint;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dx = (b[0] - a[0]) / (length || 1),
        dz = (b[1] - a[1]) / (length || 1);
      let straight = length > 0;
      for (let i = start + 1; i < end && straight; i++) {
        const p = points[i] as TerrainSemanticPoint;
        const u = (p[0] - a[0]) * dx + (p[1] - a[1]) * dz;
        const v = -(p[0] - a[0]) * dz + (p[1] - a[1]) * dx;
        straight = u > 0 && u < length && Math.abs(v) <= 0.65;
      }
      if (!straight) emit(end - 1);
    }
    emit(points.length - 1);
  }
  return runs;
}

/** Runs whose bounds come within `reach` metres of run `i`'s bounds, later runs only, ascending. */
function nearbyRuns(runs: Aisle[], reach: number): (i: number) => number[] {
  const size = 64;
  const cells = new Map<string, number[]>();
  const visit = (run: Aisle, pad: number, each: (key: string) => void): void => {
    for (
      let x = Math.floor((Math.min(run.a[0], run.b[0]) - pad) / size);
      x <= Math.floor((Math.max(run.a[0], run.b[0]) + pad) / size);
      x++
    )
      for (
        let z = Math.floor((Math.min(run.a[1], run.b[1]) - pad) / size);
        z <= Math.floor((Math.max(run.a[1], run.b[1]) + pad) / size);
        z++
      )
        each(`${x}/${z}`);
  };
  for (const [i, run] of runs.entries())
    visit(run, 0, (key) => {
      const cell = cells.get(key);
      if (cell) cell.push(i);
      else cells.set(key, [i]);
    });
  return (i) => {
    const found = new Set<number>();
    visit(runs[i] as Aisle, reach, (key) => {
      for (const j of cells.get(key) ?? []) if (j > i) found.add(j);
    });
    return [...found].sort((a, b) => a - b);
  };
}

/** Recover aisle strips and bounded service-road courts with local parking/building evidence. */
export function inferTerrainParkingAreas(
  tile: TerrainSemanticTile,
  network: SurfaceNetwork,
  tileSize: number,
): TerrainLandcoverFeature[] {
  const result: TerrainLandcoverFeature[] = [];
  const sites = tile.landcover
    .filter((f) => /^(commercial|retail)$/.test(f.subclass ?? f.class))
    .flatMap((f) => f.polygons)
    .map((polygon) => ({ polygon, mapped: true }));
  sites.push({
    polygon: {
      outer: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
    mapped: false,
  });
  const kindOf = (f: TerrainLandcoverFeature): string => `${f.class} ${f.subclass ?? ''}`;
  // `cleared` is ground a host replaced (a map override): no lot is inferred across it.
  const taken =
    /aerodrome|airport|apron|runway|taxiway|parking|car_park|playground|pitch|wetland|cleared/;
  const green = /grass|garden|wood|forest|park|scrub|village_green|recreation_ground/;
  const exclusions = [
    ...tile.buildings.flatMap((f) => f.polygons),
    ...tile.water.flatMap((f) => f.polygons ?? []),
    ...tile.landcover.filter((f) => taken.test(kindOf(f))).flatMap((f) => f.polygons),
  ];
  const greens = tile.landcover
    .filter((f) => !taken.test(kindOf(f)) && green.test(kindOf(f)))
    .flatMap((f) => f.polygons)
    .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  /**
   * Whether a green area is only what lies round a lot. The planting between two lots, or the
   * wood a lot stops at, has no aisle in it. A park with the lot's own aisles running through it
   * says nothing about the ground they serve: the visitors' car parks of East Potomac Park in
   * Washington were combs of service road across a lawn.
   */
  const greenAround = (polygon: TerrainSemanticPolygon, parts: readonly LotPart[]): boolean =>
    parts.some(({ aisles }) => aisles?.every((middle) => pointInPolygon(middle, polygon)));
  const buildings = parkingBuildings(tile, tileSize);
  const streets = network.roads.filter(
    (r) =>
      (r.kind === 'street' || r.kind === 'motorway' || r.kind === 'rail') &&
      !r.feature.bridge &&
      (r.feature.layer ?? 0) === 0,
  );
  const crossesStreet = (a: TerrainSemanticPoint, b: TerrainSemanticPoint): boolean =>
    streets.some((road) =>
      road.path.points.some((q, i, points) => {
        const p = points[i - 1];
        if (!p) return false;
        const dx = (b[0] - a[0]) * tileSize,
          dz = (b[1] - a[1]) * tileSize;
        const ex = q[0] - p[0],
          ez = q[1] - p[1];
        const qx = p[0] - a[0] * tileSize,
          qz = p[1] - a[1] * tileSize;
        const denominator = dx * ez - dz * ex;
        if (Math.abs(denominator) < 1e-8) return false;
        const t = (qx * ez - qz * ex) / denominator,
          u = (qx * dz - qz * dx) / denominator;
        return t >= 0 && t <= 1 && u >= 0 && u <= 1;
      }),
    );
  const append = (
    parts: LotPart[],
    boundary: TerrainSemanticPolygon,
    extraCuts: TerrainSemanticPolygon[] = [],
  ): void => {
    const site = coordinates(boundary);
    const others = [...exclusions, ...extraCuts, ...result.flatMap((f) => f.polygons)].map(
      (polygon) => ({ polygon, bounds: polygonBounds(polygon) }),
    );
    const lots: TerrainSemanticPolygon[] = [];
    // Lots whose bounds never touch are clipped apart: one lot the sweep cannot resolve costs
    // only itself, not every other lot in the tile.
    const partOf = new Map(parts.map((part) => [part.polygon, part]));
    for (const { members, bounds } of clusters(parts.map((part) => part.polygon))) {
      const touches = ({ bounds: b }: { bounds: readonly number[] }): boolean =>
        (b[0] as number) < bounds[2] &&
        (b[2] as number) > bounds[0] &&
        (b[1] as number) < bounds[3] &&
        (b[3] as number) > bounds[1];
      const lot = members.map((member) => partOf.get(member) as LotPart);
      const cuts = [
        ...others.filter(touches),
        ...greens.filter((g) => touches(g) && !greenAround(g.polygon, lot)),
      ].map((c) => coordinates(c.polygon));
      for (const { lattice, oneByOne } of ATTEMPTS) {
        try {
          let clipped = polygonClipping.intersection(
            unite(members.map((m) => onLattice(m, lattice))),
            site,
          );
          if (oneByOne)
            for (const cut of cuts)
              if (clipped.length) clipped = polygonClipping.difference(clipped, cut);
          if (!oneByOne && cuts.length) clipped = polygonClipping.difference(clipped, ...cuts);
          for (const p of clipped)
            lots.push({
              outer: p[0] as TerrainSemanticPoint[],
              holes: p.slice(1) as TerrainSemanticPoint[][],
            });
          break;
        } catch {
          // Malformed source topology must never invent a fallback rectangle outside the site.
        }
      }
    }
    if (lots.length) result.push({ class: 'parking', subclass: 'inferred', polygons: lots });
  };
  const allSegments = aisleRuns(network);
  let comparisons = 0;
  for (const site of sites) {
    const { polygon, mapped } = site;
    const minimumLength = 12;
    const segments = allSegments.filter(
      (s) =>
        s.length >= minimumLength &&
        (!mapped ||
          pointInPolygon(
            [(s.a[0] + s.b[0]) / (2 * tileSize), (s.a[1] + s.b[1]) / (2 * tileSize)],
            polygon,
          )),
    );
    const strips: Strip[] = [];
    const neighbors = new Map<number, Set<number>>();
    const near = nearbyRuns(segments, 65);
    for (let i = 0; i < segments.length && strips.length < MAX_STRIPS; i++) {
      const a = segments[i];
      if (!a) continue;
      const dx = (a.b[0] - a.a[0]) / a.length,
        dz = (a.b[1] - a.a[1]) / a.length;
      for (const j of near(i)) {
        if (++comparisons > MAX_PAIRINGS || strips.length >= MAX_STRIPS) break;
        const b = segments[j];
        const alignment = b
          ? Math.abs(dx * (b.b[0] - b.a[0]) + dz * (b.b[1] - b.a[1])) / b.length
          : 0;
        if (!b || alignment < 0.5) continue;
        const along = (p: TerrainSemanticPoint): number =>
          (p[0] - a.a[0]) * dx + (p[1] - a.a[1]) * dz;
        const across = (p: TerrainSemanticPoint): number =>
          -(p[0] - a.a[0]) * dz + (p[1] - a.a[1]) * dx;
        const separation = (across(b.a) + across(b.b)) / 2;
        if (Math.abs(separation) < 9 || Math.abs(separation) > 60) continue;
        const start = Math.max(0, Math.min(along(b.a), along(b.b)));
        const end = Math.min(a.length, Math.max(along(b.a), along(b.b)));
        // Reject distant runs before searching building footprints or street barriers.
        if (end - start < 12 || end - start < Math.min(a.length, b.length) * 0.5) continue;
        const point = (u: number, v: number): TerrainSemanticPoint => [
          (a.a[0] + dx * u - dz * v) / tileSize,
          (a.a[1] + dz * u + dx * v) / tileSize,
        ];
        const supported =
          mapped ||
          a.tagged ||
          b.tagged ||
          buildings.some((p) =>
            nearParkingPolygon(point((start + end) / 2, separation / 2), p, 30 / tileSize),
          );
        if (!supported && end - start < 20) continue;
        if (
          !supported &&
          (a.length < 28 || b.length < 28 || Math.abs(separation) > 26 || alignment < 0.97)
        )
          continue;
        const margin = Math.max(a.width, b.width) / 2 + 5.2;
        // Follow both actual aisles; an average separation leaves wedges in angled lots.
        const acrossAt = (u: number): number =>
          across(b.a) +
          ((across(b.b) - across(b.a)) * (u - along(b.a))) / (along(b.b) - along(b.a));
        const v0 = acrossAt(start),
          v1 = acrossAt(end);
        if (v0 * v1 < -1e-6 || Math.max(Math.abs(v0), Math.abs(v1)) > 65) continue;
        if (crossesStreet(point((start + end) / 2, 0), point((start + end) / 2, (v0 + v1) / 2)))
          continue;
        const middle = (run: Aisle): TerrainSemanticPoint => [
          (run.a[0] + run.b[0]) / (2 * tileSize),
          (run.a[1] + run.b[1]) / (2 * tileSize),
        ];
        strips.push({
          ...(Math.abs(separation) <= TIGHT_AISLES ? { aisles: [middle(a), middle(b)] } : {}),
          a: i,
          b: j,
          supported,
          separation,
          start,
          end,
          polygon: [
            [
              point(start - 1, Math.min(0, v0) - margin),
              point(end + 1, Math.min(0, v1) - margin),
              point(end + 1, Math.max(0, v1) + margin),
              point(start - 1, Math.max(0, v0) + margin),
            ],
          ],
        });
        for (const [from, to] of [
          [i, j],
          [j, i],
        ] as const) {
          const list = neighbors.get(from) ?? new Set<number>();
          list.add(to);
          neighbors.set(from, list);
        }
      }
    }
    // A single pair of residential driveways or a U-turn must not turn into a parking lot.
    const accepted = strips.filter(
      (s) =>
        s.supported || (neighbors.get(s.a)?.size ?? 0) >= 2 || (neighbors.get(s.b)?.size ?? 0) >= 2,
    );
    // A strip across a nearer aisle paired with both its runs repeats the two strips either side
    // of that aisle: a dense array (stadium lots, ferry holding lanes) unions one strip per gap,
    // not every pair within reach, whose overlaps made the union slow.
    const spanned = (s: Strip): boolean => {
      const a = segments[s.a] as Aisle;
      const dx = (a.b[0] - a.a[0]) / a.length,
        dz = (a.b[1] - a.a[1]) / a.length;
      for (const j of neighbors.get(s.a) ?? []) {
        if (j === s.b || !neighbors.get(s.b)?.has(j)) continue;
        const m = segments[j] as Aisle;
        const u0 = (m.a[0] - a.a[0]) * dx + (m.a[1] - a.a[1]) * dz,
          u1 = (m.b[0] - a.a[0]) * dx + (m.b[1] - a.a[1]) * dz;
        const v =
          (-(m.a[0] - a.a[0]) * dz +
            (m.a[1] - a.a[1]) * dx -
            (m.b[0] - a.a[0]) * dz +
            (m.b[1] - a.a[1]) * dx) /
          2;
        if (
          v * Math.sign(s.separation) > 0 &&
          Math.abs(v) < Math.abs(s.separation) &&
          Math.min(u0, u1) <= s.start + 2 &&
          Math.max(u0, u1) >= s.end - 2
        )
          return true;
      }
      return false;
    };
    append(
      accepted.filter((s) => !spanned(s)),
      polygon,
    );
  }
  append(
    parkingLoops(tile, network, tileSize, buildings).map((loop) => ({
      polygon: coordinates(loop),
    })),
    (sites.at(-1) as { polygon: TerrainSemanticPolygon }).polygon,
    tile.landcover
      .filter((f) => /residential/.test(`${f.class} ${f.subclass ?? ''}`))
      .flatMap((f) => f.polygons),
  );
  return result;
}

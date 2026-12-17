/** Deterministic apron parking and bounded residency; aircraft belong to the host's flight world. */
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import { pointInPolygon, type TerrainSemanticPoint } from '@bendyline/molen-terrain/kernel';
import { compassBearing, type EarthPlace, haversineDistance } from './airfields';
import type { EarthAirport, EarthAirportLayout, EarthAirports } from './airports';
import { earthTypeSummary } from './type-catalog';

export interface EarthAirportStand extends EarthPlace {
  id: string;
  airport: string;
  type: string;
  heading: number;
  /** Conservative clearance circle around the airframe, metres. */
  radius: number;
  /** The airframe's footprint on `heading`, metres: nose to tail, then wingtip to wingtip. */
  length: number;
  span: number;
}

const fleets = {
  'general-aviation': ['cessna_172s', 'pa_28_180', 'cessna_182t', 'cirrus_sr22t', 'diamond_da42'],
  regional: ['atr_72_600', 'embraer_e175', 'dash_8_q400', 'cessna_208b', 'king_air_350i'],
  airline: ['boeing_737_800', 'airbus_a320neo', 'a220_300', 'embraer_e175'],
  mixed: [
    'cessna_172s',
    'citation_cj4',
    'king_air_350i',
    'boeing_737_800',
    'gulfstream_g650er',
    'cessna_182t',
  ],
} as const;

type Point = TerrainSemanticPoint;
function edgeDistance(p: Point, a: Point, b: Point): number {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
function ringDistance(p: Point, ring: Point[]): number {
  return Math.min(...ring.map((a, i) => edgeDistance(p, a, ring[(i + 1) % ring.length] as Point)));
}
/** Distance from `p` to the box of half extents `hu`×`hv` centred on the origin; 0 inside. */
function boxPointDistance(p: Point, hu: number, hv: number): number {
  return Math.hypot(Math.max(0, Math.abs(p[0]) - hu), Math.max(0, Math.abs(p[1]) - hv));
}
/** Distance from segment `a`–`b` to the origin-centred box of half extents `hu`×`hv`; 0 on contact. */
function boxSegmentDistance(a: Point, b: Point, hu: number, hv: number): number {
  // Liang–Barsky: does any part of the segment lie inside the box?
  let t0 = 0,
    t1 = 1;
  const d = [b[0] - a[0], b[1] - a[1]] as const;
  const clip = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0;
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    return t0 <= t1;
  };
  if (
    clip(-d[0], a[0] + hu) &&
    clip(d[0], hu - a[0]) &&
    clip(-d[1], a[1] + hv) &&
    clip(d[1], hv - a[1])
  )
    return 0;
  // Apart, a convex box and a segment are nearest at an endpoint of one or a corner of the other.
  const corners: Point[] = [
    [hu, hv],
    [-hu, hv],
    [-hu, -hv],
    [hu, -hv],
  ];
  return Math.min(
    boxPointDistance(a, hu, hv),
    boxPointDistance(b, hu, hv),
    ...corners.map((c) => edgeDistance(c, a, b)),
  );
}
/** A parked heading's axes, `[sin, cos]` of the compass bearing: east and north along the nose. */
type Axis = readonly [number, number];
/** `q` in the frame of an airframe parked at `center`: along its nose, then across its wings. */
function airframeFrame(q: Point, center: Point, [fu, fv]: Axis): Point {
  const dx = q[0] - center[0],
    dz = q[1] - center[1];
  return [dx * fu + dz * fv, dx * fv - dz * fu];
}
/** Whether the footprint `half` at `center` keeps `gap` from every edge of `line`. */
function footprintClearOf(
  line: readonly Point[],
  center: Point,
  half: Point,
  gap: number,
  ring: boolean,
  axis: Axis,
): boolean {
  // Beyond the footprint's corners an edge is clear; most are, and cheaper to rule out.
  const corner = Math.hypot(half[0], half[1]) + gap;
  for (let i = 0; i < line.length - (ring ? 0 : 1); i++) {
    const a = line[i] as Point;
    const b = line[(i + 1) % line.length] as Point;
    if (edgeDistance(center, a, b) >= corner) continue;
    const near = boxSegmentDistance(
      airframeFrame(a, center, axis),
      airframeFrame(b, center, axis),
      half[0],
      half[1],
    );
    if (near < gap) return false;
  }
  return true;
}

/**
 * Whether an airframe parked at `stand` keeps `gap` metres (default 1) from every outline (WGS84
 * `[longitude, latitude]` rings), by its footprint on the stand's heading. For the buildings a
 * host draws that the plan never saw: the layouts keep clear only what OpenStreetMap maps on the
 * aprons, and a terrain package can draw footprints from other sources there (Qualla's building
 * detail adds Google Open Buildings). The plan keeps 3 m from what it knew; the default allows for
 * a drawn copy of one of those lying a metre or so off the layout's simplified outline.
 */
export function airportStandClear(
  stand: EarthAirportStand,
  outlines: readonly (readonly TerrainSemanticPoint[])[],
  gap = 1,
): boolean {
  const sx = 111_195 * Math.cos((stand.latitude * Math.PI) / 180),
    sz = 111_195;
  const center: Point = [0, 0];
  const half: Point = [stand.length / 2, stand.span / 2];
  const axis: Axis = [Math.sin(stand.heading), Math.cos(stand.heading)];
  return outlines.every((outline) => {
    if (outline.length < 3) return true;
    const ring = outline.map(
      (p): Point => [(p[0] - stand.longitude) * sx, (p[1] - stand.latitude) * sz],
    );
    // A building around the whole airframe has no edge near it.
    return (
      !pointInPolygon(center, { outer: ring }) &&
      footprintClearOf(ring, center, half, gap, true, axis)
    );
  });
}

/** Uses mapped apron polygons only. No guessed stands beside a runway or on unknown ground. */
export function planAirportApron(
  airport: EarthAirport,
  layout: EarthAirportLayout,
  types: TypeLibrary,
): EarthAirportStand[] {
  const origin: Point = [layout.bounds[0], layout.bounds[1]];
  const sx = 111_195 * Math.cos((origin[1] * Math.PI) / 180),
    sz = 111_195;
  const local = (p: Point): Point => [(p[0] - origin[0]) * sx, (p[1] - origin[1]) * sz];
  const geo = (p: Point): EarthPlace => ({
    longitude: origin[0] + p[0] / sx,
    latitude: origin[1] + p[1] / sz,
  });
  const runways = airport.runways.map((r) => ({ ...r, ends: r.ends.map(local) as [Point, Point] }));
  const longest = [...airport.runways].sort(
    (a, b) =>
      Math.hypot(...local(b.ends[0]).map((v, i) => v - (local(b.ends[1])[i] ?? 0))) -
      Math.hypot(...local(a.ends[0]).map((v, i) => v - (local(a.ends[1])[i] ?? 0))),
  )[0];
  if (!longest) return [];
  const length = haversineDistance(
    { longitude: longest.ends[0][0], latitude: longest.ends[0][1] },
    { longitude: longest.ends[1][0], latitude: longest.ends[1][1] },
  );
  const profile =
    layout.profile ??
    (airport.type === 'large_airport'
      ? 'airline'
      : airport.scheduledService
        ? 'regional'
        : 'general-aviation');
  const available = new Set(types.idsWith('aircraft'));
  const choices = fleets[profile].flatMap((kind) => {
    const type = `molen.entities.aircraft.${kind}`;
    if (!available.has(type) || !types.hasComponent(type, 'mountable')) return [];
    // Sizes from the summary: the type itself is read when one is parked (`EarthAircraft.stage`).
    const spec = earthTypeSummary(types, type);
    if (spec.length === undefined || spec.span === undefined) return [];
    // Fleet category alone does not guarantee a usable runway.
    if (length < Math.max(450, spec.length * 45)) return [];
    return [
      {
        type,
        radius: Math.hypot(spec.span, spec.length) / 2 + 3,
        length: spec.length,
        span: spec.span,
        half: [spec.length / 2, spec.span / 2] as Point,
      },
    ];
  });
  if (!choices.length) return [];
  const heading = compassBearing(
    { longitude: longest.ends[0][0], latitude: longest.ends[0][1] },
    { longitude: longest.ends[1][0], latitude: longest.ends[1][1] },
  );
  const polygon = (p: { outer: Point[]; holes?: Point[][] }) => ({
    outer: p.outer.map(local),
    holes: p.holes?.map((h) => h.map(local)),
  });
  const box = (points: Point[], pad: number): [number, number, number, number] => [
    Math.min(...points.map((v) => v[0])) - pad,
    Math.min(...points.map((v) => v[1])) - pad,
    Math.max(...points.map((v) => v[0])) + pad,
    Math.max(...points.map((v) => v[1])) + pad,
  ];
  const near = (b: [number, number, number, number], p: Point, d: number): boolean =>
    p[0] >= b[0] - d && p[0] <= b[2] + d && p[1] >= b[1] - d && p[1] <= b[3] + d;
  const buildings = [
    ...layout.tile.buildings.flatMap((b) => b.polygons.map(polygon)),
    ...(layout.clearance?.buildings ?? []).map(polygon),
  ].map((b) => ({ ...b, box: box(b.outer, 0) }));
  const taxiways = [
    ...layout.tile.transportation
      .filter((t) => /^(taxiway|taxilane)$/.test(t.subclass ?? t.class))
      .flatMap((t) => t.lines.map((line) => ({ line: line.map(local), width: t.width ?? 18 }))),
    ...(layout.clearance?.taxiways ?? []).map((t) => ({
      line: t.line.map(local),
      width: t.width ?? 18,
    })),
  ].map((t) => ({ ...t, box: box(t.line, t.width / 2 + 4) }));
  const stands: EarthAirportStand[] = [];
  const occupied: { p: Point; radius: number; half: Point }[] = [];
  /** Whether an airframe of clearance `radius` parks at `center` on apron polygon `p`. */
  const fits = (
    center: Point,
    radius: number,
    p: { outer: Point[]; holes?: Point[][] },
  ): boolean => {
    const [x, z] = center;
    if (
      layout.activityZones?.some((zone) => {
        const c = local(zone.center);
        return Math.hypot(x - c[0], z - c[1]) < radius + zone.radius + 3;
      })
    )
      return false;
    if (
      ringDistance(center, p.outer) < radius ||
      p.holes?.some((h) => ringDistance(center, h) < radius)
    )
      return false;
    if (
      buildings.some(
        (b) =>
          near(b.box, center, radius) &&
          (pointInPolygon(center, b) || ringDistance(center, b.outer) < radius),
      )
    )
      return false;
    if (runways.some((r) => edgeDistance(center, r.ends[0], r.ends[1]) < radius + r.width / 2 + 20))
      return false;
    if (
      taxiways.some(
        (t) =>
          near(t.box, center, radius) &&
          t.line
            .slice(1)
            .some((b, i) => edgeDistance(center, t.line[i] as Point, b) < radius + t.width / 2 + 4),
      )
    )
      return false;
    return !occupied.some((s) => Math.hypot(x - s.p[0], z - s.p[1]) < radius + s.radius + 5);
  };
  // Every airframe here parks on one heading, so its real footprint (length along the nose, span
  // across) is a box in a frame shared by all stands. Same clearances as the circles above, which
  // overstate an airframe across its diagonal: a terminal apron between a building line and a
  // taxilane is rarely deep enough for the circle of a 737.
  const axis: Axis = [Math.sin(heading), Math.cos(heading)];
  const frame = (q: Point, center: Point): Point => airframeFrame(q, center, axis);
  const clearOf = (line: Point[], center: Point, half: Point, gap: number, ring: boolean) =>
    footprintClearOf(line, center, half, gap, ring, axis);
  const fitsFootprint = (
    center: Point,
    half: Point,
    p: { outer: Point[]; holes?: Point[][] },
  ): boolean => {
    const reach = Math.hypot(half[0], half[1]) + 3;
    if (
      occupied.some((s) => {
        const [du, dv] = frame(s.p, center);
        return Math.abs(du) < half[0] + s.half[0] + 11 && Math.abs(dv) < half[1] + s.half[1] + 11;
      })
    )
      return false;
    if (
      layout.activityZones?.some(
        (zone) =>
          boxPointDistance(frame(local(zone.center), center), half[0], half[1]) < zone.radius + 6,
      )
    )
      return false;
    if (!clearOf(p.outer, center, half, 3, true)) return false;
    if (p.holes?.some((h) => !clearOf(h, center, half, 3, true))) return false;
    if (
      buildings.some(
        (b) =>
          near(b.box, center, reach) &&
          (pointInPolygon(center, b) || !clearOf(b.outer, center, half, 3, true)),
      )
    )
      return false;
    if (runways.some((r) => !clearOf(r.ends, center, half, r.width / 2 + 23, false))) return false;
    return !taxiways.some(
      (t) => near(t.box, center, reach) && !clearOf(t.line, center, half, t.width / 2 + 7, false),
    );
  };
  const aprons = [...layout.tile.landcover]
    .filter((f) => f.class === 'apron')
    .sort((a, b) => String(a.id).localeCompare(String(b.id), 'en'))
    .map((apron) => ({ id: apron.id, polygons: apron.polygons.map(polygon) }));
  const counts = new Map<(typeof aprons)[number], number>();
  const largestFirst = [...choices].sort((a, b) => b.radius - a.radius);
  // Inside every footprint: where it does not fit, none does (most grid points).
  const smallest: Point = [
    Math.min(...choices.map((c) => c.half[0])),
    Math.min(...choices.map((c) => c.half[1])),
  ];
  // First the fleet in turn, each grid point trying only its own airframe; then the space left
  // (a small apron at a big airport) filled with the largest airframe that fits it; then the
  // largest that fits by its real footprint rather than its circle.
  for (const pass of ['rotation', 'fill', 'footprint'] as const) {
    for (const apron of aprons) {
      let count = counts.get(apron) ?? 0;
      for (const [part, p] of apron.polygons.entries()) {
        const minX = Math.min(...p.outer.map((v) => v[0])),
          maxX = Math.max(...p.outer.map((v) => v[0]));
        const minZ = Math.min(...p.outer.map((v) => v[1])),
          maxZ = Math.max(...p.outer.map((v) => v[1]));
        // Stable geographic grid, independent of tile cuts, camera, and residency order.
        for (let z = Math.ceil(minZ / 24) * 24; z < maxZ && count < 8; z += 24) {
          for (let x = Math.ceil(minX / 24) * 24; x < maxX && count < 8; x += 24) {
            const center: Point = [x, z];
            if (!pointInPolygon(center, p)) continue;
            const turn = choices[(stands.length + Number(part)) % choices.length];
            const choice =
              pass === 'rotation'
                ? turn && fits(center, turn.radius, p)
                  ? turn
                  : undefined
                : pass === 'fill'
                  ? largestFirst.find((c) => fits(center, c.radius, p))
                  : fitsFootprint(center, smallest, p)
                    ? largestFirst.find((c) => fitsFootprint(center, c.half, p))
                    : undefined;
            if (!choice) continue;
            const radius = choice.radius;
            stands.push({
              id: `apron:${airport.id}:${apron.id}:${part}:${x}:${z}`,
              airport: airport.id,
              type: choice.type,
              ...geo(center),
              heading,
              radius,
              length: choice.length,
              span: choice.span,
            });
            occupied.push({ p: center, radius, half: choice.half });
            count++;
          }
        }
      }
      counts.set(apron, count);
    }
  }
  return stands;
}

export interface EarthAirportPopulationHost {
  /** False defers placement until supporting terrain is ready. */
  spawn(stand: EarthAirportStand): boolean | Promise<boolean>;
  remove(id: string): void;
  pose(id: string): (EarthPlace & { occupied: boolean; speed: number }) | undefined;
  /**
   * Whether something else has taken a stand's ground: a map override stands there, or a building
   * the host draws that the plan did not know of (see `airportStandClear`). Such a stand is left
   * empty, and an aircraft parked on it is removed as one out of range is (a taken one stays its
   * taker's).
   */
  blocked?(stand: EarthAirportStand): boolean;
  /**
   * False holds a stand back from admission for now, as while the buildings around it stream in
   * and `blocked` cannot judge it yet. The stands after it are admitted meanwhile; a parked
   * aircraft is never removed for this.
   */
  ready?(stand: EarthAirportStand): boolean;
}

/** A taken aircraft remains the same host-owned entity and its original stand stays empty. */
export class EarthAirportPopulation {
  private readonly plans = new Map<string, Promise<EarthAirportStand[]>>();
  private readonly resident = new Map<string, EarthAirportStand>();
  private readonly claimed = new Set<string>();
  private readonly loading = new Set<string>();
  private nextUpdate = -Infinity;
  private generation = 0;
  private disposed = false;
  constructor(
    private readonly airports: EarthAirports,
    private readonly types: TypeLibrary,
    private readonly host: EarthAirportPopulationHost,
    private readonly onError: (error: unknown) => void = console.error,
  ) {}

  /** Call at boarding so even a brief visit transfers ownership before the next residency update. */
  claim(id: string): void {
    if (!this.resident.has(id)) return;
    this.claimed.add(id);
    this.resident.delete(id);
  }

  /** Call with geographic observer position. At most twelve parked aircraft within 1.8 km. */
  update(now: number, observer: EarthPlace): void {
    if (this.disposed || now < this.nextUpdate) return;
    this.nextUpdate = now + 1000;
    for (const [id, stand] of this.resident) {
      const pose = this.host.pose(id);
      if (pose && (pose.occupied || pose.speed > 1 || haversineDistance(pose, stand) > 8)) {
        this.claim(id);
      }
    }
    const generation = ++this.generation;
    const reach = 8000 / 111_195;
    const across = reach / Math.max(0.05, Math.cos((observer.latitude * Math.PI) / 180));
    void this.airports
      .layoutsIn([
        observer.longitude - across,
        observer.latitude - reach,
        observer.longitude + across,
        observer.latitude + reach,
      ])
      .then((layouts) =>
        Promise.all(
          layouts
            .filter(
              (l) =>
                haversineDistance(observer, {
                  longitude: (l.bounds[0] + l.bounds[2]) / 2,
                  latitude: (l.bounds[1] + l.bounds[3]) / 2,
                }) < 8000,
            )
            .map((layout) => this.plan(layout)),
        ),
      )
      .then((plans) => {
        if (this.disposed || generation !== this.generation) return;
        const desired = plans
          .flat()
          .filter(
            (s) =>
              !this.claimed.has(s.id) &&
              haversineDistance(observer, s) < 1800 &&
              this.host.blocked?.(s) !== true,
          )
          .sort(
            (a, b) =>
              haversineDistance(observer, a) - haversineDistance(observer, b) ||
              a.id.localeCompare(b.id, 'en'),
          )
          .slice(0, 12);
        const ids = new Set(desired.map((s) => s.id));
        for (const [id, parked] of this.resident)
          if (!ids.has(id)) {
            const pose = this.host.pose(id);
            if (pose && (pose.occupied || pose.speed > 1 || haversineDistance(pose, parked) > 8))
              this.claim(id);
            else {
              this.host.remove(id);
              this.resident.delete(id);
            }
          }
        // Serialize heavy model admissions: terrain and an already boarded aircraft retain priority.
        if (this.loading.size) return;
        const stand = desired.find(
          (s) => !this.resident.has(s.id) && this.host.ready?.(s) !== false,
        );
        if (!stand) return;
        this.loading.add(stand.id);
        this.resident.set(stand.id, stand);
        void Promise.resolve()
          .then(() => this.host.spawn(stand))
          .then((placed) => {
            if (placed === false) this.resident.delete(stand.id);
            if (this.disposed || (!this.resident.has(stand.id) && !this.claimed.has(stand.id)))
              this.host.remove(stand.id);
          })
          .catch((error: unknown) => {
            this.resident.delete(stand.id);
            this.host.remove(stand.id);
            this.onError(error);
          })
          .finally(() => this.loading.delete(stand.id));
      })
      .catch(this.onError);
  }

  /** One plan per layout for the session: a layout read again after eviction plans the same. */
  private plan(layout: EarthAirportLayout): Promise<EarthAirportStand[]> {
    const key = `${layout.id}:${layout.bounds.join(',')}`;
    let plan = this.plans.get(key);
    if (!plan) {
      plan = this.airports
        .inBounds(layout.bounds)
        .then((records) => {
          const airport = records.find((a) => a.id === layout.id);
          return airport ? planAirportApron(airport, layout, this.types) : [];
        })
        .catch((error: unknown) => {
          this.plans.delete(key);
          throw error;
        });
      this.plans.set(key, plan);
    }
    return plan;
  }

  dispose(): void {
    this.disposed = true;
    for (const id of this.resident.keys()) this.host.remove(id);
    this.resident.clear();
  }
}

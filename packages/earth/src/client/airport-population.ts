/**
 * Which aircraft stand at an airport, and which of them can be boarded.
 *
 * Where the airport's stands are mapped (airport-facilities.ts), the taken ones have an aircraft of
 * the stand's size, nose in, as the jet bridges and the vehicles round it expect. Ground without
 * mapped stands is parked by rule: a grid over the mapped aprons, clear of buildings, taxiways and
 * runways. Of all those near the viewer the nearest dozen are aircraft of the host's own flight
 * world (`EarthAirportPopulationHost.spawn`), admitted one at a time; the rest, and every wide-body,
 * which no content type flies, are only shown (`EarthAirportPopulationHost.show`,
 * parked-aircraft.ts). Everything is decided from the airport's data alone, so a stand is as it was
 * on every visit. An aircraft taken by the player stays theirs, and its stand stays empty.
 */
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import { pointInPolygon, type TerrainSemanticPoint } from '@bendyline/molen-terrain/kernel';
import {
  STAND_AIRCRAFT,
  type StandAircraft,
  standAircraftFor,
} from '@bendyline/molen-worldgen-earth/kernel';
import { compassBearing, type EarthPlace, haversineDistance } from './airfields';
import { type EarthAirportFacilities, standOccupied, standTurnround } from './airport-facilities';
import type { EarthAirport, EarthAirportLayout, EarthAirports } from './airports';
import { earthTypeHasLivery, earthTypeSummary } from './type-catalog';

/** An aircraft standing at an airport; the place is the middle of its length. */
export interface EarthParkedAircraft extends EarthPlace {
  id: string;
  airport: string;
  heading: number;
  /** Its size and shape, for whoever draws it without its own model. */
  aircraft: StandAircraft;
  /** That shape's size here, where it is not the class's own (default 1). */
  scale?: number;
  /** The content type parked here, when there is one of this size to board. */
  type?: string;
  /** What that type wears here: one of its civil liveries (many wear a service's by default). */
  livery?: string;
  /** The scene of its loading that plays here (`standTurnround`). */
  turnround?: string;
  /** A stand of the airport's own data: its ground is known to be clear of the map's buildings. */
  mapped?: true;
  /** Conservative clearance circle around the airframe, metres. */
  radius: number;
  /** The airframe's footprint on `heading`, metres: nose to tail, then wingtip to wingtip. */
  length: number;
  span: number;
}
/** A parked aircraft that can be boarded. */
export interface EarthAirportStand extends EarthParkedAircraft {
  type: string;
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

/** What stands at a mapped stand of each size, of what the content packs fly. */
const standFleets: Readonly<Record<StandAircraft, readonly string[]>> = {
  widebody: [],
  narrowbody: ['boeing_737_800', 'airbus_a320neo', 'boeing_737_800', 'a220_300'],
  regional: ['embraer_e175', 'dash_8_q400', 'embraer_e175', 'atr_72_600'],
  light: ['cessna_172s', 'pa_28_180', 'cessna_182t', 'cirrus_sr22t', 'diamond_da42'],
};

/**
 * What an aircraft parked at a civil airport may wear, by type. Most types' own selection is a
 * service's (the ATR 72's a navy's, the Dash 8's a water bomber's); these are the carriers',
 * factories' and flying schools' among their variants.
 */
const civilLiveries: Readonly<Record<string, readonly string[]>> = {
  cessna_172s: ['skyhawk-sp-1998', 'flight-school-2020'],
  cessna_182t: ['skylane-2009-black-orange', 'skylane-2009-black-olive', 'skylane-2013-navy'],
  pa_28_180: [
    'cherokee-b-1964-blue',
    'cherokee-d-1968-navy-red',
    'cherokee-f-1971-maroon',
    'cherokee-1968-blue-sweep',
  ],
  cirrus_sr22t: ['factory-crimson-silver', 'factory-g7-blue-white', 'carbon-edition'],
  diamond_da42: ['factory-stripes-sweden', 'airline-school-navy', 'university-trainer-blue'],
  cessna_208b: ['textron-ex-2023'],
  king_air_350i: ['silver-and-red', 'factory-350i-champagne', 'white-and-navy'],
  citation_cj4: [
    'champagne-black-tail',
    'red-navy-pinstripes',
    'factory-red-black',
    'factory-green',
  ],
  gulfstream_g650er: ['white-black-accents', 'navy-red-pinstripes'],
  atr_72_600: ['white-green-lime-sweep', 'white-over-navy-pinline', 'white-purple-tail-freighter'],
  dash_8_q400: ['purple-orange-red-bands', 'white-teal-blue-tail', 'white-navy-tail'],
  embraer_e175: [
    'white-grey-belly-blue-tail',
    'white-navy-belly-navy-tail',
    'silver-flag-stripe-tail',
    'sky-blue-upper-white-fin',
    'navy-tail-aurora-lines',
  ],
  a220_300: [
    'white-lime-sweep',
    'white-navy-belly-navy-tail',
    'navy-belly-streamer-tail',
    'white-black-belly-black-tail',
    'sky-blue-over-silver',
  ],
  boeing_737_800: [
    'bold-blue-heart-sweep',
    'white-navy-belly-gold-line',
    'sky-blue-upper-white-fin',
    'silver-flag-stripe-tail',
    'white-navy-belly-navy-tail',
  ],
  airbus_a320neo: [
    'white-orange-tail',
    'all-over-yellow',
    'white-magenta-purple',
    'white-deep-blue-tail',
    'red-white-band-stripes',
  ],
};

/** The livery an aircraft of a content type wears on its stand; none of its own when unlisted. */
function parkedLivery(types: TypeLibrary, type: string, id: string): { livery?: string } {
  const liveries = (civilLiveries[type.slice(type.lastIndexOf('.') + 1)] ?? []).filter((livery) =>
    earthTypeHasLivery(types, type, livery),
  );
  const livery = liveries[hash(`${id}:livery`) % Math.max(1, liveries.length)];
  return livery === undefined ? {} : { livery };
}

/** A stable pick from a string, 0 to 2^32. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}

/** The aircraft at an airport's mapped stands: one at each that `standOccupied` says is taken. */
export function planAirportStands(
  { id: airport, stands }: Pick<EarthAirportFacilities, 'id' | 'stands'>,
  types: TypeLibrary,
): EarthParkedAircraft[] {
  if (!stands?.length) return [];
  const available = new Set(types.idsWith('aircraft'));
  const parked: EarthParkedAircraft[] = [];
  stands.forEach((record, index) => {
    const [longitude, latitude, bearing, span, kind] = record;
    if (!standOccupied(airport, index, kind)) return;
    const aircraft = standAircraftFor(span);
    const id = `stand:${airport}:${index}`;
    const turnround = standTurnround(airport, index, record);
    const fleet = standFleets[aircraft].flatMap((name) => {
      const type = `molen.entities.aircraft.${name}`;
      if (!available.has(type) || !types.hasComponent(type, 'mountable')) return [];
      const size = earthTypeSummary(types, type);
      if (size.length === undefined || size.span === undefined || size.span > span) return [];
      return [{ type, length: size.length, span: size.span }];
    });
    const own = fleet[hash(id) % Math.max(1, fleet.length)];
    // Where no type fits, a generic shape does, drawn no wider than the stand has room for.
    const generic = STAND_AIRCRAFT[aircraft];
    const fit = Math.min(1, span / generic.span);
    const size = own ?? { length: generic.length * fit, span: generic.span * fit };
    // The stand is where the nose stops; the aircraft's place is the middle of its length.
    const heading = (bearing * Math.PI) / 180;
    const back = size.length / 2 / 111_195;
    parked.push({
      id,
      airport,
      ...(own ? { type: own.type, ...parkedLivery(types, own.type, id) } : {}),
      ...(turnround !== undefined ? { turnround } : {}),
      mapped: true,
      aircraft,
      scale: size.length / generic.length,
      latitude: latitude - Math.cos(heading) * back,
      longitude: longitude - (Math.sin(heading) * back) / Math.cos((latitude * Math.PI) / 180),
      heading,
      radius: Math.hypot(size.length, size.span) / 2 + 3,
      length: size.length,
      span: size.span,
    });
  });
  return parked;
}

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

/**
 * Uses mapped apron polygons only. No guessed stands beside a runway or on unknown ground, nor on
 * an apron whose stands are mapped (`facilities`): those say what stands there.
 */
export function planAirportApron(
  airport: EarthAirport,
  layout: EarthAirportLayout,
  types: TypeLibrary,
  facilities?: Pick<EarthAirportFacilities, 'stands'>,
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
  const mapped = (facilities?.stands ?? []).map(([lon, lat]) => local([lon, lat]));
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
        if (mapped.some((stand) => pointInPolygon(stand, p))) continue;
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
            const id = `apron:${airport.id}:${apron.id}:${part}:${x}:${z}`;
            stands.push({
              id,
              airport: airport.id,
              type: choice.type,
              ...parkedLivery(types, choice.type, id),
              aircraft: standAircraftFor(choice.span),
              scale: choice.length / STAND_AIRCRAFT[standAircraftFor(choice.span)].length,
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
  /**
   * False defers placement until supporting terrain is ready. A host without it only shows what
   * stands there: a playback, whose clip holds the aircraft that were spawned.
   */
  spawn?(stand: EarthAirportStand): boolean | Promise<boolean>;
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
  /**
   * Everything standing within sight, the spawned ones among them, for a host that draws the rest
   * (parked-aircraft.ts). Called about once a second with a list nearest first.
   */
  show?(parked: readonly EarthParkedAircraft[]): void;
}

/** How far off a boardable aircraft is spawned, and one that is only shown, meters. */
const SPAWN_M = 1800;
const SHOW_M = 6000;

const isBoardable = (stand: EarthParkedAircraft): stand is EarthAirportStand =>
  stand.type !== undefined;

/** A taken aircraft remains the same host-owned entity and its original stand stays empty. */
export class EarthAirportPopulation {
  private readonly plans = new Map<string, Promise<EarthAirportStand[]>>();
  private readonly mapped = new Map<string, EarthParkedAircraft[]>();
  /** Stands of the grid found clear once their ground was drawn: shown until they are left. */
  private readonly clear = new Set<string>();
  private readonly resident = new Map<string, EarthAirportStand>();
  private readonly claimed = new Set<string>();
  private readonly loading = new Set<string>();
  private nextUpdate = -Infinity;
  private generation = 0;
  private settled = 0;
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

  /** Whether the last update's list has still to reach `show`. */
  get planning(): boolean {
    return this.settled !== this.generation;
  }

  /**
   * Call with geographic observer position; `force` plans again before the second is up. At most
   * twelve boardable aircraft within 1.8 km.
   */
  update(now: number, observer: EarthPlace, force = false): void {
    if (this.disposed || (now < this.nextUpdate && !force)) return;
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
    const bounds = [
      observer.longitude - across,
      observer.latitude - reach,
      observer.longitude + across,
      observer.latitude + reach,
    ] as const;
    void Promise.all([
      this.airports.layoutsIn(bounds),
      this.airports.facilitiesIn(bounds).catch((): EarthAirportFacilities[] => []),
    ])
      .then(([layouts, facilities]) =>
        Promise.all([
          facilities.flatMap((facility) => this.standing(facility)),
          ...layouts
            .filter(
              (l) =>
                haversineDistance(observer, {
                  longitude: (l.bounds[0] + l.bounds[2]) / 2,
                  latitude: (l.bounds[1] + l.bounds[3]) / 2,
                }) < 8000,
            )
            .map((layout) =>
              this.plan(
                layout,
                facilities.find((f) => f.id === layout.id),
              ),
            ),
        ]),
      )
      .then((plans) => {
        if (this.disposed || generation !== this.generation) return;
        const near = plans
          .flat()
          .filter((s) => !this.claimed.has(s.id))
          .map((stand) => ({ stand, distance: haversineDistance(observer, stand) }))
          .filter(({ distance }) => distance < SHOW_M)
          .sort((a, b) => a.distance - b.distance || a.stand.id.localeCompare(b.stand.id, 'en'));
        const desired: EarthAirportStand[] = [];
        const shown: EarthParkedAircraft[] = [];
        for (const { stand, distance } of near) {
          const boardable = isBoardable(stand) && distance < SPAWN_M;
          if (stand.mapped !== true && !boardable) {
            if (this.clear.has(stand.id)) shown.push(stand);
            continue;
          }
          if (this.host.blocked?.(stand as EarthAirportStand) === true) {
            this.clear.delete(stand.id);
            continue;
          }
          if (boardable && desired.length < 12) desired.push(stand);
          // Ground the map does not call a stand is judged once its buildings are drawn.
          if (stand.mapped !== true && this.host.ready?.(stand as EarthAirportStand) !== false)
            this.clear.add(stand.id);
          if (stand.mapped === true || this.clear.has(stand.id)) shown.push(stand);
        }
        this.host.show?.(shown);
        const { spawn } = this.host;
        if (spawn === undefined) return;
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
          .then(() => spawn.call(this.host, stand))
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
      .catch(this.onError)
      .finally(() => {
        if (generation === this.generation) this.settled = generation;
      });
  }

  /** The aircraft at an airport's mapped stands, planned once for the session. */
  private standing(facility: EarthAirportFacilities): EarthParkedAircraft[] {
    let parked = this.mapped.get(facility.id);
    if (!parked) {
      parked = planAirportStands(facility, this.types);
      this.mapped.set(facility.id, parked);
    }
    return parked;
  }

  /** One plan per layout for the session: a layout read again after eviction plans the same. */
  private plan(
    layout: EarthAirportLayout,
    facilities: EarthAirportFacilities | undefined,
  ): Promise<EarthAirportStand[]> {
    const key = `${layout.id}:${layout.bounds.join(',')}`;
    let plan = this.plans.get(key);
    if (!plan) {
      plan = this.airports
        .inBounds(layout.bounds)
        .then((records) => {
          const airport = records.find((a) => a.id === layout.id);
          return airport ? planAirportApron(airport, layout, this.types, facilities) : [];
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
    this.host.show?.([]);
  }
}

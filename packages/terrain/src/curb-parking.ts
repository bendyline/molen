/**
 * Curbside parking: which streets keep a parking lane along their curbs, and along which.
 *
 * The surface (surface-client.ts) stands parked cars along that curb, and ambient traffic
 * (molen-ambient's graph) narrows its lanes to the rest of the carriageway, so a simulated car
 * never drives through a parked one. Both read this module, which is why its answers depend only
 * on what both see: the mapped feature and the world direction of its line. Both ask
 * `curbParkingLineSide` of the whole joined line, and only where it parks does traffic vote each
 * edge's side by length (`curbParkingEdgeSide`), so wherever cars are parked the lanes have moved,
 * and they stay centred along a curb with none.
 *
 * Which streets: residential streets and the streets like them (`unclassified`, `tertiary`) that
 * are paved and on the ground (no bridge, tunnel or ramp), and wide enough that their lanes still
 * fit beside the parked cars (`CURB_PARKING_LANE`): `CURB_TRAFFIC_LANE` each. A street with
 * nothing measured is 6 m wide and parks only when it is one-way; one its frontages widen
 * (street-fit.ts) has the room.
 *
 * Both curbs, or one: from 9.2 m two-way, or 7 m one-way, cars stand along both, and the lanes
 * stay centered between them. That is most streets of a North American city, and it moves no
 * painted line, so a street with a center line (`lanes: 2`) parks this way too. Between that and
 * 7.1 m (4.9 m one-way) there is room for one row, on a residential street mapped without a
 * lane count: it has no center line, so no painted lanes to move.
 *
 * Which side, for one row: one side per line, fixed in the world rather than by the way a line was drawn
 * (a two-way street's line may run either way, and tiles join fragments as they please). The
 * curb whose outward normal points along `CURB_PARKING_AXIS` parks; a street's name, when it has
 * one, may swap that for the other curb, so neighboring streets differ. A line that bends far
 * enough to change sides, or that runs within about 15 degrees of the axis (where the side is
 * ambiguous), parks on neither curb, and its lanes stay centered.
 *
 * A tile's curbs hold hundreds of cars, so they are instanced with the lot cars but offered to
 * the vehicle system only near the player (`curbCarsNear`, a tile's `userData.vehiclesNear`).
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: surface-client.ts (the parked cars), molen-ambient's graph/network.ts (lanes),
 * docs-src/guide/surface-rendering.md ("Curbside parking").
 */

import type { VehiclePlacement } from '@bendyline/molen-schema';
import type { TerrainSemanticPoint, TerrainTransportationFeature } from './semantic-types';
import { isTransportLink, transportKind } from './transport-features';

/** Meters of carriageway a curbside parking lane takes, curb to its painted edge. */
export const CURB_PARKING_LANE = 2.1;
/** The world direction (+X east, +Z south) the parking curb's outward normal leans toward. */
export const CURB_PARKING_AXIS: readonly [number, number] = [0.9396926, 0.3420201];
/**
 * Least width of a traffic lane beside a parking lane: a full-size pickup or van (about 2.3 m)
 * with room either side. Traffic picks its cars by region, not by street, so every lane carries
 * them. At 1.95 m (two lanes in what a 6 m street leaves) a pickup's side stood on the far curb.
 */
export const CURB_TRAFFIC_LANE = 2.5;
/** Classes a frontage lines with parked cars. Arterials keep their curbs clear for traffic. */
const PARKING_CLASSES: ReadonlySet<string> = new Set(['residential', 'unclassified', 'tertiary']);
/** Least carriageway left beside the parked cars: two-way (a lane each way), and one-way. */
const TWO_WAY_LEFT = 2 * CURB_TRAFFIC_LANE;
const ONE_WAY_LEFT = 2.75;
/** Below this |normal . axis| a segment's side is ambiguous (about 15 degrees off the axis). */
const AMBIGUOUS = 0.25;
/** Curbside cars within this many meters of the player become entities, the nearest first. */
const LIVE_RADIUS = 60;
const LIVE_RISE = 12;
const MAX_LIVE = 48;

/**
 * How many of a street's curbs cars park along, given its carriageway: 2 for both, 1 for the one
 * `curbParkingLineSide` names, 0 for none. Each parking curb takes `CURB_PARKING_LANE`.
 */
export function curbParkingCurbs(feature: TerrainTransportationFeature, width: number): 0 | 1 | 2 {
  const category = feature.subclass ?? feature.class;
  if (!PARKING_CLASSES.has(category)) return 0;
  if (transportKind(feature) !== 'street') return 0;
  if (feature.bridge === true || feature.tunnel === true || isTransportLink(feature)) return 0;
  if (/dirt|ground|gravel|sand|unpaved|earth|grass/.test(feature.surface ?? '')) return 0;
  const oneway = feature.oneway === true;
  // Lanes painted off the center would run under a row of cars on one side, and one lane more
  // than these would not fit between two rows.
  if (feature.lanes !== undefined && feature.lanes > 2) return 0;
  const lanes = oneway ? Math.max(1, feature.lanes ?? 1) : 1;
  const left = oneway ? ONE_WAY_LEFT + (lanes - 1) * CURB_TRAFFIC_LANE : TWO_WAY_LEFT;
  // A street mapped at exactly the width it needs parks (7.1 - 2.1 is a hair under 5).
  if (width - 2 * CURB_PARKING_LANE >= left - 1e-9) return 2;
  // One row moves the lanes off the middle, so only where the painter draws no line down it.
  const unlined = feature.lanes === undefined && category === 'residential';
  return unlined && width - CURB_PARKING_LANE >= left - 1e-9 ? 1 : 0;
}

/**
 * Meters a street reserves for parking along each curb it parks along (`curbParkingCurbs`):
 * `CURB_PARKING_LANE`, or 0 where it parks along none.
 */
export function curbParkingReserve(feature: TerrainTransportationFeature, width: number): number {
  return curbParkingCurbs(feature, width) > 0 ? CURB_PARKING_LANE : 0;
}

/** A street name's swap: +1 keeps the axis curb, -1 parks on the other. */
function nameSwap(name: string | undefined): 1 | -1 {
  if (name === undefined || name === '') return 1;
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  // FNV's low bit is only the parity of the characters: take a mixed high one.
  return (Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 16) & 1 ? -1 : 1;
}

/**
 * The parking side of a segment running along (dx, dz): 1 for the right-hand curb of that
 * direction, -1 for the left, 0 where the side is ambiguous.
 */
export function curbParkingSide(dx: number, dz: number, name?: string): -1 | 0 | 1 {
  const length = Math.sqrt(dx * dx + dz * dz);
  if (!(length > 0)) return 0;
  // The right-hand normal of travel is (-dz, dx) in the +X east / +Z south frame.
  const lean = ((-dz * CURB_PARKING_AXIS[0] + dx * CURB_PARKING_AXIS[1]) / length) * nameSwap(name);
  return lean >= AMBIGUOUS ? 1 : lean <= -AMBIGUOUS ? -1 : 0;
}

/**
 * The parking side of a whole line, relative to its first-to-last direction: the side every
 * segment of 1 m or more agrees on, or 0 when they disagree or any is ambiguous.
 */
export function curbParkingLineSide(
  points: readonly (readonly [number, number] | TerrainSemanticPoint)[],
  name?: string,
): -1 | 0 | 1 {
  let side: -1 | 0 | 1 = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as readonly [number, number],
      b = points[i] as readonly [number, number];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    if (dx * dx + dz * dz < 1) continue;
    const here = curbParkingSide(dx, dz, name);
    if (here === 0 || (side !== 0 && here !== side)) return 0;
    side = here;
  }
  return side;
}

/**
 * The parking side of a traffic edge cut from a line, relative to its point order, by length:
 * the side that at least half of its length agrees on, else 0. Laxer than `curbParkingLineSide`
 * on purpose: wherever the surface parks, the whole line agrees, and an edge cut from it still
 * agrees by length after a junction snaps its ends a little. Ask it only of edges cut from a line
 * `curbParkingLineSide` parks: alone it moved the lanes of a street that changes curbs on its
 * way off a curb with no cars along it, pressing traffic against the other.
 */
export function curbParkingEdgeSide(
  points: readonly (readonly [number, number] | TerrainSemanticPoint)[],
  name?: string,
): -1 | 0 | 1 {
  let vote = 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as readonly [number, number],
      b = points[i] as readonly [number, number];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.sqrt(dx * dx + dz * dz);
    vote += curbParkingSide(dx, dz, name) * length;
    total += length;
  }
  return total > 0 && vote >= total / 2 ? 1 : total > 0 && vote <= -total / 2 ? -1 : 0;
}

/**
 * The curbside cars near a position (world units), nearest first and at most 48: a tile's
 * `userData.vehiclesNear`. Only these become vehicle entities; the rest stay instanced.
 */
export function curbCarsNear(
  placements: readonly VehiclePlacement[],
  [x, y, z]: readonly [number, number, number],
): VehiclePlacement[] {
  const found: { placement: VehiclePlacement; distance: number }[] = [];
  for (const placement of placements) {
    const [px, py, pz] = placement.position;
    if (Math.abs(py - y) > LIVE_RISE) continue;
    const distance = Math.sqrt((px - x) ** 2 + (pz - z) ** 2);
    if (distance <= LIVE_RADIUS) found.push({ placement, distance });
  }
  return found
    .sort((a, b) => a.distance - b.distance || (a.placement.id < b.placement.id ? -1 : 1))
    .slice(0, MAX_LIVE)
    .map(({ placement }) => placement);
}

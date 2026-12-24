/**
 * Room in front of a building's walls: how far what a style builds out from a wall may reach
 * before it stands over a road.
 *
 * A style adds things outside its footprint: a veranda on posts along every wall, awnings over
 * the windows, a porch and steps at the door, balconies, the eaves. A host fits its streets to the
 * footprints (molen-terrain's street-fit.ts leaves 0.6 m between a wall and the asphalt), so in a
 * tight street those additions stood in the carriageway. In Monrovia the tropical masonry houses'
 * verandas, 1.1-1.3 m deep, put their posts half a meter inside a fitted residential street, and a
 * car stopped at them: vehicles collide with what is drawn.
 *
 * The host says where the roads are (`BuildingRequest.keepClear`: stretches of centreline with half
 * their width, the few near the building). Each wall of the built outline measures the room in
 * front of it: the least distance, out along the wall's normal, from the wall to the near edge of a
 * stretch whose carriageway reaches the wall's span (widened by its half width) and stands in
 * front of the wall rather than behind the building, less `KEEP_CLEAR_MARGIN`. A carriageway that
 * already reaches the wall leaves no room. The facade (facade-details.ts, facade.ts) cuts each
 * wall's additions to that room and leaves off what would be too shallow to read; the roof keeps
 * its eaves within the least room of any wall, since a roof has one overhang all round.
 *
 * Measured on the built outline, not the request's: a rectilinear footprint is snapped (its walls
 * move up to half a meter and turn up to 10 degrees), merged and cleaned before it is built, so the
 * request's edge indices do not survive it, while the stretches are plain geometry.
 *
 * Cost: walls times stretches, a handful of each, once per build of a building with `keepClear`.
 *
 * Related: types.ts (`KeepClearStretch`), building.ts (eaves), facade.ts and facade-details.ts
 * (verandas, awnings, porches, steps, balconies), stoops.ts, interior-parking-site.ts (the ramp up
 * to a garage's door), and the map binding's keep-clear.ts,
 * which finds the stretches near each footprint.
 */
import type { KeepClearStretch, Vec2 } from './types';

/** Meters kept between anything built out from a wall and the edge of a road it faces. */
export const KEEP_CLEAR_MARGIN = 0.25;

/**
 * Room in front of each wall of `ring`, meters, by edge index (edge `i` runs from point `i` to
 * point `i + 1`), for the walls a stretch of `keepClear` passes in front of; walls not in the map
 * have room to spare. Out is the facade's outward normal (facade.ts `edgeOf`): to the right of
 * the edge's direction, for a ring wound as the builder winds its outer ring.
 */
export function wallRooms(
  ring: readonly Vec2[],
  keepClear: readonly KeepClearStretch[] | undefined,
): ReadonlyMap<number, number> | undefined {
  if (keepClear === undefined || keepClear.length === 0 || ring.length < 3) return undefined;
  let rooms: Map<number, number> | undefined;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Vec2;
    const b = ring[(index + 1) % ring.length] as Vec2;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (!(length > 1e-6)) continue;
    const ux = dx / length,
      uz = dz / length;
    let room = Number.POSITIVE_INFINITY;
    for (const stretch of keepClear) {
      const before = roomBefore(a, ux, uz, length, stretch);
      if (before < room) room = before;
    }
    if (room < Number.POSITIVE_INFINITY) {
      rooms ??= new Map();
      rooms.set(index, Math.max(0, room - KEEP_CLEAR_MARGIN));
    }
  }
  return rooms;
}

/**
 * The least room in `rooms` (`Infinity` for none): how far eaves may reach, all round, so that
 * none stands over a road.
 */
export function leastRoom(rooms: ReadonlyMap<number, number> | undefined): number {
  let least = Number.POSITIVE_INFINITY;
  for (const room of rooms?.values() ?? []) if (room < least) least = room;
  return least;
}

/**
 * Distance out from the wall at `a` (unit direction `ux, uz`, `length` long) to the near edge of
 * `stretch`'s carriageway where it passes in front of the wall; `Infinity` where it does not.
 */
export function roomBefore(
  a: Vec2,
  ux: number,
  uz: number,
  length: number,
  stretch: KeepClearStretch,
): number {
  const half = stretch.halfWidth;
  // The stretch in the wall's frame: `s` along the wall from `a`, `t` out from it.
  const px = stretch.a[0] - a[0],
    pz = stretch.a[1] - a[1];
  const qx = stretch.b[0] - a[0],
    qz = stretch.b[1] - a[1];
  const s0 = px * ux + pz * uz,
    s1 = qx * ux + qz * uz;
  const t0 = px * uz - pz * ux,
    t1 = qx * uz - qz * ux;
  // Keep the part of the centreline whose carriageway reaches the wall's span and its front.
  let lo = 0,
    hi = 1;
  const keep = (f0: number, f1: number, min: number): void => {
    const d = f1 - f0;
    if (d > -1e-12 && d < 1e-12) {
      if (f0 < min) hi = -1;
      return;
    }
    const u = (min - f0) / d;
    if (d > 0) {
      if (u > lo) lo = u;
    } else if (u < hi) hi = u;
  };
  keep(s0, s1, -half);
  keep(-s0, -s1, -(length + half));
  keep(t0, t1, -half);
  if (!(lo <= hi)) return Number.POSITIVE_INFINITY;
  const near = Math.min(t0 + (t1 - t0) * lo, t0 + (t1 - t0) * hi);
  return Math.max(0, near - half);
}

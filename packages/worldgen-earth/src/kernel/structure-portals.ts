/**
 * Portals on a placed structure: a door or lift a walker uses to move between authored stops,
 * such as the base of a tower and its observation deck. Positions are native model metres, so
 * they follow the placement's anchor, heading, scale and resolved elevation.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';

/** The floor round an elevated stop: exactly one of `circle` or `outline`. */
export interface StructurePortalArea {
  /** A disc in native model X/Z metres; `center` defaults to the model origin. */
  circle?: { center?: [number, number]; radius: number };
  /** A simple polygon in native model X/Z metres. */
  outline?: [number, number][];
  /** Height in metres of the invisible wall round the edge; omitted, the edge is open. */
  rail?: number;
}

export interface StructurePortalStop {
  /** Unique within its portal, e.g. `base` or `deck`. */
  id: string;
  /** What a prompt calls this stop, e.g. "Observation deck". */
  title: string;
  /** Where the walker stands: native model X, floor Y and Z metres. */
  position: [number, number, number];
  /** The direction the walker looks on arrival, as a native model X/Z vector. */
  facing?: [number, number];
  /** How near in metres the walker must stand to use the portal here (default 2). */
  reach?: number;
  /** `ground`: the stop stands on the drawn ground at its X/Z, and its Y is ignored. */
  snap?: 'ground';
  /** Required above 3 m: a floor that holds the walker while the model is not drawn in detail. */
  area?: StructurePortalArea;
}

/**
 * A lift's cab, ridden between stops instead of a fade: the view shows it climbing from outside,
 * then from inside, looking out. Native model metres, like the stops.
 */
export interface StructurePortalCar {
  /** Where the cab's floor stands (its centre) at each stop, in stop order. */
  path: [number, number, number][];
  /** The way the cab looks out (its front, +Z), a native model X/Z direction; default [0, 1]. */
  facing?: [number, number];
  /** The cab's width, height and depth in metres (default [2.6, 3.2, 2.2]). */
  size?: [number, number, number];
  /** The rider's eyes in the cab, its own metres (+Z its front; default [0, 1.6, 0.4]). */
  eye?: [number, number, number];
  /** Seconds from one stop to the next (default 16, 2 to 60). */
  seconds?: number;
  /** The outside shot's camera, native model metres; default out in front of the cab's line. */
  vantage?: [number, number, number];
  /** The cab's finish: `gold` (brass and glass, the default) or `glass` (clear, a thin frame). */
  finish?: 'gold' | 'glass';
}

export interface StructurePortal {
  /** Unique within its placement, e.g. `elevator`. */
  id: string;
  kind: 'elevator' | 'stairs' | 'door';
  /** What a prompt calls the portal, e.g. "Elevator". */
  title?: string;
  /** Two to sixteen stops, lowest first. With two the key toggles; with more it goes up and wraps. */
  stops: StructurePortalStop[];
  /** An elevator's cab, ridden between stops in view (see `StructurePortalCar`). */
  car?: StructurePortalCar;
}

export const STRUCTURE_PORTAL_LIMITS = {
  portals: 8,
  stops: 16,
  reach: 6,
  rail: 4,
  /** A stop higher than this above the model origin needs an `area`. */
  elevated: 3,
  /** A cab's longest ride between stops, seconds. */
  carSeconds: 60,
  /** A cab's largest side, metres. */
  carSize: 8,
} as const;

/** A cab's defaults (`StructurePortalCar`). */
export const STRUCTURE_PORTAL_CAR = {
  facing: [0, 1] as [number, number],
  size: [2.6, 3.2, 2.2] as [number, number, number],
  eye: [0, 1.6, 0.4] as [number, number, number],
  seconds: 16,
} as const;

/** The default distance at which a stop can be used. */
export const STRUCTURE_PORTAL_REACH = 2;

const ID = /^[a-z0-9][a-z0-9-]*$/;
const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const pair = (value: unknown): value is [number, number] =>
  Array.isArray(value) && value.length === 2 && value.every(finite);

/** Whether a native model X/Z point lies on a stop's area. */
export function portalAreaContains(area: StructurePortalArea, x: number, z: number): boolean {
  if (area.circle) {
    const [cx, cz] = area.circle.center ?? [0, 0];
    return dmath.hypot(x - cx, z - cz) <= area.circle.radius;
  }
  const outline = area.outline ?? [];
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i] as [number, number];
    const [xj, zj] = outline[j] as [number, number];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** The area's edge as a counter-clockwise ring (seen from above, +Z south), native model metres. */
export function portalAreaRing(area: StructurePortalArea, segments = 48): [number, number][] {
  if (area.circle) {
    const [cx, cz] = area.circle.center ?? [0, 0];
    const r = area.circle.radius;
    return Array.from({ length: segments }, (_, i) => {
      const a = (-i / segments) * Math.PI * 2;
      return [cx + r * dmath.cos(a), cz + r * dmath.sin(a)];
    });
  }
  const ring = [...(area.outline ?? [])];
  // Shoelace in X/Z: with +Z south, a ring counter-clockwise from above has negative area.
  let twice = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i] as [number, number];
    const [x1, z1] = ring[(i + 1) % ring.length] as [number, number];
    twice += x0 * z1 - x1 * z0;
  }
  return twice > 0 ? ring.reverse() : ring;
}

const simpleRing = (outline: readonly [number, number][]): boolean => {
  const n = outline.length;
  const cross = (
    [ax, az]: readonly [number, number],
    [bx, bz]: readonly [number, number],
    [cx, cz]: readonly [number, number],
  ): number => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const a = outline[i] as [number, number];
      const b = outline[(i + 1) % n] as [number, number];
      const c = outline[j] as [number, number];
      const d = outline[(j + 1) % n] as [number, number];
      if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return false;
    }
  let twice = 0;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = outline[i] as [number, number];
    const [x1, z1] = outline[(i + 1) % n] as [number, number];
    twice += x0 * z1 - x1 * z0;
  }
  return Math.abs(twice) > 1e-6;
};

/** One reason a placement's `portals` would be refused; `path` is relative to `portals`. */
export interface StructurePortalProblem {
  path: (string | number)[];
  message: string;
}

/** Every reason a placement's `portals` would be refused, or an empty list. */
export function structurePortalProblems(portals: unknown): StructurePortalProblem[] {
  const problems: StructurePortalProblem[] = [];
  const add = (path: (string | number)[], message: string): void => {
    problems.push({ path, message });
  };
  if (!Array.isArray(portals)) return [{ path: [], message: 'portals must be a list' }];
  if (portals.length < 1 || portals.length > STRUCTURE_PORTAL_LIMITS.portals)
    add([], `1 to ${STRUCTURE_PORTAL_LIMITS.portals} portals`);
  const portalIds = new Set<string>();
  portals.forEach((portal: StructurePortal, p) => {
    if (typeof portal?.id !== 'string' || !ID.test(portal.id)) add([p, 'id'], 'invalid portal id');
    else if (portalIds.has(portal.id)) add([p, 'id'], `duplicate portal ${portal.id}`);
    else portalIds.add(portal.id);
    if (!['elevator', 'stairs', 'door'].includes(portal?.kind))
      add([p, 'kind'], 'kind must be elevator, stairs or door');
    const stops = portal?.stops;
    if (!Array.isArray(stops) || stops.length < 2 || stops.length > STRUCTURE_PORTAL_LIMITS.stops) {
      add([p, 'stops'], `2 to ${STRUCTURE_PORTAL_LIMITS.stops} stops`);
      return;
    }
    const stopIds = new Set<string>();
    stops.forEach((stop: StructurePortalStop, s) => {
      const here = [p, 'stops', s];
      if (typeof stop?.id !== 'string' || !ID.test(stop.id))
        add([...here, 'id'], 'invalid stop id');
      else if (stopIds.has(stop.id)) add([...here, 'id'], `duplicate stop ${stop.id}`);
      else stopIds.add(stop.id);
      if (typeof stop?.title !== 'string' || !stop.title.trim())
        add([...here, 'title'], 'a stop needs a title');
      const position = stop?.position;
      if (!Array.isArray(position) || position.length !== 3 || !position.every(finite)) {
        add([...here, 'position'], 'position must be [x, y, z] metres');
        return;
      }
      if (stop.facing !== undefined && (!pair(stop.facing) || Math.hypot(...stop.facing) < 1e-6))
        add([...here, 'facing'], 'facing must be a nonzero [x, z] direction');
      if (
        stop.reach !== undefined &&
        (!finite(stop.reach) || stop.reach <= 0 || stop.reach > STRUCTURE_PORTAL_LIMITS.reach)
      )
        add(
          [...here, 'reach'],
          `reach must be above 0 and at most ${STRUCTURE_PORTAL_LIMITS.reach} m`,
        );
      if (stop.snap !== undefined && stop.snap !== 'ground')
        add([...here, 'snap'], 'snap can only be ground');
      const area = stop.area;
      if (stop.snap === 'ground' && area) {
        add([...here, 'area'], 'a ground stop has no area');
        return;
      }
      if (stop.snap === undefined && !area && position[1] > STRUCTURE_PORTAL_LIMITS.elevated)
        add(here, `a stop above ${STRUCTURE_PORTAL_LIMITS.elevated} m needs an area to stand on`);
      if (!area) return;
      const before = problems.length;
      if (!!area.circle === !!area.outline) {
        add([...here, 'area'], 'give exactly one of circle or outline');
        return;
      }
      if (
        area.circle &&
        (!finite(area.circle.radius) ||
          area.circle.radius <= 0 ||
          (area.circle.center !== undefined && !pair(area.circle.center)))
      )
        add([...here, 'area', 'circle'], 'a circle needs a positive radius and an [x, z] center');
      if (
        area.outline &&
        (!Array.isArray(area.outline) ||
          area.outline.length < 3 ||
          area.outline.length > 512 ||
          !area.outline.every(pair) ||
          !simpleRing(area.outline))
      )
        add([...here, 'area', 'outline'], 'outline must be a simple polygon with positive area');
      if (
        area.rail !== undefined &&
        (!finite(area.rail) || area.rail <= 0 || area.rail > STRUCTURE_PORTAL_LIMITS.rail)
      )
        add(
          [...here, 'area', 'rail'],
          `rail must be above 0 and at most ${STRUCTURE_PORTAL_LIMITS.rail} m`,
        );
      if (problems.length === before && !portalAreaContains(area, position[0], position[2]))
        add(here, 'the stop must stand inside its area');
    });
    const car = portal?.car;
    if (car === undefined) return;
    const here = [p, 'car'];
    if (portal.kind !== 'elevator') add(here, 'only an elevator has a cab');
    const triple = (value: unknown): boolean =>
      Array.isArray(value) && value.length === 3 && value.every(finite);
    if (!Array.isArray(car.path) || car.path.length !== stops.length || !car.path.every(triple))
      add([...here, 'path'], 'path needs one [x, y, z] per stop, in stop order');
    if (car.facing !== undefined && (!pair(car.facing) || Math.hypot(...car.facing) < 1e-6))
      add([...here, 'facing'], 'facing must be a nonzero [x, z] direction');
    if (
      car.size !== undefined &&
      (!triple(car.size) ||
        !car.size.every((side) => side > 0 && side <= STRUCTURE_PORTAL_LIMITS.carSize))
    )
      add(
        [...here, 'size'],
        `size sides must be above 0 and at most ${STRUCTURE_PORTAL_LIMITS.carSize} m`,
      );
    if (car.eye !== undefined && !triple(car.eye)) add([...here, 'eye'], 'eye must be [x, y, z]');
    if (car.vantage !== undefined && !triple(car.vantage))
      add([...here, 'vantage'], 'vantage must be [x, y, z] metres');
    if (
      car.seconds !== undefined &&
      (!finite(car.seconds) || car.seconds < 2 || car.seconds > STRUCTURE_PORTAL_LIMITS.carSeconds)
    )
      add([...here, 'seconds'], `seconds must be 2 to ${STRUCTURE_PORTAL_LIMITS.carSeconds}`);
    if (car.finish !== undefined && car.finish !== 'gold' && car.finish !== 'glass')
      add([...here, 'finish'], 'finish must be gold or glass');
  });
  return problems;
}

/** The same problems as `portals.0.stops.1.area: message` lines. */
export function structurePortalIssues(portals: unknown): string[] {
  return structurePortalProblems(portals).map(({ path, message }) =>
    [['portals', ...path].join('.'), message].join(': '),
  );
}

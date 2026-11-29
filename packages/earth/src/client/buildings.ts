/**
 * Buildings as the Earth view's host sees them: what stands at a place (`view.buildingAt`), every
 * building matching a query around one (`view.buildings`), which building the walker is in or
 * beside (`view.walker.building()`) and the `buildingchange` event that follows it.
 *
 * The answers come from worldgen's renderers (`WorldgenSemanticRenderers.buildingsNear` over each
 * resident tile's footprint index, and `interiorAt` for the rooms a walker stands in) in the view's
 * metric world frame; this module turns them into latitude/longitude, square meters and compass
 * headings, and picks the door a host would point a walker at. Pure apart from what it is handed,
 * so the view wires it and tests drive it with a fake worldgen.
 *
 * Related: earth-view.ts (wiring), overrides.ts (`EarthBuildingHit`), worldgen-earth's
 * renderers.ts and building-index.ts, worldgen's interior-streamer.ts (`site`, `occupant`).
 */

import type {
  WorldgenBuildingHit,
  WorldgenSemanticRenderers,
} from '@bendyline/molen-worldgen-earth/client';
import type { EarthBuildingDoor, EarthBuildingHit } from './overrides';

/** What `EarthView.buildings` looks for around a place. */
export interface EarthBuildingQuery {
  latitude: number;
  longitude: number;
  /** Meters around the place (default 30, at most 2000). */
  radius?: number;
  /**
   * Keep buildings whose class, use or a tag value is one of these (`terminal`, `station`,
   * `aeroway=terminal`), case-insensitive; a landmark matches by its title.
   */
  match?: readonly string[];
  /** Keep buildings of at least this plan area, square meters. */
  minArea?: number;
  /** `true` keeps buildings a walker can enter (with `interior`); `false` the others. */
  enterable?: boolean;
  /** Nearest first (default) or largest first. */
  sort?: 'distance' | 'area';
  /** At most this many (default 16). */
  limit?: number;
}

/** The building the walker is in or beside: see `EarthWalker.building`. */
export interface EarthWalkerBuilding extends EarthBuildingHit {
  /**
   * `inside`: in its rooms (its interior is built and the walker stands within its walls).
   * `footprint`: within its mapped plan but not in rooms (a building without an interior, or one
   * not built yet). `beside`: outside it, within the reach asked for.
   */
  where: 'inside' | 'footprint' | 'beside';
}

/** `EarthViewEvents.buildingchange`: the walker's building changed, or where they are in it. */
export interface EarthBuildingChange {
  /** The building now, or undefined when the walker left every building's reach. */
  building: EarthWalkerBuilding | undefined;
  /** The building before, when there was one. */
  previous?: { id: string; where: EarthWalkerBuilding['where'] };
}

/** Default reach of `walker.building()`, meters from the walker's feet to a footprint. */
export const WALKER_BUILDING_REACH = 6;
/** Default and largest radius of `view.buildings`, meters. */
export const BUILDINGS_RADIUS = 30;
export const BUILDINGS_MAX_RADIUS = 2_000;
/** Default count `view.buildings` returns. */
export const BUILDINGS_LIMIT = 16;
/** How often `buildingchange` looks at the walker's building, ms (about 4 Hz). */
export const BUILDING_WATCH_MS = 250;

/** What the conversion needs from the view: its frame's world X/Z to latitude/longitude. */
export type EarthToGeo = (x: number, z: number) => { latitude: number; longitude: number };

/** Compass heading (radians, 0 north, clockwise) of a world-frame direction `[x, z]`. */
function compassOf(x: number, z: number): number {
  const heading = Math.atan2(x, -z);
  return heading < 0 ? heading + 2 * Math.PI : heading;
}

/**
 * A worldgen hit in the host's terms: rings and bounds in latitude/longitude, the area in square
 * meters, and the door nearest `from` (world X/Z; the first door without it).
 */
export function earthBuildingHit(
  hit: WorldgenBuildingHit,
  toGeo: EarthToGeo,
  /** Meters per world unit of the view's frame (1 in the Earth view's metric frame). */
  metersPerUnit = 1,
  from?: readonly [number, number],
): EarthBuildingHit {
  const geo = ([px, pz]: readonly [number, number]): [number, number] => {
    const place = toGeo(px, pz);
    return [place.longitude, place.latitude];
  };
  const [west, north] = geo([hit.bounds[0], hit.bounds[1]]);
  const [east, south] = geo([hit.bounds[2], hit.bounds[3]]);
  const { interior, area, ...rest } = hit;
  let door: EarthBuildingDoor | undefined;
  if (interior !== undefined && interior.doors.length > 0) {
    const nearest =
      from === undefined
        ? interior.doors[0]
        : [...interior.doors].sort(
            (a, b) =>
              Math.hypot(a.position[0] - from[0], a.position[2] - from[1]) -
              Math.hypot(b.position[0] - from[0], b.position[2] - from[1]),
          )[0];
    if (nearest !== undefined) {
      const place = toGeo(nearest.position[0], nearest.position[2]);
      door = {
        id: nearest.id,
        latitude: place.latitude,
        longitude: place.longitude,
        heading: compassOf(nearest.inward[0], nearest.inward[1]),
        open: nearest.open,
        locked: nearest.locked,
      };
    }
  }
  return {
    ...rest,
    outlines: hit.outlines.map((ring) => ring.map(geo)),
    bounds: [west, south, east, north],
    ...(area !== undefined ? { area: area * metersPerUnit * metersPerUnit } : {}),
    ...(interior !== undefined
      ? {
          interior: {
            profile: interior.profile,
            loaded: interior.loaded,
            ...(door !== undefined ? { door } : {}),
          },
        }
      : {}),
  };
}

/** `view.buildings`: the query in world units, its answer in the host's. */
export function queryEarthBuildings(
  renderers: Pick<WorldgenSemanticRenderers, 'buildingsNear'> | undefined,
  query: EarthBuildingQuery,
  toWorld: (latitude: number, longitude: number) => [number, number],
  toGeo: EarthToGeo,
  metersPerUnit = 1,
): EarthBuildingHit[] {
  if (renderers === undefined) return [];
  const radius = Math.max(0, Math.min(BUILDINGS_MAX_RADIUS, query.radius ?? BUILDINGS_RADIUS));
  const [x, z] = toWorld(query.latitude, query.longitude);
  const hits = renderers.buildingsNear(x, z, radius / metersPerUnit, {
    ...(query.match !== undefined ? { match: query.match } : {}),
    ...(query.minArea !== undefined
      ? { minArea: query.minArea / (metersPerUnit * metersPerUnit) }
      : {}),
    ...(query.enterable !== undefined ? { enterable: query.enterable } : {}),
    ...(query.sort !== undefined ? { sort: query.sort } : {}),
    limit: Math.max(0, Math.floor(query.limit ?? BUILDINGS_LIMIT)),
  });
  return hits.map((hit) => earthBuildingHit(hit, toGeo, metersPerUnit, [x, z]));
}

/**
 * The building a walker at `feet` (world X, Y, Z) is in or beside, within `reach` meters: the one
 * whose rooms hold them, else the nearest footprint.
 */
export function walkerBuildingAt(
  renderers: Pick<WorldgenSemanticRenderers, 'buildingsNear' | 'interiorAt'> | undefined,
  feet: readonly [number, number, number],
  reach: number,
  toGeo: EarthToGeo,
  metersPerUnit = 1,
): EarthWalkerBuilding | undefined {
  if (renderers === undefined) return undefined;
  const [x, y, z] = feet;
  const radius = Math.max(0, reach) / metersPerUnit;
  const hits = renderers.buildingsNear(x, z, radius);
  if (hits.length === 0) return undefined;
  // Half a meter up: a floor's height counts as standing on it.
  const room = renderers.interiorAt([x, y + 0.5, z]);
  // The building whose rooms they are; for a parted building (rooms in a part or what remains
  // round it), the footprint holding the walker.
  const inside =
    room !== undefined
      ? (hits.find((hit) => hit.interior?.identity === room) ??
        hits.find((hit) => hit.distance <= 0 && hit.kind === 'building'))
      : undefined;
  const hit = inside ?? (hits[0] as WorldgenBuildingHit);
  return {
    ...earthBuildingHit(hit, toGeo, metersPerUnit, [x, z]),
    distance: hit.distance * metersPerUnit,
    where: inside !== undefined ? 'inside' : hit.distance <= 0 ? 'footprint' : 'beside',
  };
}

/**
 * The `buildingchange` event: about four times a second while it is asked to (a host listens and
 * the viewer is on foot), the walker's building is looked up and a change of building, or of where
 * the walker is in it, is announced once. Leaving walk mode announces leaving the building.
 */
export class EarthBuildingWatch {
  private last = Number.NEGATIVE_INFINITY;
  private current: { id: string; where: EarthWalkerBuilding['where'] } | undefined;

  constructor(private readonly emit: (change: EarthBuildingChange) => void) {}

  /**
   * One frame: `look` finds the walker's building, or is undefined while there is no walker on
   * foot (then a building left is announced at once). `now` is the frame clock, ms.
   */
  update(now: number, look: (() => EarthWalkerBuilding | undefined) | undefined): void {
    if (look === undefined) {
      if (this.current !== undefined) this.change(undefined);
      return;
    }
    if (now - this.last < BUILDING_WATCH_MS) return;
    this.last = now;
    const building = look();
    if (building?.id === this.current?.id && building?.where === this.current?.where) return;
    this.change(building);
  }

  /** Forget the building, without an event (a new metric frame starts afresh). */
  reset(): void {
    this.current = undefined;
    this.last = Number.NEGATIVE_INFINITY;
  }

  private change(building: EarthWalkerBuilding | undefined): void {
    const previous = this.current;
    this.current = building !== undefined ? { id: building.id, where: building.where } : undefined;
    this.emit({ building, ...(previous !== undefined ? { previous } : {}) });
  }
}

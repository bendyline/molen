/**
 * An airport's facilities laid into the semantic tiles: which of the map's buildings are its
 * terminals, piers, hangars and garages and how tall they are, the ground its aircraft stand on,
 * its stands and jet bridges, control tower, floodlight masts and windsocks.
 *
 * A basemap knows almost none of this. Vancouver International's terminal is one unnamed building
 * and 115 unnamed parts without a height, its jet bridges are narrow footprints like any other,
 * and its aprons stop short of the walls the aircraft stand at. Drawn as the map says, a terminal
 * is a block of flats and a jet bridge a long low house. The earth pack's `airports/facilities`
 * records (packages/earth/scripts/build-airport-facilities.mjs, from OpenStreetMap) say what each
 * is, and `applyAirportFacilities` writes that onto the tile's own features: buildings get a tag
 * (`AIRPORT_BUILDING_TAG`), a class and a height; stands and bridges travel as aeroway lines;
 * towers, masts, windsocks and roof halls as points. worldgen-earth's airport-buildings.ts and
 * airside-kit.ts draw them, and airport-population.ts parks aircraft on the same stands.
 *
 * Related files: airports.ts (the caller, and the reader of the records), worldgen-earth's
 * airport-tags.ts (the tags), docs-src/guide/earth-view.md ("Airport layouts").
 *
 * Gotchas:
 * - A record names a building by the basemap's id where it can and by a point inside it otherwise.
 *   Coarse tiles merge hundreds of footprints into one feature, so a match splits its own polygon
 *   out: tagging the feature would make terminals of a whole district.
 * - Which stands have an aircraft is decided here, from the airport and the stand's index alone
 *   (`standOccupied`), so the ground equipment a worker places and the aircraft the page parks
 *   agree without talking to each other.
 */
import {
  clipPolygonToBox,
  pointInPolygon,
  polygonArea,
  type TerrainBuildingFeature,
  type TerrainPoiFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from '@bendyline/molen-terrain/kernel';
import {
  AIRPORT_BRIDGE_CAB_TAG,
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_BUILDING_TAG,
  AIRPORT_HALL_CLASS,
  AIRPORT_HALL_TAG,
  AIRPORT_MAST_CLASS,
  AIRPORT_STAND_AIRCRAFT_TAG,
  AIRPORT_STAND_BRIDGED_TAG,
  AIRPORT_STAND_SUBCLASS,
  AIRPORT_STAND_TAG,
  AIRPORT_STAND_WORKED_TAG,
  AIRPORT_TOWER_CLASS,
  AIRPORT_WINDSOCK_CLASS,
  type AirportBuildingKind,
  STAND_AIRCRAFT,
  type StandAircraft,
  standAircraftFor,
} from '@bendyline/molen-worldgen-earth/kernel';

export type EarthAirportStandKind = 'gate' | 'remote' | 'cargo' | 'light';

/**
 * `[longitude, latitude, heading in degrees, span it leaves room for in meters, kind, name, room]`:
 * `room` is 1 where the ground on the aircraft's right is clear for loaders and trains of carts.
 */
export type EarthAirportStandRecord = [
  longitude: number,
  latitude: number,
  heading: number,
  span: number,
  kind: EarthAirportStandKind,
  ref?: string,
  room?: 0 | 1,
];

export interface EarthAirportFacilityBuilding {
  /** The basemap's id of the building; absent for one it may not have. */
  id?: string;
  kind: Exclude<AirportBuildingKind, 'shed'> | 'garage';
  /** A point inside it, WGS84. */
  at: TerrainSemanticPoint;
  /** Meters. Interpreted from the footprint unless `mapped`. */
  height: number;
  mapped?: boolean;
  /** A garage's storeys. */
  levels?: number;
  /** Footprint of a control tower's building, m²; absent for one mapped as a point. */
  area?: number;
  /** Halls standing out of the roof: longitude, latitude, length, width, axis bearing, rise. */
  halls?: [number, number, number, number, number, number][];
}

/** What stands at one airport besides its pavement. Coordinates are WGS84. */
export interface EarthAirportFacilities {
  id: string;
  size: 'large' | 'medium' | 'small';
  /** West, south, east, north. */
  bounds: [number, number, number, number];
  buildings?: EarthAirportFacilityBuilding[];
  /** Jet bridges, from the terminal's wall to the face of the cab, and the stand each serves. */
  bridges?: { path: TerrainSemanticPoint[]; stand?: number }[];
  /** Aircraft stands: the point is where the nose stops, the heading the way it points. */
  stands?: EarthAirportStandRecord[];
  masts?: TerrainSemanticPoint[];
  windsocks?: TerrainSemanticPoint[];
  /** Apron the map leaves out, as `[outer, ...holes]`: the ground round the stands. */
  pads?: TerrainSemanticPoint[][][];
}

/** Share of stands with an aircraft on them, by kind. */
const OCCUPANCY: Readonly<Record<EarthAirportStandKind, number>> = {
  gate: 0.72,
  remote: 0.42,
  cargo: 0.6,
  light: 0.55,
};

function unitHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
}

/** Whether a stand has an aircraft on it: the same answer to every caller, on every visit. */
export function standOccupied(
  airport: string,
  index: number,
  kind: EarthAirportStandKind,
): boolean {
  return unitHash(`${airport}:stand:${index}`) < OCCUPANCY[kind];
}

/** The scenes of an aircraft being turned round, by the size of aircraft (content/dioramas). */
export const TURNROUND_SCENES: Readonly<Partial<Record<StandAircraft, string>>> = {
  narrowbody: 'airside-turnaround',
  widebody: 'airside-turnaround-wide',
};
/** Share of the taken stands with room for it where one plays. */
const WORKED = 0.5;

/**
 * The scene that plays at a stand: at some of the stands with an airliner and the room to work
 * round it. The same answer to every caller, as `standOccupied`: the worker leaves the scene's
 * vehicles out of the stand's equipment, and the page plays it.
 */
export function standTurnround(
  airport: string,
  index: number,
  [, , , span, kind, , room]: EarthAirportStandRecord,
): string | undefined {
  if (room !== 1 || kind === 'light' || !standOccupied(airport, index, kind)) return undefined;
  if (unitHash(`${airport}:turnround:${index}`) >= WORKED) return undefined;
  return TURNROUND_SCENES[standAircraftFor(span)];
}

/** Largest tile that gets stands, bridges and the other small things, meters. */
const DETAIL_TILE_M = 2600;
/** Tiles above this keep the map's own footprints: a terminal there is a few pixels. */
const BUILDING_TILE_M = 21_000;
/** A narrower footprint than this is a corridor on legs, not a building. */
const BRIDGE_WIDTH_M = 6.5;
/** Parts with heights covering this much of a terminal say its shape better than inferred halls. */
const PARTS_SHAPE_IT = 0.4;
/** Building classes that say no more than that something stands there. */
const UNNAMED = /^(yes|building|industrial|warehouse|transportation|commercial|roof|service|shed)$/;

function perimeter(ring: readonly TerrainSemanticPoint[]): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j] as TerrainSemanticPoint,
      b = ring[i] as TerrainSemanticPoint;
    sum += Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  return sum;
}

function centerOf(ring: readonly TerrainSemanticPoint[]): TerrainSemanticPoint {
  let u = 0,
    v = 0;
  for (const p of ring) {
    u += p[0] / ring.length;
    v += p[1] / ring.length;
  }
  return [u, v];
}

function lineDistance(p: TerrainSemanticPoint, line: readonly TerrainSemanticPoint[]): number {
  let least = Number.POSITIVE_INFINITY;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1] as TerrainSemanticPoint,
      b = line[i] as TerrainSemanticPoint;
    const du = b[0] - a[0],
      dv = b[1] - a[1],
      square = du * du + dv * dv;
    const t =
      square > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * du + (p[1] - a[1]) * dv) / square)) : 0;
    least = Math.min(least, Math.hypot(p[0] - a[0] - t * du, p[1] - a[1] - t * dv));
  }
  return least;
}

const ringDistance = (p: TerrainSemanticPoint, ring: readonly TerrainSemanticPoint[]): number =>
  ring.length > 1 ? lineDistance(p, [...ring, ring[0] as TerrainSemanticPoint]) : Infinity;

export interface AirportFacilityFrame {
  /** WGS84 to the tile's unit square. */
  local: (point: TerrainSemanticPoint) => TerrainSemanticPoint;
  /** Tile edge in ground meters. */
  size: number;
  /** Whether the view plays the turnround scenes (`standTurnround`), whose vehicles are left out. */
  turnrounds?: boolean;
}

const inTile = ([u, v]: TerrainSemanticPoint, margin = 0): boolean =>
  u >= -margin && v >= -margin && u <= 1 + margin && v <= 1 + margin;

/** Radians about +Y (0 faces south, as every model's +Z front does) of a compass bearing. */
const yawOf = (bearing: number): number => Math.PI - (bearing * Math.PI) / 180;

interface Match {
  building: EarthAirportFacilityBuilding;
  /** What it stands for in this tile. */
  outline: TerrainSemanticPolygon;
}

/**
 * The tile with its airports' facilities written into it, or the tile itself where none reach it.
 * `airfield` is the airfields' own ground in the tile, where a building the map does not name is
 * an airfield shed.
 */
export function applyAirportFacilities(
  tile: TerrainSemanticTile,
  facilities: readonly EarthAirportFacilities[],
  airfield: readonly TerrainSemanticPolygon[],
  { local, size, turnrounds }: AirportFacilityFrame,
): TerrainSemanticTile {
  if (size > BUILDING_TILE_M || (facilities.length === 0 && airfield.length === 0)) return tile;
  const detailed = size <= DETAIL_TILE_M;
  const extra: TerrainTransportationFeature[] = [];
  const pois: TerrainPoiFeature[] = [];
  const paths: TerrainSemanticPoint[][] = [];
  const pads: TerrainSemanticPolygon[] = [];
  const byId = new Map<string, EarthAirportFacilityBuilding>();
  const byPoint: { building: EarthAirportFacilityBuilding; at: TerrainSemanticPoint }[] = [];
  const m = 1 / size;

  for (const facility of facilities) {
    for (const building of facility.buildings ?? []) {
      if (building.id !== undefined) byId.set(building.id, building);
      const at = local(building.at);
      if (inTile(at, 40 * m)) byPoint.push({ building, at });
    }
    for (const pad of facility.pads ?? []) {
      const [outer, ...holes] = pad.map((ring) => ring.map(local));
      if (outer === undefined) continue;
      const edge = 24 * m;
      pads.push(...clipPolygonToBox({ outer, holes }, [-edge, -edge, 1 + edge, 1 + edge]));
    }
    if (!detailed) continue;
    const bridged = new Set((facility.bridges ?? []).map((b) => b.stand));
    (facility.stands ?? []).forEach((record, index) => {
      const [lon, lat, heading, span, kind, ref] = record;
      const nose = local([lon, lat]);
      if (!inTile(nose, 80 * m)) return;
      const aircraft = standAircraftFor(span);
      const back = (heading * Math.PI) / 180;
      const reach = (STAND_AIRCRAFT[aircraft].length + 14) * m;
      extra.push({
        id: `airport:${facility.id}:stand:${index}`,
        class: 'aeroway',
        subclass: AIRPORT_STAND_SUBCLASS,
        ...(ref ? { ref } : {}),
        tags: {
          [AIRPORT_STAND_TAG]: kind,
          ...(standOccupied(facility.id, index, kind)
            ? { [AIRPORT_STAND_AIRCRAFT_TAG]: aircraft }
            : {}),
          ...(bridged.has(index) ? { [AIRPORT_STAND_BRIDGED_TAG]: '1' } : {}),
          ...(turnrounds && standTurnround(facility.id, index, record) !== undefined
            ? { [AIRPORT_STAND_WORKED_TAG]: '1' }
            : {}),
        },
        lines: [[nose, [nose[0] - Math.sin(back) * reach, nose[1] + Math.cos(back) * reach]]],
      });
    });
    (facility.bridges ?? []).forEach((bridge, index) => {
      const line = bridge.path.map(local);
      if (!line.some((p) => inTile(p, 60 * m))) return;
      paths.push(line);
      const stand = bridge.stand === undefined ? undefined : facility.stands?.[bridge.stand];
      extra.push({
        id: `airport:${facility.id}:bridge:${index}`,
        class: 'aeroway',
        subclass: AIRPORT_BRIDGE_SUBCLASS,
        ...(stand === undefined
          ? {}
          : { tags: { [AIRPORT_BRIDGE_CAB_TAG]: String((stand[2] + 90) % 360) } }),
        lines: [line],
      });
    });
    const point = (
      kind: string,
      name: string,
      at: TerrainSemanticPoint,
      rest: Partial<TerrainPoiFeature> = {},
    ): void => {
      const p = local(at);
      if (inTile(p, 60 * m))
        pois.push({ id: `airport:${facility.id}:${name}`, class: kind, point: p, ...rest });
    };
    (facility.masts ?? []).forEach((at, i) => {
      point(AIRPORT_MAST_CLASS, `mast:${i}`, at);
    });
    (facility.windsocks ?? []).forEach((at, i) => {
      point(AIRPORT_WINDSOCK_CLASS, `windsock:${i}`, at);
    });
    (facility.buildings ?? []).forEach((building, i) => {
      if (building.kind === 'tower')
        point(AIRPORT_TOWER_CLASS, `tower:${i}`, building.at, { height: building.height });
    });
  }

  // Which of the tile's footprints each record is.
  const inAirfield = (p: TerrainSemanticPoint): boolean =>
    airfield.some((ground) => pointInPolygon(p, ground));
  const nearAirport = (p: TerrainSemanticPoint, box: TerrainSemanticPoint[]): boolean =>
    p[0] >= (box[0] as TerrainSemanticPoint)[0] &&
    p[0] <= (box[1] as TerrainSemanticPoint)[0] &&
    p[1] >= (box[0] as TerrainSemanticPoint)[1] &&
    p[1] <= (box[1] as TerrainSemanticPoint)[1];
  const boxes = facilities.map((f) => [
    local([f.bounds[0], f.bounds[3]]),
    local([f.bounds[2], f.bounds[1]]),
  ]);
  const matches: Match[] = [];
  const tagged = new Map<TerrainBuildingFeature, Map<number, EarthAirportFacilityBuilding>>();
  const claimed = new Set<EarthAirportFacilityBuilding>();
  const claim = (
    feature: TerrainBuildingFeature,
    index: number,
    building: EarthAirportFacilityBuilding,
  ): void => {
    const entry = tagged.get(feature) ?? new Map<number, EarthAirportFacilityBuilding>();
    entry.set(index, building);
    tagged.set(feature, entry);
    claimed.add(building);
    matches.push({ building, outline: feature.polygons[index] as TerrainSemanticPolygon });
  };
  for (const feature of tile.buildings) {
    if (feature.class === 'building_part') continue;
    const own = feature.id === undefined ? undefined : byId.get(String(feature.id));
    if (own === undefined) continue;
    for (let index = 0; index < feature.polygons.length; index++) claim(feature, index, own);
  }
  for (const { building, at } of byPoint) {
    if (claimed.has(building)) continue;
    let best: { feature: TerrainBuildingFeature; index: number; area: number } | undefined;
    for (const feature of tile.buildings) {
      if (feature.class === 'building_part' || tagged.has(feature)) continue;
      feature.polygons.forEach((polygon, index) => {
        if (!pointInPolygon(at, polygon)) return;
        const area = polygonArea(polygon);
        if (best === undefined || area < best.area) best = { feature, index, area };
      });
    }
    if (best !== undefined) claim(best.feature, best.index, building);
  }

  // The parts of a terminal: the ones with a height shape it, the rest say nothing a style can use.
  const passenger = matches.filter((match) => /^(terminal|pier)/.test(match.building.kind));
  const partOf = new Map<TerrainBuildingFeature, Match>();
  const measured = new Map<EarthAirportFacilityBuilding, number>();
  for (const feature of tile.buildings) {
    if (feature.class !== 'building_part' || feature.polygons.length === 0) continue;
    const center = centerOf((feature.polygons[0] as TerrainSemanticPolygon).outer);
    const match = passenger.find((candidate) => pointInPolygon(center, candidate.outline));
    if (match === undefined) continue;
    partOf.set(feature, match);
    if (feature.height !== undefined || feature.levels !== undefined)
      measured.set(
        match.building,
        (measured.get(match.building) ?? 0) +
          feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0),
      );
  }
  const outlineArea = new Map<EarthAirportFacilityBuilding, number>();
  for (const { building, outline } of matches)
    outlineArea.set(building, (outlineArea.get(building) ?? 0) + polygonArea(outline));
  const shapedByParts = (building: EarthAirportFacilityBuilding): boolean =>
    (measured.get(building) ?? 0) > PARTS_SHAPE_IT * (outlineArea.get(building) ?? Infinity);

  const kindTags = (
    feature: TerrainBuildingFeature,
    kind: AirportBuildingKind,
  ): Pick<TerrainBuildingFeature, 'tags'> => ({
    tags: { ...feature.tags, [AIRPORT_BUILDING_TAG]: kind },
  });
  const described = (
    feature: TerrainBuildingFeature,
    building: EarthAirportFacilityBuilding,
  ): TerrainBuildingFeature => {
    const height = feature.height ?? building.height;
    switch (building.kind) {
      case 'garage':
        return {
          ...feature,
          subclass: 'parking',
          levels: feature.levels ?? building.levels ?? 3,
        };
      case 'tower': {
        // The tower itself is a model of its own; what the map outlines round it is its base.
        const { levels: _, ...rest } = feature;
        return { ...rest, ...kindTags(feature, 'tower'), height: Math.min(9, height) };
      }
      case 'hangar':
        return { ...feature, ...kindTags(feature, 'hangar'), subclass: 'hangar', height };
      case 'cargo':
        return { ...feature, ...kindTags(feature, 'cargo'), height };
      default: {
        // The map's own height is of the highest hall; the record's allows for those it lists.
        const { levels: _, ...rest } = feature;
        return {
          ...rest,
          ...kindTags(feature, building.kind),
          subclass: 'terminal',
          height: shapedByParts(building) ? height : building.height,
        };
      }
    }
  };

  const buildings: TerrainBuildingFeature[] = [];
  const nearPath = (p: TerrainSemanticPoint, meters: number): boolean =>
    paths.some((line) => lineDistance(p, line) * size < meters);
  const terminalOutlines = passenger.map((match) => match.outline);
  for (const feature of tile.buildings) {
    const part = partOf.get(feature);
    if (part !== undefined) {
      if (feature.height === undefined && feature.levels === undefined) continue;
      buildings.push({ ...feature, ...kindTags(feature, 'terminal') });
      continue;
    }
    const own = tagged.get(feature);
    if (own !== undefined && own.size === feature.polygons.length) {
      const [building] = own.values();
      // A tower whose building is all shaft is drawn whole by its model.
      if (
        building?.kind === 'tower' &&
        polygonArea(feature.polygons[0] as never) * size * size < 260
      )
        continue;
      buildings.push(described(feature, building as EarthAirportFacilityBuilding));
      continue;
    }
    // One footprint of a merged feature: it leaves the feature it was merged into.
    const rest: number[] = [];
    feature.polygons.forEach((polygon, index) => {
      const building = own?.get(index);
      if (building !== undefined)
        buildings.push(
          described(
            { ...feature, id: `${feature.id ?? 'merged'}#${index}`, polygons: [polygon] },
            building,
          ),
        );
      else rest.push(index);
    });
    if (feature.class === 'building_part' || rest.length === 0) {
      if (rest.length > 0) buildings.push(feature);
      continue;
    }
    const unnamed =
      (feature.class === undefined || UNNAMED.test(feature.class)) &&
      (feature.subclass === undefined || UNNAMED.test(feature.subclass));
    const sheds: number[] = [];
    const kept: number[] = [];
    for (const index of rest) {
      const polygon = feature.polygons[index] as TerrainSemanticPolygon;
      if (!unnamed) {
        kept.push(index);
        continue;
      }
      const center = centerOf(polygon.outer);
      const area = polygonArea(polygon) * size * size;
      const width = (2 * area) / Math.max(1, perimeter(polygon.outer) * size);
      if (detailed && boxes.some((box) => nearAirport(center, box))) {
        // A jet bridge's own footprint: the model stands there.
        if (area < 700 && width < BRIDGE_WIDTH_M && nearPath(center, 14)) continue;
        if (area < 450 && nearPath(center, 6)) continue;
        // A corridor off the terminal's wall is one of its jet bridges too, or a link to it.
        if (
          area < 400 &&
          width < BRIDGE_WIDTH_M &&
          nearPath(center, 60) &&
          terminalOutlines.some((outline) => ringDistance(center, outline.outer) * size < 30)
        )
          continue;
      }
      if (inAirfield(center)) sheds.push(index);
      else kept.push(index);
    }
    const pick = (indices: number[]): TerrainBuildingFeature =>
      indices.length === feature.polygons.length
        ? feature
        : {
            ...feature,
            polygons: indices.map((i) => feature.polygons[i] as TerrainSemanticPolygon),
            sourcePolygonIndices: indices.map((i) => feature.sourcePolygonIndices?.[i] ?? i),
          };
    if (kept.length > 0) buildings.push(pick(kept));
    if (sheds.length > 0) {
      const shed = pick(sheds);
      buildings.push({ ...shed, ...kindTags(shed, 'shed') });
    }
  }

  // The halls of a terminal whose shape the map does not give.
  if (detailed)
    for (const facility of facilities)
      (facility.buildings ?? []).forEach((building, i) => {
        if (shapedByParts(building)) return;
        (building.halls ?? []).forEach(([lon, lat, length, width, bearing, rise], h) => {
          const at = local([lon, lat]);
          if (!inTile(at)) return;
          pois.push({
            id: `airport:${facility.id}:hall:${i}:${h}`,
            class: AIRPORT_HALL_CLASS,
            point: at,
            heading: yawOf(bearing),
            tags: { [AIRPORT_HALL_TAG]: [length, width, building.height, rise].join(',') },
          });
        });
      });

  return {
    ...tile,
    landcover:
      pads.length > 0
        ? [...tile.landcover, { id: 'airport:pads', class: 'apron', density: 0, polygons: pads }]
        : tile.landcover,
    buildings,
    transportation: extra.length > 0 ? [...tile.transportation, ...extra] : tile.transportation,
    pois: pois.length > 0 ? [...(tile.pois ?? []), ...pois] : (tile.pois ?? []),
  };
}

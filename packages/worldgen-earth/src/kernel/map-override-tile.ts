/**
 * Map overrides applied to one semantic tile: what a host cleared is taken out of the tile, and
 * what it placed goes in as ordinary features, before anything reads the tile. Everything
 * downstream (buildings, land cover, plants, road surfaces, parked cars, traffic) then follows
 * the edited tile without knowing an override exists.
 *
 * The edit is pure: the tile it is given is never changed, a tile no override reaches comes back
 * as the same object, and untouched collections keep their identity so the result still crosses
 * to workers as its base packet and an edit.
 */

import {
  clipRoadLine,
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
  isAeroway,
  pointInPolygon,
  polygonArea,
  polygonBounds,
  type TerrainBuildingFeature,
  type TerrainLandcoverFeature,
  type TerrainPoiFeature,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  transportKind,
} from '@bendyline/molen-terrain/kernel';
import { clipRingToRect } from '@bendyline/molen-worldgen/kernel';
import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import {
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_STAND_AIRCRAFT_TAG,
  AIRPORT_STAND_TAG,
  STAND_AIRCRAFT,
  type StandAircraft,
} from './airport-tags';
import { isLandcoverDesignation } from './labels';
import {
  MAP_OVERRIDE_BOARD_CLASS,
  MAP_OVERRIDE_BOARD_TAG,
  MAP_OVERRIDE_COLOR_TAG,
  MAP_OVERRIDE_COVER_CLASS,
  MAP_OVERRIDE_MODEL_TAG,
  MAP_OVERRIDE_SCALE_TAG,
  MAP_OVERRIDE_STYLE_TAG,
  MAP_OVERRIDE_TAG,
  MAP_OVERRIDE_TRIM_TAG,
  MAP_OVERRIDE_WALL_TAG,
  mapOverrideFeatureId,
} from './map-override-tags';
import {
  mapOverridePartContains,
  type ResolvedMapOverride,
  type ResolvedMapOverridePart,
  type ResolvedMapOverridePolygon,
} from './map-overrides';
import type { TileGeometry } from './semantic-adapter';
import { buildingClipBuffer, PROTOMAPS_TILE_BUFFER } from './tile-edges';

/**
 * A mapped footprint goes whole when at least this share of its plan area lies in a cleared
 * rectangle (see {@link mapOverrideClears}).
 */
export const MAP_OVERRIDE_CLEAR_SHARE = 0.5;
/** Pieces a cut leaves smaller than this (square meters) are dropped: slivers, not ground. */
const MIN_PIECE_AREA = 0.25;
/** A part belongs to the outline that holds this share of it (as building-parts.ts pairs them). */
const PART_OVERLAP = 0.999;
/** Road and rail controls are cleared with the roads, this far (meters) beyond the rectangle. */
const CONTROL_MARGIN = 15;
/** Meters a jet bridge stands to either side of its line, and an empty stand's marks of theirs. */
const BRIDGE_REACH = 4;
const EMPTY_STAND_REACH = 6;
/** Slack for "this vertex lies on the tile's clip line", in tile units. */
const EPS = 1 / 8192;

const TREE_POIS = new Set(['tree']);
const PROP_POIS = new Set(['street_lamp', 'bench', 'bicycle_parking', 'charging_station']);
/** POIs that belong to the roads and rails they stand on, and stay while those do. */
const CONTROL_POIS = new Set([
  'crossing',
  'stop',
  'give_way',
  'traffic_signals',
  'signal',
  'station',
  'bus_stop',
  'tram_stop',
  'platform',
  'motorway_junction',
  'milepost',
  'derail',
]);

type Box = readonly [number, number, number, number];

/** A ring that cuts polygons, with its bounds, in the polygons' plane. */
interface Cutter {
  ring: TerrainSemanticPoint[];
  bounds: Box;
}

interface Mask extends Cutter {
  override: ResolvedMapOverride;
  /** The part of the override's ground this is: its rectangle, or a segment of its corridor. */
  part: ResolvedMapOverridePart;
  /** The part in tile units. */
  ring: TerrainSemanticPoint[];
}

function overlaps(a: Box, b: Box): boolean {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

function boundsOfPolygons(polygons: readonly TerrainSemanticPolygon[]): Box {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const polygon of polygons) {
    const [minU, minV, maxU, maxV] = polygonBounds(polygon);
    if (minU < box[0]) box[0] = minU;
    if (minV < box[1]) box[1] = minV;
    if (maxU > box[2]) box[2] = maxU;
    if (maxV > box[3]) box[3] = maxV;
  }
  return box;
}

function coordinates(polygon: TerrainSemanticPolygon): Polygon {
  return [polygon.outer, ...(polygon.holes ?? [])];
}

function ringArea(ring: readonly (readonly [number, number])[]): number {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] as readonly [number, number];
    const b = ring[(i + 1) % ring.length] as readonly [number, number];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

/** Clipper output as tile polygons, without the pieces and holes too small to draw. */
function semantic(result: MultiPolygon, minArea: number): TerrainSemanticPolygon[] {
  const polygons: TerrainSemanticPolygon[] = [];
  for (const polygon of result) {
    const outer = (polygon[0] ?? []).slice(0, -1);
    if (outer.length < 3 || ringArea(outer) < minArea) continue;
    const holes = polygon
      .slice(1)
      .map((ring) => ring.slice(0, -1))
      .filter((ring) => ring.length >= 3 && ringArea(ring) >= minArea);
    polygons.push(holes.length > 0 ? { outer, holes } : { outer });
  }
  return polygons;
}

/** `polygons` without the masks' rectangles, or undefined when they are untouched. */
function cut(
  polygons: readonly TerrainSemanticPolygon[],
  masks: readonly Cutter[],
  minArea: number,
): TerrainSemanticPolygon[] | undefined {
  let changed = false;
  const result = polygons.flatMap((polygon) => {
    const bounds = polygonBounds(polygon);
    const near = masks.filter((mask) => overlaps(mask.bounds, bounds));
    if (near.length === 0) return [polygon];
    try {
      const remaining = semantic(
        polygonClipping.difference(
          coordinates(polygon),
          ...near.map((mask): Polygon => [mask.ring]),
        ),
        minArea,
      );
      const area = remaining.reduce((sum, piece) => sum + polygonArea(piece), 0);
      if (Math.abs(area - polygonArea(polygon)) <= 1e-12) return [polygon];
      changed = true;
      return remaining;
    } catch {
      // Malformed source data stays as mapped rather than taking unrelated ground with it.
      return [polygon];
    }
  });
  return changed ? result : undefined;
}

/** The share of `polygons`' area inside the masks' rectangles. */
function coverage(polygons: readonly TerrainSemanticPolygon[], masks: readonly Cutter[]): number {
  const total = polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
  if (!(total > 1e-14)) return 0;
  const remaining = cut(polygons, masks, 0);
  if (remaining === undefined) return 0;
  return (total - remaining.reduce((sum, polygon) => sum + polygonArea(polygon), 0)) / total;
}

/** The one rule a whole footprint goes by: see {@link mapOverrideClears}. */
function clearsWhole(
  polygons: readonly TerrainSemanticPolygon[],
  masks: readonly Cutter[],
): boolean {
  return coverage(polygons, masks) >= MAP_OVERRIDE_CLEAR_SHARE;
}

function cutters(rings: readonly (readonly (readonly [number, number])[])[]): Cutter[] {
  return rings.map((source) => {
    const ring = source.map(([x, z]): TerrainSemanticPoint => [x, z]);
    const bounds = polygonBounds({ outer: ring });
    return { ring, bounds: [bounds[0], bounds[1], bounds[2], bounds[3]] };
  });
}

/**
 * The share of a footprint's plan area (its polygons less their holes) that lies inside the union
 * of `rings`, 0 to 1. Any plane will do as long as both are in it: tile units, Web Mercator meters
 * (`ResolvedMapOverride.ring`), or meters about a point. Malformed polygons count as outside.
 */
export function mapOverrideCoverage(
  polygons: readonly TerrainSemanticPolygon[],
  rings: readonly (readonly (readonly [number, number])[])[],
): number {
  return coverage(polygons, cutters(rings));
}

/**
 * Whether an override's rectangle (`rings`: `ResolvedMapOverride.ring`, or any rectangle in the
 * footprint's plane) clears a whole mapped footprint: at least {@link MAP_OVERRIDE_CLEAR_SHARE}
 * of it inside. It is the rule {@link applyMapOverrides} drops a building by (with
 * `clear.buildings` true), for a footprint the tile holds whole; one cut by the tile's edge, or
 * merged with its neighbors on a coarse tile, is trimmed at the rectangle instead. A host that
 * asks which buildings an override would replace uses this, so the answer is the map edit's.
 */
export function mapOverrideClears(
  polygons: readonly TerrainSemanticPolygon[],
  rings: readonly (readonly (readonly [number, number])[])[],
): boolean {
  return clearsWhole(polygons, cutters(rings));
}

/** The share of `part` that lies in `outline`. */
function overlapShare(part: TerrainSemanticPolygon, outline: TerrainSemanticPolygon): number {
  const area = polygonArea(part);
  if (!(area > 1e-14)) return 0;
  try {
    const shared = polygonClipping.intersection(coordinates(part), coordinates(outline));
    return semantic(shared, 0).reduce((sum, polygon) => sum + polygonArea(polygon), 0) / area;
  } catch {
    return 0;
  }
}

function isParkingCover(feature: TerrainLandcoverFeature): boolean {
  return /parking|car_park/.test(`${feature.class} ${feature.subclass ?? ''}`);
}

/** Never cut: what is graded, bored or flown from, and what runs on rails. */
function fixedTransport(feature: TerrainTransportationFeature): boolean {
  return (
    feature.bridge === true ||
    feature.tunnel === true ||
    (feature.layer ?? 0) !== 0 ||
    feature.deckElevation !== undefined ||
    feature.bridgeConnections !== undefined ||
    feature.bridgeApproachProfile !== undefined ||
    isAeroway(feature) ||
    transportKind(feature) === 'rail'
  );
}

/**
 * How far to either side of its line an airport's stand or jet bridge stands, meters, or undefined
 * for anything else. They are lines for the airside kit to dress, not pavement: where a host clears
 * the buildings they go whole, with the equipment the kit would have put round them.
 */
function apronFixtureReach(feature: TerrainTransportationFeature): number | undefined {
  if (feature.subclass === AIRPORT_BRIDGE_SUBCLASS) return BRIDGE_REACH;
  if (feature.tags?.[AIRPORT_STAND_TAG] === undefined) return undefined;
  const aircraft = STAND_AIRCRAFT[feature.tags[AIRPORT_STAND_AIRCRAFT_TAG] as StandAircraft];
  return aircraft === undefined ? EMPTY_STAND_REACH : aircraft.span / 2;
}

function isParkingAccess(feature: TerrainTransportationFeature): boolean {
  return (
    transportKind(feature) === 'service' &&
    /parking|driveway/.test(`${feature.subclass ?? ''} ${feature.service ?? ''}`)
  );
}

/**
 * The key of an edit: the tile's geometry and each override reaching it, by content. Two edits of
 * one tile with equal keys are equal.
 */
export function mapOverrideTileKey(
  geom: TileGeometry,
  overrides: readonly ResolvedMapOverride[],
): string {
  return `overrides>${geom.level}/${geom.x}/${geom.z}@${geom.originX},${geom.originZ},${geom.size},${geom.metersPerUnit}:${overrides
    .map((override) => `${override.id}@${override.hash}`)
    .join(';')}`;
}

/**
 * `tile` as the overrides leave it: mapped buildings, land cover, street furniture, parking and
 * (when asked) roads removed from each rectangle, and the host's buildings and props added.
 * `overrides` are those of `MapOverrideSet.forTile(geom)`; ones that do not reach the tile or
 * need a finer level are skipped. Returns `tile` itself when nothing changes.
 */
export function applyMapOverrides(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  overrides: readonly ResolvedMapOverride[],
): TerrainSemanticTile {
  if (overrides.length === 0) return tile;
  const { size, metersPerUnit } = geom;
  const toUv = (point: readonly [number, number]): TerrainSemanticPoint => [
    (point[0] * metersPerUnit - geom.originX) / size,
    (point[1] * metersPerUnit - geom.originZ) / size,
  ];
  const boxUv = (box: Box): Box => {
    const [minU, minV] = toUv([box[0], box[1]]);
    const [maxU, maxV] = toUv([box[2], box[3]]);
    return [minU, minV, maxU, maxV];
  };
  const reach = (box: Box, buffer: number): boolean =>
    overlaps(box, [-buffer, -buffer, 1 + buffer, 1 + buffer]);
  const active = overrides.filter(
    (override) =>
      geom.level >= override.minLevel && reach(boxUv(override.bounds), PROTOMAPS_TILE_BUFFER),
  );
  if (active.length === 0) return tile;
  const masks = active.flatMap((override) =>
    override.parts.flatMap((part): Mask[] => {
      const bounds = boxUv(part.bounds);
      return reach(bounds, PROTOMAPS_TILE_BUFFER)
        ? [{ override, part, ring: part.ring.map(toUv), bounds }]
        : [];
    }),
  );
  // Overrides whose ground reaches the tile: a corridor's parts are laid and patched as one.
  const grounds = active.filter((override) => masks.some((mask) => mask.override === override));
  const minArea = MIN_PIECE_AREA / (size * size);
  const inside = (mask: Mask, point: TerrainSemanticPoint): boolean =>
    pointInPolygon(point, { outer: mask.ring });

  // Mapped buildings.
  let buildings = tile.buildings;
  const buildingMasks = masks.filter((mask) => mask.override.clear.buildings !== false);
  if (buildingMasks.length > 0 && tile.buildings.length > 0) {
    const buffer = buildingClipBuffer(tile, geom.level);
    const exact = tile.buildingsGeneralized !== true;
    // Decided per feature: 'keep', 'drop', or the polygons a cut left.
    const verdicts = new Map<number, 'drop' | TerrainSemanticPolygon[]>();
    const near = new Map<number, Mask[]>();
    tile.buildings.forEach((feature, index) => {
      const bounds = boundsOfPolygons(feature.polygons);
      const reached = buildingMasks.filter((mask) => overlaps(mask.bounds, bounds));
      if (reached.length === 0) return;
      near.set(index, reached);
      // A copy cut at the tile's clip line is not the whole footprint: its neighbor sees another
      // share of it, and each deciding by coverage could keep one half and drop the other.
      const partial =
        !exact ||
        bounds[0] <= -buffer + EPS ||
        bounds[1] <= -buffer + EPS ||
        bounds[2] >= 1 + buffer - EPS ||
        bounds[3] >= 1 + buffer - EPS;
      const trimming = reached.filter(
        (mask) => partial || mask.override.clear.buildings === 'clip',
      );
      const whole = reached.filter((mask) => !trimming.includes(mask));
      if (whole.length > 0 && clearsWhole(feature.polygons, whole)) {
        verdicts.set(index, 'drop');
        return;
      }
      if (trimming.length === 0) return;
      const polygons = cut(feature.polygons, trimming, minArea);
      if (polygons !== undefined) verdicts.set(index, polygons.length > 0 ? polygons : 'drop');
    });
    if (exact && near.size > 0) {
      // Stock map data pairs a building's parts with its outline only by position. A part goes
      // or stays with its outline: a tower's shaft is not left standing on a cleared lot.
      const outlines = [...near.keys()]
        .filter((index) => tile.buildings[index]?.class !== 'building_part')
        .map((index) => ({
          index,
          bounds: boundsOfPolygons((tile.buildings[index] as TerrainBuildingFeature).polygons),
        }));
      // Every part, not only those the rectangle reaches: one beside it follows its outline too.
      for (const [index, part] of tile.buildings.entries()) {
        if (part.class !== 'building_part' || outlines.length === 0) continue;
        const partBounds = boundsOfPolygons(part.polygons);
        let parent: number | undefined;
        let parentArea = Infinity;
        for (const candidate of outlines) {
          if (!overlaps(candidate.bounds, partBounds)) continue;
          const outline = tile.buildings[candidate.index] as TerrainBuildingFeature;
          for (const polygon of outline.polygons) {
            const area = polygonArea(polygon);
            if (area >= parentArea) continue;
            if (
              part.polygons.every(
                (piece) =>
                  overlaps(polygonBounds(polygon), polygonBounds(piece)) &&
                  overlapShare(piece, polygon) >= PART_OVERLAP,
              )
            ) {
              parent = candidate.index;
              parentArea = area;
            }
          }
        }
        if (parent === undefined) continue;
        const verdict = verdicts.get(parent);
        if (verdict === undefined) verdicts.delete(index);
        else if (verdict === 'drop') verdicts.set(index, 'drop');
        else {
          const polygons = cut(part.polygons, near.get(parent) ?? [], minArea);
          if (polygons === undefined) verdicts.delete(index);
          else verdicts.set(index, polygons.length > 0 ? polygons : 'drop');
        }
      }
    }
    if (verdicts.size > 0)
      buildings = tile.buildings.flatMap((feature, index) => {
        const verdict = verdicts.get(index);
        if (verdict === undefined) return [feature];
        return verdict === 'drop' ? [] : [{ ...feature, polygons: verdict }];
      });
  }

  // Land cover: the rectangle is taken out of what lies across it, then covered.
  let landcover = tile.landcover;
  const coverMasks = masks.filter((mask) => mask.override.clear.vegetation);
  const parkingMasks = masks.filter(
    (mask) => mask.override.clear.parking && !mask.override.clear.vegetation,
  );
  // Ground patches cut the mapped cover under them even where the rectangle keeps its plants; in
  // a cleared rectangle the rectangle has already taken it.
  const patchCutters = grounds.flatMap((override): Cutter[] =>
    override.clear.vegetation
      ? []
      : cutters(override.ground.flatMap((patch) => patch.footprint.map((ring) => ring.map(toUv)))),
  );
  const patched = grounds.some((override) => override.ground.length > 0);
  if (coverMasks.length > 0 || parkingMasks.length > 0 || patched) {
    let changed = false;
    const remaining = tile.landcover.flatMap((feature) => {
      // A protection boundary or a named place's outline does not describe the ground.
      if (isLandcoverDesignation(feature)) return [feature];
      const reached = isParkingCover(feature)
        ? [...coverMasks, ...parkingMasks, ...patchCutters]
        : [...coverMasks, ...patchCutters];
      if (reached.length === 0) return [feature];
      const polygons = cut(feature.polygons, reached, minArea);
      if (polygons === undefined) return [feature];
      changed = true;
      return polygons.length > 0 ? [{ ...feature, polygons }] : [];
    });
    // As map data arrives: no further than the tile's own clip line.
    const clip: Box = [
      -PROTOMAPS_TILE_BUFFER,
      -PROTOMAPS_TILE_BUFFER,
      1 + PROTOMAPS_TILE_BUFFER,
      1 + PROTOMAPS_TILE_BUFFER,
    ];
    const clipped = (polygons: readonly ResolvedMapOverridePolygon[]): TerrainSemanticPolygon[] => {
      const edge: Polygon = [
        [
          [clip[0], clip[1]],
          [clip[2], clip[1]],
          [clip[2], clip[3]],
          [clip[0], clip[3]],
        ],
      ];
      return polygons.flatMap((polygon) => {
        const rings: Polygon = [polygon.outer, ...(polygon.holes ?? [])].map((ring) =>
          ring.map(toUv),
        );
        try {
          return semantic(polygonClipping.intersection(rings, edge), minArea);
        } catch {
          return [];
        }
      });
    };
    // No plants are scattered on ground a host cleared or patched.
    const cleared = (id: string, cover: string, polygons: TerrainSemanticPolygon[]) => ({
      id,
      class: MAP_OVERRIDE_COVER_CLASS,
      subclass: cover,
      density: 0,
      polygons,
    });
    const covers = grounds.flatMap((override): TerrainLandcoverFeature[] => {
      const out: TerrainLandcoverFeature[] = [];
      if (override.clear.vegetation) {
        const id = mapOverrideFeatureId(override.id, 'ground');
        if (override.clearedCover === undefined) {
          const outer = clipRingToRect(override.ring.map(toUv), [...clip] as [
            number,
            number,
            number,
            number,
          ]);
          if (outer.length >= 3 && ringArea(outer) >= minArea)
            out.push(cleared(id, override.cover, [{ outer }]));
        } else {
          const polygons = clipped(override.clearedCover);
          if (polygons.length > 0) out.push(cleared(id, override.cover, polygons));
        }
      }
      for (const patch of override.ground) {
        const polygons = clipped(patch.polygons);
        if (polygons.length > 0) out.push(cleared(patch.featureId, patch.cover, polygons));
      }
      return out;
    });
    if (changed || covers.length > 0) landcover = [...remaining, ...covers];
  }

  // An airport's stands and jet bridges go with the buildings.
  let transportation = tile.transportation;
  if (buildingMasks.length > 0) {
    const standing = transportation.filter((feature) => {
      const reach = apronFixtureReach(feature);
      return (
        reach === undefined ||
        !buildingMasks.some((mask) => reachesRectangle(feature.lines, mask, geom, reach))
      );
    });
    if (standing.length < transportation.length) transportation = standing;
  }
  // Roads: parking access goes with the parking, the rest only when asked.
  const roadMasks = masks.filter(
    (mask) => mask.override.clear.roads || mask.override.clear.parking,
  );
  if (roadMasks.length > 0 && transportation.length > 0) {
    let changed = false;
    const kept = transportation.flatMap((feature) => {
      if (fixedTransport(feature)) return [feature];
      const parking = isParkingAccess(feature);
      const reached = roadMasks.filter(
        (mask) => mask.override.clear.roads || (parking && mask.override.clear.parking),
      );
      if (reached.length === 0) return [feature];
      let lines: TerrainSemanticLine[] = feature.lines;
      for (const mask of reached) {
        const next = withoutRectangle(lines, mask, geom);
        if (next !== undefined) lines = next;
      }
      if (lines === feature.lines) return [feature];
      changed = true;
      return lines.length > 0 ? [{ ...feature, lines }] : [];
    });
    if (changed) transportation = kept;
  }
  // Laid paths, cut at the tile's clip line as map data is; on the tiles that carry props.
  const hostPaths =
    geom.levelBelowMax > 1
      ? []
      : active.flatMap((override) =>
          override.paths.flatMap((path): TerrainTransportationFeature[] => {
            const lines = path.lines.flatMap((line) =>
              clipRoadLine(line.map(toUv), [
                -PROTOMAPS_TILE_BUFFER,
                -PROTOMAPS_TILE_BUFFER,
                1 + PROTOMAPS_TILE_BUFFER,
                1 + PROTOMAPS_TILE_BUFFER,
              ]).filter((piece) => piece.length >= 2),
            );
            if (lines.length === 0) return [];
            return [
              {
                id: path.featureId,
                class: path.class,
                subclass: path.subclass,
                ...(path.width !== undefined ? { width: path.width } : {}),
                lines,
                tags: { [MAP_OVERRIDE_TAG]: override.id },
              },
            ];
          }),
        );
  if (hostPaths.length > 0) transportation = [...transportation, ...hostPaths];

  // Mapped points: trees, street furniture, the businesses of cleared buildings.
  let pois = tile.pois;
  if (pois !== undefined && pois.length > 0 && masks.length > 0) {
    const margin = (meters: number, mask: Mask, point: TerrainSemanticPoint): boolean =>
      mapOverridePartContains(
        mask.part,
        (point[0] * size + geom.originX) / metersPerUnit,
        (point[1] * size + geom.originZ) / metersPerUnit,
        meters,
      );
    const kept = pois.filter((poi) => {
      for (const mask of masks) {
        const clear = mask.override.clear;
        if (CONTROL_POIS.has(poi.class)) {
          if (clear.roads && margin(CONTROL_MARGIN, mask, poi.point)) return false;
          continue;
        }
        const cleared = TREE_POIS.has(poi.class)
          ? clear.vegetation
          : PROP_POIS.has(poi.class)
            ? clear.props
            : clear.buildings !== false;
        if (cleared && inside(mask, poi.point)) return false;
      }
      return true;
    });
    if (kept.length !== pois.length) pois = kept;
  }

  // What the host placed.
  const buffer = buildingClipBuffer(tile, geom.level);
  const hostBuildings = active.flatMap((override) =>
    override.buildings.flatMap((building): TerrainBuildingFeature[] => {
      if (!reach(boxUv(building.bounds), buffer)) return [];
      const tags: Record<string, string> = { [MAP_OVERRIDE_TAG]: override.id };
      if (building.style !== undefined) tags[MAP_OVERRIDE_STYLE_TAG] = building.style;
      if (building.wall !== undefined) tags[MAP_OVERRIDE_WALL_TAG] = building.wall;
      if (building.trim !== undefined) tags[MAP_OVERRIDE_TRIM_TAG] = building.trim;
      return [
        {
          id: building.featureId,
          class: 'building',
          ...(building.use !== undefined ? { subclass: building.use } : {}),
          // Whole in every tile it reaches: the tile holding its center draws it.
          polygons: [{ outer: building.ring.map(toUv) }],
          ...(building.height !== undefined ? { height: building.height } : {}),
          ...(building.levels !== undefined ? { levels: building.levels } : {}),
          ...(building.minHeight !== undefined ? { minHeight: building.minHeight } : {}),
          ...(building.name !== undefined ? { name: building.name } : {}),
          tags,
        },
      ];
    }),
  );
  if (hostBuildings.length > 0) buildings = [...buildings, ...hostBuildings];
  // Props are drawn on the finest tiles and one level above; coarser tiles do not carry them.
  const hostProps =
    geom.levelBelowMax > 1
      ? []
      : active.flatMap((override) =>
          override.props.flatMap((prop): TerrainPoiFeature[] => {
            const point = toUv(prop.point);
            if (!reach([point[0], point[1], point[0], point[1]], PROTOMAPS_TILE_BUFFER)) return [];
            const tags: Record<string, string> = { [MAP_OVERRIDE_TAG]: override.id };
            if (prop.model !== undefined) tags[MAP_OVERRIDE_MODEL_TAG] = prop.model;
            if (prop.scale !== undefined) tags[MAP_OVERRIDE_SCALE_TAG] = prop.scale;
            if (prop.color !== undefined) tags[MAP_OVERRIDE_COLOR_TAG] = prop.color;
            return [
              {
                id: prop.featureId,
                class: prop.poiClass,
                point,
                // Always given: furniture without a heading turns to face the nearest road.
                heading: prop.rotation,
                ...(prop.height !== undefined ? { height: prop.height } : {}),
                ...(prop.crownDiameter !== undefined ? { crownDiameter: prop.crownDiameter } : {}),
                ...(prop.leafType !== undefined ? { leafType: prop.leafType } : {}),
                ...(prop.species !== undefined ? { species: prop.species } : {}),
                tags,
              },
            ];
          }),
        );
  if (hostProps.length > 0) pois = [...(pois ?? []), ...hostProps];
  // Boards stand only on the finest tiles, as the map's roadside boards do.
  const hostBoards =
    geom.levelBelowMax !== 0
      ? []
      : active.flatMap((override) =>
          override.boards.flatMap((board): TerrainPoiFeature[] => {
            const point = toUv(board.point);
            if (!reach([point[0], point[1], point[0], point[1]], PROTOMAPS_TILE_BUFFER)) return [];
            return [
              {
                id: board.featureId,
                class: MAP_OVERRIDE_BOARD_CLASS,
                point,
                heading: board.rotation,
                tags: { [MAP_OVERRIDE_TAG]: override.id, [MAP_OVERRIDE_BOARD_TAG]: board.spec },
              },
            ];
          }),
        );
  if (hostBoards.length > 0) pois = [...(pois ?? []), ...hostBoards];

  if (
    buildings === tile.buildings &&
    landcover === tile.landcover &&
    transportation === tile.transportation &&
    pois === tile.pois
  )
    return tile;
  const derived: TerrainSemanticTile = {
    ...tile,
    buildings,
    landcover,
    transportation,
    ...(pois !== undefined ? { pois } : {}),
  };
  // The key names the edit completely, so a cache keyed by content need not read the tile; and
  // the tile crosses to workers as its base and this edit rather than cloned whole.
  deriveTerrainSemanticTileContentHash(tile, derived, mapOverrideTileKey(geom, active));
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}

/** Whether any of `lines` comes within `margin` meters of a mask's rectangle. */
function reachesRectangle(
  lines: readonly TerrainSemanticLine[],
  mask: Mask,
  geom: TileGeometry,
  margin: number,
): boolean {
  const { axisX, axisZ, half, origin } = mask.part;
  const k2 = axisX[0] * axisX[0] + axisX[1] * axisX[1];
  const box: Box = [-half[0] - margin, -half[1] - margin, half[0] + margin, half[1] + margin];
  return lines.some((line) => {
    const local = line.map((point): TerrainSemanticPoint => {
      const x = (point[0] * geom.size + geom.originX) / geom.metersPerUnit - origin[0];
      const z = (point[1] * geom.size + geom.originZ) / geom.metersPerUnit - origin[1];
      return [(x * axisX[0] + z * axisX[1]) / k2, (x * axisZ[0] + z * axisZ[1]) / k2];
    });
    return clipRoadLine(local, box).length > 0;
  });
}

/**
 * `lines` without the parts whose center line runs through a mask's rectangle (a corridor's
 * segment is one too, square at its ends), or undefined when none does. Untouched lines and points keep their identity.
 */
function withoutRectangle(
  lines: TerrainSemanticLine[],
  mask: Mask,
  geom: TileGeometry,
): TerrainSemanticLine[] | undefined {
  const { axisX, axisZ, half, origin } = mask.part;
  const k2 = axisX[0] * axisX[0] + axisX[1] * axisX[1];
  const box: Box = [-half[0], -half[1], half[0], half[1]];
  let changed = false;
  const result = lines.flatMap((line) => {
    let minU = Infinity;
    let minV = Infinity;
    let maxU = -Infinity;
    let maxV = -Infinity;
    for (const [u, v] of line) {
      if (u < minU) minU = u;
      if (v < minV) minV = v;
      if (u > maxU) maxU = u;
      if (v > maxV) maxV = v;
    }
    if (!overlaps(mask.bounds, [minU, minV, maxU, maxV])) return [line];
    // The rectangle is a box in its own frame, so the line is clipped there.
    const sources = new Map<TerrainSemanticPoint, TerrainSemanticPoint>();
    const local = line.map((point): TerrainSemanticPoint => {
      const x = (point[0] * geom.size + geom.originX) / geom.metersPerUnit - origin[0];
      const z = (point[1] * geom.size + geom.originZ) / geom.metersPerUnit - origin[1];
      const framed: TerrainSemanticPoint = [
        (x * axisX[0] + z * axisX[1]) / k2,
        (x * axisZ[0] + z * axisZ[1]) / k2,
      ];
      sources.set(framed, point);
      return framed;
    });
    if (clipRoadLine(local, box).length === 0) return [line];
    changed = true;
    return clipRoadLine(local, box, true)
      .filter((piece) => piece.length >= 2)
      .map((piece) =>
        piece.map((point): TerrainSemanticPoint => {
          const source = sources.get(point);
          if (source !== undefined) return source;
          const x = origin[0] + axisX[0] * point[0] + axisZ[0] * point[1];
          const z = origin[1] + axisX[1] * point[0] + axisZ[1] * point[1];
          return [
            (x * geom.metersPerUnit - geom.originX) / geom.size,
            (z * geom.metersPerUnit - geom.originZ) / geom.size,
          ];
        }),
      );
  });
  return changed ? result : undefined;
}

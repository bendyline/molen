/** Explicit site masks preserve the remainder of merged map buildings around a landmark. */
import {
  polygonArea,
  polygonBounds,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import { isMapOverrideFeature } from '../kernel/map-override-tags';
import type { StructurePlacement } from '../kernel/structure-index';

export type Point = [number, number];
type Context = { origin: readonly [number, number]; tileSize: number };
/** One placement's mask: the union of its outlines, less its holes. */
export type BuildingCutoutMask = {
  outlines: readonly (readonly Point[])[];
  /** Courtyards and enclosed ground whose mapped buildings stay. */
  holes?: readonly (readonly Point[])[];
};
export type WholeBuildingCutout = BuildingCutoutMask & {
  /** Least share of a building's plan inside the mask for the model to stand in its place. */
  minimumCoverage: number;
  /**
   * The mask is ground, not a building: only a mapped building part goes, and only one that takes
   * this share of the mask where the tile holds it (`structureGroundMask`).
   */
  minimumShare?: number;
};

/** Same scale/yaw/translation as the model, in absolute world coordinates. */
export function structureToWorld(entry: StructurePlacement, metersPerUnit: number) {
  const [x, z] = wgs84ToWorld(metersPerUnit, ...entry.anchor);
  const c = Math.cos(entry.heading ?? 0),
    s = Math.sin(entry.heading ?? 0);
  const [sx, , sz] = entry.scale ?? [1, 1, 1];
  return (ring: readonly Point[]): Point[] =>
    ring.map(([px, pz]) => [x + px * sx * c + pz * sz * s, z - px * sx * s + pz * sz * c]);
}

/** The primary outline in absolute world coordinates. */
export function structureBuildingCutout(
  entry: StructurePlacement,
  metersPerUnit: number,
): Point[] | undefined {
  if (!entry.buildingCutout) return undefined;
  return structureToWorld(entry, metersPerUnit)(entry.buildingCutout.outline);
}

function semantic(polygon: Polygon): TerrainSemanticPolygon {
  return {
    outer: (polygon[0] ?? []).slice(0, -1),
    holes: polygon.slice(1).map((r) => r.slice(0, -1)),
  };
}

/** Independent occupied masks preserve mapped buildings in the gaps between precincts. */
export function structureBuildingCutouts(
  entry: StructurePlacement,
  metersPerUnit: number,
): Point[][] {
  const cutout = entry.buildingCutout;
  if (!cutout) return [];
  return (cutout.outlines ?? [cutout.outline]).map(structureToWorld(entry, metersPerUnit));
}

/** The placement's whole world mask, holes included. */
export function structureBuildingCutoutMask(
  entry: StructurePlacement,
  metersPerUnit: number,
): BuildingCutoutMask | undefined {
  const cutout = entry.buildingCutout;
  if (!cutout) return undefined;
  const world = structureToWorld(entry, metersPerUnit);
  const outlines = (cutout.outlines ?? [cutout.outline]).map(world);
  return cutout.holes?.length ? { outlines, holes: cutout.holes.map(world) } : { outlines };
}

/** Share of a mapped part inside the ground a model rebuilds for the part to be that ground. */
const GROUND_COVERAGE = 0.8;
/** And of that ground, within one tile, it takes: a house on a mound is not the mound. */
const GROUND_SHARE = 0.6;

/**
 * The ground a model rebuilds (`groundCutout`), as a mask for the map's own volume of it. A mound,
 * a bastion or a terrace is often mapped as a building part with a height: the tell of Erbil's
 * citadel is one, 13 ha and 21 m high, and stood as a windowed block over the modeled tell and
 * every house on it.
 */
export function structureGroundMask(
  entry: StructurePlacement,
  metersPerUnit: number,
): WholeBuildingCutout | undefined {
  const ground = entry.groundCutout;
  if (!ground) return undefined;
  const outlines = ground.outlines ?? [ground.outline, ...(ground.additionalOutlines ?? [])];
  return {
    outlines: outlines.map(structureToWorld(entry, metersPerUnit)),
    minimumCoverage: GROUND_COVERAGE,
    minimumShare: GROUND_SHARE,
  };
}

const TILE_SQUARE: Polygon = [
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
];

/**
 * What a cutout leaves of a generalized building counts as a piece from this mean thickness, in
 * world metres. Simplified outlines stray from the model's by a metre or so, and the difference
 * stood as a full-height wall beside the model: 500 m tall and 0.4 m thick beside Taipei 101.
 */
const LEAST_PIECE_THICKNESS = 2;
/** Nor is one thinner than a step of the tile's own grid (MVT's usual extent) an outline. */
const TILE_GRID = 4096;

/** Twice a polygon's area over its perimeter: a strip's width, whatever way it bends. */
function meanThickness(polygon: TerrainSemanticPolygon): number {
  let perimeter = 0;
  for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
    ring.forEach(([x, z], i) => {
      const [nextX, nextZ] = ring[(i + 1) % ring.length] as Point;
      perimeter += Math.hypot(nextX - x, nextZ - z);
    });
  return perimeter > 0 ? (2 * polygonArea(polygon)) / perimeter : 0;
}

/** Input tiles remain intact, allowing eviction to restore their original buildings. */
export function withoutBuildingCutouts(
  tile: TerrainSemanticTile,
  context: Context,
  worldMasks: readonly BuildingCutoutMask[],
  wholeBuildings: readonly WholeBuildingCutout[] = [],
): TerrainSemanticTile {
  if (!worldMasks.length && !wholeBuildings.length) return tile;
  const ring = (outline: readonly Point[]) =>
    outline.map(
      ([x, z]): Point => [
        (x - context.origin[0]) / context.tileSize,
        (z - context.origin[1]) / context.tileSize,
      ],
    );
  const mask = (polygon: Polygon) => ({
    polygon,
    bounds: polygonBounds({ outer: polygon[0] ?? [] }),
  });
  const normalize = (masks: readonly BuildingCutoutMask[]) =>
    masks.flatMap(({ outlines, holes }) => {
      const outers = outlines.map((outline): Polygon => [ring(outline)]);
      if (!holes?.length) return outers.map(mask);
      try {
        // Holes carve only their own placement's outlines, so another landmark's mask still
        // clears what it covers there.
        return polygonClipping
          .difference(outers, ...holes.map((hole): Polygon => [ring(hole)]))
          .map(mask);
      } catch {
        // The model still stands over its whole outline; a lost courtyard beats a building
        // drawn through the landmark.
        return outers.map(mask);
      }
    });
  const validWhole = wholeBuildings.filter(
    (cutout) =>
      Number.isFinite(cutout.minimumCoverage) &&
      cutout.minimumCoverage > 0 &&
      cutout.minimumCoverage <= 1,
  );
  // Coarse sources merge the landmark with its neighbors; trim only the occupied area there.
  const ground = validWhole.filter(({ minimumShare }) => minimumShare !== undefined);
  const own = validWhole.filter(({ minimumShare }) => minimumShare === undefined);
  const masks = normalize([...worldMasks, ...(tile.buildingsGeneralized ? own : [])]);
  const wholeMasks = [...(tile.buildingsGeneralized ? [] : own), ...ground].map((cutout) => {
    const group = normalize([cutout]);
    // The least of the plan a building must take from the mask, of what this tile holds of it.
    let least = 0;
    if (cutout.minimumShare !== undefined)
      try {
        const held = polygonClipping.intersection(
          group.map(({ polygon }): Polygon => polygon),
          TILE_SQUARE,
        );
        least =
          cutout.minimumShare *
          held.reduce((sum, polygon) => sum + polygonArea(semantic(polygon)), 0);
      } catch {
        least = Number.POSITIVE_INFINITY;
      }
    return {
      minimumCoverage: cutout.minimumCoverage,
      masks: group,
      partsOnly: cutout.minimumShare !== undefined,
      least,
    };
  });
  const leastThickness = tile.buildingsGeneralized
    ? Math.max(LEAST_PIECE_THICKNESS / context.tileSize, 1 / TILE_GRID)
    : 0;
  let changed = false;
  const buildings = tile.buildings.flatMap((feature) => {
    // What a host placed is not the map's to trim: a landmark beside it leaves it whole.
    if (isMapOverrideFeature(feature)) return [feature];
    // A tiny source overlap with a neighboring building must not trim that neighbor or
    // leave a thin procedural wall from the building the landmark replaces. Evaluate
    // all polygons and holes together, using the union of this placement's masks.
    if (
      wholeMasks.some((group) => {
        if (group.partsOnly && feature.class !== 'building_part') return false;
        const originalArea = feature.polygons.reduce((sum, p) => sum + polygonArea(p), 0);
        if (!(originalArea > 1e-12) || originalArea < group.least) return false;
        try {
          let remainingArea = 0;
          for (const polygon of feature.polygons) {
            const bounds = polygonBounds(polygon);
            const near = group.masks.filter(
              (m) =>
                m.bounds[0] < bounds[2] &&
                m.bounds[2] > bounds[0] &&
                m.bounds[1] < bounds[3] &&
                m.bounds[3] > bounds[1],
            );
            if (!near.length) {
              remainingArea += polygonArea(polygon);
              continue;
            }
            const remaining: MultiPolygon = polygonClipping.difference(
              [polygon.outer, ...(polygon.holes ?? [])],
              ...near.map((m) => m.polygon),
            );
            remainingArea += remaining.reduce((sum, p) => sum + polygonArea(semantic(p)), 0);
          }
          const covered = originalArea - remainingArea;
          return covered >= group.least && covered / originalArea + 1e-12 >= group.minimumCoverage;
        } catch {
          return false;
        }
      })
    ) {
      changed = true;
      return [];
    }
    let featureChanged = false;
    const sourcePolygonIndices: number[] = [];
    let nextIndex = feature.polygons.length;
    for (const index of feature.sourcePolygonIndices ?? []) {
      nextIndex = Math.max(nextIndex, index + 1);
    }
    const polygons: TerrainSemanticPolygon[] = [];
    for (const [index, polygon] of feature.polygons.entries()) {
      const sourceIndex = feature.sourcePolygonIndices?.[index] ?? index;
      const bounds = polygonBounds(polygon);
      const near = masks.filter(
        (m) =>
          m.bounds[0] < bounds[2] &&
          m.bounds[2] > bounds[0] &&
          m.bounds[1] < bounds[3] &&
          m.bounds[3] > bounds[1],
      );
      if (near.length) {
        try {
          const remaining: MultiPolygon = polygonClipping.difference(
            [polygon.outer, ...(polygon.holes ?? [])],
            ...near.map((m) => m.polygon),
          );
          const result = remaining.map(semantic);
          const area = result.reduce((sum, p) => sum + polygonArea(p), 0);
          if (Math.abs(area - polygonArea(polygon)) > 1e-12) {
            featureChanged = true;
            const kept =
              leastThickness > 0
                ? result.filter((piece) => meanThickness(piece) >= leastThickness)
                : result;
            // The first piece that stays keeps the source polygon's identity.
            for (const [fragment, piece] of kept.entries()) {
              polygons.push(piece);
              sourcePolygonIndices.push(fragment === 0 ? sourceIndex : nextIndex++);
            }
            continue;
          }
        } catch {
          // Preserve malformed source data rather than erasing an unrelated map feature.
        }
      }
      polygons.push(polygon);
      sourcePolygonIndices.push(sourceIndex);
    }
    if (!featureChanged) return [feature];
    changed = true;
    return polygons.length ? [{ ...feature, polygons, sourcePolygonIndices }] : [];
  });
  return changed ? { ...tile, buildings } : tile;
}

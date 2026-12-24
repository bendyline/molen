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
export type WholeBuildingCutout = BuildingCutoutMask & { minimumCoverage: number };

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
  const masks = normalize([...worldMasks, ...(tile.buildingsGeneralized ? validWhole : [])]);
  const wholeMasks = (tile.buildingsGeneralized ? [] : validWhole).map((cutout) => ({
    minimumCoverage: cutout.minimumCoverage,
    masks: normalize([cutout]),
  }));
  let changed = false;
  const buildings = tile.buildings.flatMap((feature) => {
    // What a host placed is not the map's to trim: a landmark beside it leaves it whole.
    if (isMapOverrideFeature(feature)) return [feature];
    // A tiny source overlap with a neighboring building must not trim that neighbor or
    // leave a thin procedural wall from the building the landmark replaces. Evaluate
    // all polygons and holes together, using the union of this placement's masks.
    if (
      wholeMasks.some((group) => {
        const originalArea = feature.polygons.reduce((sum, p) => sum + polygonArea(p), 0);
        if (!(originalArea > 1e-12)) return false;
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
          return (originalArea - remainingArea) / originalArea + 1e-12 >= group.minimumCoverage;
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
            for (const [fragment, piece] of result.entries()) {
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

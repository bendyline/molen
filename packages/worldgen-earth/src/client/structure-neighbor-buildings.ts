/**
 * What a placement says of the mapped buildings round its landmark.
 *
 * Most buildings in OpenStreetMap carry neither a height nor a storey count, and the generator
 * then draws the district's usual: four or five storeys in an old town. Round a landmark that is
 * often wrong, because a landmark's neighbors are often its own small outbuildings. St George's
 * Cathedral in Lviv stands in a close of two-storey chapter houses, which were drawn taller than
 * its walls. `neighborBuildings` gives the storeys (and the use) of the buildings inside an
 * outline, from a source the placement names.
 *
 * Only gaps are filled. A building the map measures keeps its own height or storeys, and one the
 * map gives a use keeps that. Like a cutout, this holds while the landmark's model is loaded, and
 * the map's buildings come back when it is evicted.
 */
import {
  polygonArea,
  polygonBounds,
  type TerrainBuildingFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import polygonClipping, { type Polygon } from 'polygon-clipping';
import { isMapOverrideFeature } from '../kernel/map-override-tags';
import type { StructurePlacement } from '../kernel/structure-index';
import { type Point, structureToWorld } from './structure-building-cutout';

type Context = { origin: readonly [number, number]; tileSize: number };

/** One area's facts, its outline in absolute world coordinates. */
export interface NeighborBuildingFacts {
  readonly outline: readonly Point[];
  readonly levels?: number;
  readonly use?: string;
}

/** The facts a placement holds, in the order they apply: the first area a building is in wins. */
export function structureNeighborBuildings(
  entry: StructurePlacement,
  metersPerUnit: number,
): NeighborBuildingFacts[] {
  if (!entry.neighborBuildings?.length) return [];
  const world = structureToWorld(entry, metersPerUnit);
  return entry.neighborBuildings.map(({ outline, levels, use }) => ({
    outline: world(outline),
    ...(levels !== undefined ? { levels } : {}),
    ...(use !== undefined ? { use } : {}),
  }));
}

/** Whether at least half of a feature's ground lies within `outline` (both in tile units). */
function mostlyWithin(feature: TerrainBuildingFeature, outline: Polygon): boolean {
  const reach = polygonBounds({ outer: outline[0] as [number, number][] });
  let area = 0;
  let inside = 0;
  for (const polygon of feature.polygons) {
    area += polygonArea(polygon);
    const bounds = polygonBounds(polygon);
    if (
      bounds[0] > reach[2] ||
      bounds[2] < reach[0] ||
      bounds[1] > reach[3] ||
      bounds[3] < reach[1]
    )
      continue;
    try {
      for (const part of polygonClipping.intersection(
        [polygon.outer, ...(polygon.holes ?? [])],
        outline,
      ))
        inside += polygonArea({
          outer: (part[0] ?? []).slice(0, -1),
          holes: part.slice(1).map((ring) => ring.slice(0, -1)),
        } as TerrainSemanticPolygon);
    } catch {
      // Malformed source data keeps the generator's own guess.
      return false;
    }
  }
  return area > 0 && inside * 2 >= area;
}

/**
 * `tile` with the gaps in its buildings filled from `facts`; the same tile when none apply.
 * Features are replaced, never changed in place, so eviction restores the map's own.
 */
export function withNeighborBuildings(
  tile: TerrainSemanticTile,
  context: Context,
  facts: readonly NeighborBuildingFacts[],
): TerrainSemanticTile {
  if (facts.length === 0) return tile;
  const areas = facts.map((fact) => ({
    ...fact,
    polygon: [
      fact.outline.map(
        ([x, z]): Point => [
          (x - context.origin[0]) / context.tileSize,
          (z - context.origin[1]) / context.tileSize,
        ],
      ),
    ] as Polygon,
  }));
  let changed = false;
  const buildings = tile.buildings.map((feature) => {
    if (isMapOverrideFeature(feature)) return feature;
    const unmeasured = feature.height === undefined && feature.levels === undefined;
    const unnamed = feature.subclass === undefined;
    if (!unmeasured && !unnamed) return feature;
    const area = areas.find(
      (a) =>
        ((unmeasured && a.levels !== undefined) || (unnamed && a.use !== undefined)) &&
        mostlyWithin(feature, a.polygon),
    );
    if (area === undefined) return feature;
    changed = true;
    return {
      ...feature,
      ...(unmeasured && area.levels !== undefined ? { levels: area.levels } : {}),
      ...(unnamed && area.use !== undefined ? { subclass: area.use } : {}),
    };
  });
  return changed ? { ...tile, buildings } : tile;
}

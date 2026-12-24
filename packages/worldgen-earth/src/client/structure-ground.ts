/**
 * The ground placed landmarks stand on, for a tile's plants: `generate`'s `landmarkGround`.
 *
 * Plants are generated apart from the landmarks, in another worker and often before a landmark's
 * model has loaded, so they are told where one will stand from its placement alone: its cutouts'
 * outlines, or the mapped building its model replaces. Without this a plant knew only the map's
 * buildings: where the map outlines none, trees grew through the model, and where it does, they
 * stood as near a monument as a house, their crowns against its front.
 *
 * Gotchas:
 * - A placement's `bounds` are not used: they are the box round everything a long or slanting
 *   model reaches, and clearing it would fell the woods under a viaduct.
 * - A structure that carries a road is left out: a bridge has trees along its banks and piers,
 *   and the mapped road keeps them off its deck.
 *
 * Related files: structure-building-cutout.ts (outlines to world coordinates), renderers.ts (the
 * caller), molen-worldgen's scatter.ts (`SCATTER_LANDMARK_CLEARANCE`).
 */
import {
  pointInPolygon,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import type { StructurePlacement } from '../kernel/structure-index';
import { type Point, structureToWorld } from './structure-building-cutout';

/** Meters past a tile's edge within which a landmark's ground can reach into the tile. */
export const LANDMARK_GROUND_REACH = 250;

/**
 * The ground under `entries` in `tile`'s units, in the entries' order. `context` is the tile's
 * place in the world; an entry whose ground is unknown gives nothing.
 */
export function structureGround(
  tile: Pick<TerrainSemanticTile, 'buildings'>,
  context: { origin: readonly [number, number]; tileSize: number },
  entries: readonly StructurePlacement[],
  metersPerUnit: number,
): TerrainSemanticPolygon[] {
  const local = ([x, z]: Point): Point => [
    (x - context.origin[0]) / context.tileSize,
    (z - context.origin[1]) / context.tileSize,
  ];
  return entries.flatMap((entry): TerrainSemanticPolygon[] => {
    if (entry.replaceRoads) return [];
    const { buildingCutout, groundCutout } = entry;
    const outlines = [
      ...(buildingCutout ? (buildingCutout.outlines ?? [buildingCutout.outline]) : []),
      ...(groundCutout
        ? (groundCutout.outlines ?? [
            groundCutout.outline,
            ...(groundCutout.additionalOutlines ?? []),
          ])
        : []),
    ];
    if (outlines.length > 0) {
      const world = structureToWorld(entry, metersPerUnit);
      return outlines.map((outline) => ({ outer: world(outline).map(local) }));
    }
    const anchor = local(wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]) as Point);
    // In a courtyard's hole too: the building round it is the landmark's.
    return tile.buildings.flatMap((feature) =>
      feature.polygons.filter((polygon) => pointInPolygon(anchor, { outer: polygon.outer })),
    );
  });
}

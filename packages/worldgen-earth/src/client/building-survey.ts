/**
 * What stands on a decoded map tile, building by building, without generating anything: each
 * mapped footprint with its plan area and kept tags, and the use the adapter's rules argue for it
 * (`associateBuildingUses`: a POI that is the building, an institution inside it, a check-in desk
 * or a crowd of shops in it, the land it stands on). The Earth view's `findBuildings` reads the
 * building-detail tiles around a place this way before they stream, to find a station or an
 * airport terminal a kilometer or two from the camera.
 *
 * The answer is in the tile's own coordinates (u east, v south, 0 to 1 across the tile), so the
 * host projects it. Parts inside a mapped outline are left to the outline, as
 * `WorldgenSemanticRenderers.buildingsNear` leaves them. Nothing here knows doors or rooms: those
 * exist once a tile's buildings are generated.
 *
 * Related: building-use.ts (the rules), renderers.ts (`buildingsNear`, for resident tiles),
 * molen-earth's building-search.ts (the caller).
 */

import type { TerrainLandcoverFeature, TerrainSemanticTile } from '@bendyline/molen-terrain/client';
import { polygonArea, polygonBounds } from '@bendyline/molen-terrain/kernel';
import { ringCentroid } from '@bendyline/molen-worldgen/kernel';
import { type BuildingPiece, buildingPieces } from '../kernel/building-parts';
import { associateBuildingUses } from '../kernel/building-use';
import { contextLabelForPolygon } from '../kernel/labels';

/** One mapped building of a tile: see `surveyTileBuildings`. */
export interface SurveyedBuilding {
  /** The feature's id, or `#<index>` within the tile for one without. */
  id: string;
  /** Whether the map gave the feature an id (the same building on a neighbouring tile shares it). */
  mapped: boolean;
  name?: string;
  /** The finer class when the feature has one, else its class. */
  class?: string;
  height?: number;
  levels?: number;
  /** Kept map tags, without molen's own `molen:` ones. */
  tags?: Record<string, string>;
  /** Plan area on this tile, square meters (courtyards excluded). */
  area: number;
  /** The use the adapter argues for it, when it argues one. */
  use?: string;
  /** Outer rings in the tile's coordinates. */
  outlines: [number, number][][];
  /** `[minU, minV, maxU, maxV]` in the tile's coordinates. */
  bounds: [number, number, number, number];
}

/** What `surveyTileBuildings` needs besides the tile. */
export interface BuildingSurveyOptions {
  /** Meters across the tile (east-west at its middle). */
  tileSize: number;
  /**
   * Land use under the tile in the tile's coordinates (a coarser features tile's `landcover`,
   * moved into this tile's frame), for the rules that read the land a building stands on.
   * Default the tile's own.
   */
  landcover?: readonly TerrainLandcoverFeature[];
}

/** The buildings of a decoded tile and the uses they are argued to have (see the file comment). */
export function surveyTileBuildings(
  tile: TerrainSemanticTile,
  options: BuildingSurveyOptions,
): SurveyedBuilding[] {
  const landcover = options.landcover ?? tile.landcover;
  const pieces = buildingPieces(tile.buildings);
  const uses = associateBuildingUses(tile, pieces, options.tileSize, (piece: BuildingPiece) =>
    contextLabelForPolygon(piece.polygon, ringCentroid(piece.polygon.outer), landcover),
  );
  // The use of each feature: that of its largest argued piece.
  const argued = new Map<object, { use: string; area: number }>();
  for (const piece of pieces) {
    const evidence = uses.get(piece);
    if (evidence === undefined) continue;
    const area = polygonArea(piece.polygon);
    const known = argued.get(piece.feature);
    if (known === undefined || area > known.area)
      argued.set(piece.feature, { use: evidence.use, area });
  }
  const size2 = options.tileSize * options.tileSize;
  const surveyed = tile.buildings.flatMap((feature, index) => {
    if ((feature.layer ?? 0) < 0 || feature.polygons.length === 0) return [];
    const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    let area = 0;
    for (const polygon of feature.polygons) {
      const [minU, minV, maxU, maxV] = polygonBounds(polygon);
      box[0] = Math.min(box[0], minU);
      box[1] = Math.min(box[1], minV);
      box[2] = Math.max(box[2], maxU);
      box[3] = Math.max(box[3], maxV);
      area += polygonArea(polygon) * size2;
    }
    return [{ feature, index, box, area }];
  });
  // A part belongs to the outline around it, which is the building to name, and so does what was
  // argued for it: the adapter argues uses for a parted building's parts, not its remainder.
  const folded = new Set<object>();
  for (const { feature, box } of surveyed) {
    if (feature.class !== 'building_part') continue;
    const outline = surveyed.find(
      (other) =>
        other.feature.class !== 'building_part' &&
        other.box[0] <= box[0] &&
        other.box[1] <= box[1] &&
        other.box[2] >= box[2] &&
        other.box[3] >= box[3],
    );
    if (outline === undefined) continue;
    folded.add(feature);
    const part = argued.get(feature);
    const own = argued.get(outline.feature);
    if (part !== undefined && (own === undefined || part.area > own.area))
      argued.set(outline.feature, part);
  }
  const out: SurveyedBuilding[] = [];
  for (const { feature, index, box, area } of surveyed) {
    if (folded.has(feature)) continue;
    let tags: Record<string, string> | undefined;
    for (const [key, value] of Object.entries(feature.tags ?? {})) {
      if (key.startsWith('molen:')) continue;
      tags ??= {};
      tags[key] = value;
    }
    const kind = feature.subclass ?? feature.class;
    const use = argued.get(feature)?.use;
    out.push({
      id: feature.id !== undefined ? String(feature.id) : `#${index}`,
      mapped: feature.id !== undefined,
      ...(feature.name !== undefined ? { name: feature.name } : {}),
      ...(kind !== undefined ? { class: kind } : {}),
      ...(feature.height !== undefined ? { height: feature.height } : {}),
      ...(feature.levels !== undefined ? { levels: feature.levels } : {}),
      ...(tags !== undefined ? { tags } : {}),
      area,
      ...(use !== undefined ? { use } : {}),
      outlines: feature.polygons.map((polygon) =>
        polygon.outer.map((point): [number, number] => [point[0], point[1]]),
      ),
      bounds: box,
    });
  }
  return out;
}

import {
  clipTerrainPolygonToTile,
  deriveTerrainSemanticTilePacket,
  subtractTerrainPolygon,
  type TerrainPyramidTileLayerContext,
  type TerrainSemanticTileRenderer,
} from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  isDegenerateRing,
  landcoverAppearance,
  pointInPolygon,
  polygonBounds,
  type TerrainLandcoverFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import {
  isStructureViewingDateInRange,
  isStructureViewingDateRange,
} from '@bendyline/molen-worldgen-earth/kernel';

type LandcoverPatch = {
  id: string;
  /** When set, show only for an explicit viewing date in [validFrom, validUntil). */
  validFrom?: string;
  validUntil?: string;
  cover: string;
  outline: TerrainSemanticRing;
  overlapClasses?: readonly string[];
  /**
   * The patch is bare rock, and its cliffs keep this color: `broken` into blocks and ledges, or
   * `smooth` like a granite dome. Otherwise ground too steep to hold soil shows the app's
   * ordinary grey broken rock.
   */
  rock?: 'broken' | 'smooth';
  /** `crisp` ends the cover on its outline: a parterre or a court, not a meadow. */
  edge?: 'crisp';
  vegetation?: { kind: 'wood' | 'authored' } | { kind: 'orchard'; crop: string; rowAngle: number };
  /** Named trees already drawn by authored geometry inside the patch. */
  suppressTreeIds?: readonly (number | string)[];
};

type NativeLandcoverPalette = {
  id: string;
  featureId: number | string;
  class: string;
  /** [west, south, east, north] in WGS84. */
  bounds: readonly [number, number, number, number];
  color: string;
  detail?: readonly [number, number];
};

export type EarthLandcoverPatches = {
  colors: Readonly<Record<string, string>>;
  patches: readonly LandcoverPatch[];
  nativePalettes?: readonly NativeLandcoverPalette[];
};

const label = /^[a-z][a-z0-9_-]*$/;
const color = /^#[0-9a-f]{6}$/i;

/**
 * The smallest share of a tile's side a patch must span to be laid on it. A tile is drawn a few
 * hundred pixels across before a finer one takes its place, so a patch under a thousandth of
 * its side is less than a pixel there. The coarsest ground tile covers the whole planet: every
 * patch in the catalog overlaps it, and each one, tens of meters across and anywhere on Earth,
 * was clipped out of that tile's thousand world-scale cover polygons one by one. That was 2 GB
 * of garbage on the page's thread whenever a view arrived, wherever it arrived.
 */
const SMALLEST_SHARE_OF_TILE = 1 / 1024;

function validClippedPolygons(
  polygons: readonly TerrainSemanticPolygon[],
): TerrainSemanticPolygon[] {
  return polygons.flatMap(({ outer, holes }) => {
    if (isDegenerateRing(outer)) return [];
    const inner = holes?.filter((ring) => !isDegenerateRing(ring));
    return [{ outer, ...(inner?.length ? { holes: inner } : {}) }];
  });
}

/** The ground detail of bare rock, and the appearance steep ground takes its color from. */
const ROCK_DETAIL: Readonly<Record<'broken' | 'smooth', readonly [number, number]>> = {
  broken: [-0.8, 0],
  smooth: [-0.12, 0],
};
const STEEP_APPEARANCE = 'bare_rock';

/**
 * How far a patch is kept past a tile's edge, in meters plus a share of the tile: more than the
 * width land cover softens its boundaries over, so a patch does not fade out along the tile edge
 * that crosses it.
 */
const EDGE_METERS = 12;
const EDGE_SHARE = 1 / 32;

/** Whether any of a clipped area lies in the tile, not only in the margin kept around it. */
function reachesTile(polygon: TerrainSemanticPolygon): boolean {
  const [left, top, right, bottom] = polygonBounds(polygon);
  return left < 1 - 1e-9 && top < 1 - 1e-9 && right > 1e-9 && bottom > 1e-9;
}

/** Whether a patch covers this feature: cover it names, and any cover only read from imagery. */
function replaces(feature: TerrainLandcoverFeature, named: ReadonlySet<string>): boolean {
  return feature.evidence === 'classified' || named.has(feature.subclass ?? feature.class);
}

function readNativePalettes(value: unknown, ids: Set<string>): readonly NativeLandcoverPalette[] {
  if (!Array.isArray(value)) throw new Error('Invalid native landcover palette list');
  return value.map((entry: unknown): NativeLandcoverPalette => {
    const record = entry as Partial<NativeLandcoverPalette> | null;
    const { id, featureId, class: classification, bounds, color: albedo, detail } = record ?? {};
    if (
      typeof id !== 'string' ||
      !label.test(id) ||
      ids.has(id) ||
      !(
        (typeof featureId === 'number' && Number.isSafeInteger(featureId) && featureId >= 0) ||
        (typeof featureId === 'string' &&
          featureId.length > 0 &&
          featureId.length <= 128 &&
          featureId.trim() === featureId)
      ) ||
      typeof classification !== 'string' ||
      !label.test(classification) ||
      typeof albedo !== 'string' ||
      !color.test(albedo) ||
      bounds === undefined ||
      !Array.isArray(bounds) ||
      bounds.length !== 4 ||
      !bounds.every(Number.isFinite) ||
      bounds[0] < -180 ||
      bounds[2] > 180 ||
      bounds[1] < -85.05112878 ||
      bounds[3] > 85.05112878 ||
      bounds[0] >= bounds[2] ||
      bounds[1] >= bounds[3] ||
      (detail !== undefined &&
        (!Array.isArray(detail) ||
          detail.length !== 2 ||
          !detail.every((weight) => Number.isFinite(weight) && weight >= 0 && weight <= 1)))
    )
      throw new Error(`Invalid or duplicate native landcover palette: ${id}`);
    ids.add(id);
    return {
      id,
      featureId,
      class: classification,
      bounds,
      color: albedo,
      ...(detail === undefined ? {} : { detail }),
    };
  });
}

export function readEarthLandcoverPatches(value: unknown): EarthLandcoverPatches {
  const doc = value as {
    format?: unknown;
    colors?: unknown;
    patches?: unknown;
    nativePalettes?: unknown;
  } | null;
  if (
    doc?.format !== 'molen/earth-landcover-patches@1' ||
    !doc.colors ||
    typeof doc.colors !== 'object' ||
    Array.isArray(doc.colors) ||
    !Array.isArray(doc.patches)
  )
    throw new Error('Invalid Earth landcover patch catalog');

  const colors = Object.fromEntries(
    Object.entries(doc.colors).map(([name, value]) => {
      if (!label.test(name) || typeof value !== 'string' || !color.test(value))
        throw new Error(`Invalid Earth landcover color ${name}`);
      return [name, value];
    }),
  );
  const ids = new Set<string>();
  const patches = doc.patches.map((entry: unknown): LandcoverPatch => {
    const patch = entry as Partial<LandcoverPatch> | null;
    const vegetation = patch?.vegetation;
    const treeIds = patch?.suppressTreeIds;
    if (
      !patch ||
      typeof patch.id !== 'string' ||
      !label.test(patch.id) ||
      ids.has(patch.id) ||
      ((patch.validFrom !== undefined || patch.validUntil !== undefined) &&
        !isStructureViewingDateRange(patch.validFrom, patch.validUntil)) ||
      typeof patch.cover !== 'string' ||
      !Object.hasOwn(colors, patch.cover) ||
      (patch.overlapClasses !== undefined &&
        (!Array.isArray(patch.overlapClasses) ||
          !patch.overlapClasses.every((name) => typeof name === 'string' && label.test(name)))) ||
      (patch.edge !== undefined && patch.edge !== 'crisp') ||
      (treeIds !== undefined &&
        (vegetation?.kind !== 'authored' ||
          !Array.isArray(treeIds) ||
          !treeIds.every(
            (id) =>
              (typeof id === 'number' && Number.isSafeInteger(id) && id >= 0) ||
              (typeof id === 'string' && id.length > 0 && id.trim() === id),
          ))) ||
      (patch.rock !== undefined && patch.rock !== 'broken' && patch.rock !== 'smooth') ||
      (vegetation !== undefined &&
        vegetation?.kind !== 'wood' &&
        vegetation?.kind !== 'authored' &&
        !(
          vegetation?.kind === 'orchard' &&
          typeof vegetation.crop === 'string' &&
          label.test(vegetation.crop) &&
          Number.isFinite(vegetation.rowAngle) &&
          vegetation.rowAngle >= 0 &&
          vegetation.rowAngle < 180
        )) ||
      !Array.isArray(patch.outline) ||
      patch.outline.length > 512 ||
      patch.outline.some(
        (point) =>
          !Array.isArray(point) ||
          point.length !== 2 ||
          !point.every(Number.isFinite) ||
          Math.abs(point[0]) > 180 ||
          Math.abs(point[1]) > 85.05112878,
      ) ||
      isDegenerateRing(patch.outline)
    )
      throw new Error(`Invalid or duplicate Earth landcover patch: ${patch?.id}`);
    ids.add(patch.id);
    return {
      id: patch.id,
      cover: patch.cover,
      outline: patch.outline,
      ...(patch.validFrom === undefined || patch.validUntil === undefined
        ? {}
        : { validFrom: patch.validFrom, validUntil: patch.validUntil }),
      ...(patch.overlapClasses === undefined ? {} : { overlapClasses: patch.overlapClasses }),
      ...(patch.rock === undefined ? {} : { rock: patch.rock }),
      ...(patch.edge === undefined ? {} : { edge: patch.edge }),
      ...(vegetation === undefined ? {} : { vegetation }),
      ...(treeIds === undefined ? {} : { suppressTreeIds: treeIds }),
    };
  });
  return {
    colors,
    patches,
    ...(doc.nativePalettes === undefined
      ? {}
      : { nativePalettes: readNativePalettes(doc.nativePalettes, ids) }),
  };
}

/**
 * A style's land-cover colors, for everywhere and for each of its biomes, with the reviewed
 * patches' own colors under both: a biome's palette stands in place of the style's, so a patch
 * in a desert lost its color to one that only the other palette knew.
 */
export function earthLandcoverPalettes(
  patches: Pick<EarthLandcoverPatches, 'colors'> | undefined,
  style:
    | {
        landcover?: Readonly<Record<string, string>>;
        landcoverByBiome?: ReadonlyArray<{
          biomes: readonly number[];
          landcover: Readonly<Record<string, string>>;
        }>;
      }
    | undefined,
): {
  landcoverColors?: Readonly<Record<string, string>>;
  landcoverColorsByBiome?: ReadonlyArray<{
    biomes: readonly number[];
    colors: Readonly<Record<string, string>>;
  }>;
} {
  const landcoverColors = patches ? { ...patches.colors, ...style?.landcover } : style?.landcover;
  return {
    ...(landcoverColors === undefined ? {} : { landcoverColors }),
    ...(style?.landcoverByBiome === undefined
      ? {}
      : {
          landcoverColorsByBiome: style.landcoverByBiome.map(({ biomes, landcover }) => ({
            biomes,
            colors: { ...patches?.colors, ...landcover },
          })),
        }),
  };
}

/**
 * Fill missing or explicitly named cover within the reviewed outline. Keep other mapped cover
 * and water visible through cutouts in the patch. Imagery-classified cover (`evidence:
 * 'classified'`) is a guess on a coarse grid that lies under everything mapped, so a reviewed
 * patch replaces it: otherwise one "grassland" cell hides the red of a mapped sandstone dome.
 */
export function withEarthLandcoverPatches(
  renderer: TerrainSemanticTileRenderer,
  catalog: EarthLandcoverPatches | undefined,
  metersPerUnit: number,
  layer: 'landcover' | 'features' = 'landcover',
  viewingDate?: string,
): TerrainSemanticTileRenderer {
  const patches = (catalog?.patches ?? [])
    .filter(
      ({ validFrom, validUntil }) =>
        (validFrom === undefined && validUntil === undefined) ||
        isStructureViewingDateInRange(viewingDate, validFrom, validUntil),
    )
    .filter(({ vegetation }) => layer === 'landcover' || vegetation !== undefined)
    .map(({ id, cover, outline, overlapClasses, rock, edge, vegetation, suppressTreeIds }) => {
      const ring = outline.map(([lon, lat]) => wgs84ToWorld(metersPerUnit, lon, lat));
      return {
        id: `earth-cover:${id}`,
        cover,
        overlap: new Set(overlapClasses),
        rock,
        edge,
        vegetation,
        treeIds: layer === 'landcover' && suppressTreeIds?.length ? new Set(suppressTreeIds) : null,
        anchor: outline[0],
        ring,
        bounds: polygonBounds({ outer: ring }),
      };
    });
  const nativePalettes =
    layer === 'landcover'
      ? (catalog?.nativePalettes ?? []).map(({ bounds: [w, s, e, n], ...palette }) => ({
          ...palette,
          bounds: [
            ...wgs84ToWorld(metersPerUnit, w, n),
            ...wgs84ToWorld(metersPerUnit, e, s),
          ] as const,
        }))
      : [];
  if (!patches.length && !nativePalettes.length) return renderer;

  const apply = (tile: TerrainSemanticTile, context: TerrainPyramidTileLayerContext) => {
    const [x, z] = context.origin;
    const size = context.tileSize;
    const extra: TerrainLandcoverFeature[] = [];
    let landcover = tile.landcover;
    let pois = tile.pois;
    for (const {
      id,
      cover,
      overlap,
      rock,
      edge,
      vegetation,
      treeIds,
      anchor,
      ring,
      bounds: [left, top, right, bottom],
    } of patches) {
      if (right <= x || left >= x + size || bottom <= z || top >= z + size) continue;
      // The feature layer still receives the original POI. Omit only its duplicate outdoor tree.
      if (treeIds && pois) {
        const footprint = { outer: ring };
        const filtered = pois.filter(
          (poi) =>
            poi.class !== 'tree' ||
            poi.id === undefined ||
            !treeIds.has(poi.id) ||
            !pointInPolygon([x + poi.point[0] * size, z + poi.point[1] * size], footprint),
        );
        if (filtered.length !== pois.length) pois = filtered;
      }
      // Too small to show on a tile this coarse (see SMALLEST_SHARE_OF_TILE).
      if (Math.max(right - left, bottom - top) < size * SMALLEST_SHARE_OF_TILE) continue;
      let polygons: TerrainSemanticPolygon[] = clipTerrainPolygonToTile(
        { outer: ring.map(([px, pz]) => [(px - x) / size, (pz - z) / size]) },
        EDGE_METERS / size + EDGE_SHARE,
      );
      if (!polygons.length) continue;
      for (const feature of tile.landcover) {
        if (feature.class === 'park' && (!feature.subclass || feature.subclass === 'park'))
          continue;
        if (replaces(feature, overlap)) continue;
        for (const cover of feature.polygons)
          polygons = polygons.flatMap((polygon) => subtractTerrainPolygon(polygon, cover));
      }
      for (const feature of tile.water) {
        for (const water of feature.polygons ?? [])
          polygons = polygons.flatMap((polygon) => subtractTerrainPolygon(polygon, water));
      }
      // Native vector outlines can share a boundary with the patch to within rounding error.
      polygons = validClippedPolygons(polygons).filter(reachesTile);
      if (!polygons.length) continue;
      const color = catalog?.colors[cover];
      extra.push({
        id,
        class: vegetation?.kind === 'authored' ? 'barren' : (vegetation?.kind ?? 'barren'),
        subclass: cover,
        evidence: 'reviewed',
        polygons,
        ...(rock === undefined || color === undefined
          ? {}
          : {
              landcoverPaletteAreas: [
                {
                  bounds: [left, top, right, bottom] as const,
                  colors: { [cover]: color, [STEEP_APPEARANCE]: color },
                  detail: { [cover]: ROCK_DETAIL[rock], [STEEP_APPEARANCE]: ROCK_DETAIL[rock] },
                },
              ],
            }),
        ...(edge === undefined ? {} : { edge }),
        ...(vegetation?.kind === 'orchard'
          ? {
              crop: vegetation.crop,
              agriculture: {
                fieldId: id,
                source: 'earth-landcover-patches',
                rowAngle: vegetation.rowAngle,
                anchor,
                ...(color === undefined ? {} : { color }),
              },
            }
          : {}),
      });
      if (vegetation) {
        landcover = landcover.flatMap((feature) => {
          if (!replaces(feature, overlap)) return [feature];
          const remaining = validClippedPolygons(
            polygons.reduce(
              (parts, crop) => parts.flatMap((part) => subtractTerrainPolygon(part, crop)),
              feature.polygons,
            ),
          );
          return remaining.length ? [{ ...feature, polygons: remaining }] : [];
        });
      }
    }
    // Annotate matching features after polygon edits. The landcover painter consumes this
    // metadata. Classification, vegetation, feature order and all original geometry stay intact.
    const localPalettes = nativePalettes.filter(
      ({ bounds: [left, top, right, bottom] }) =>
        right > x && left < x + size && bottom > z && top < z + size,
    );
    let painted = false;
    if (localPalettes.length) {
      landcover = landcover.map((feature) => {
        const palettes = localPalettes.filter(
          (palette) => palette.featureId === feature.id && palette.class === feature.class,
        );
        if (!palettes.length) return feature;
        painted = true;
        const appearance = landcoverAppearance(feature);
        return {
          ...feature,
          landcoverPaletteAreas: [
            ...palettes.map(({ bounds, color, detail }) => ({
              bounds,
              colors: { [appearance]: color },
              ...(detail === undefined ? {} : { detail: { [appearance]: detail } }),
            })),
            ...(feature.landcoverPaletteAreas ?? []),
          ],
        };
      });
    }
    if (!extra.length && !painted && pois === tile.pois) return tile;
    const edited = {
      ...tile,
      landcover: extra.length ? [...landcover, ...extra] : landcover,
      ...(pois !== tile.pois ? { pois } : {}),
    };
    deriveTerrainSemanticTilePacket(tile, edited);
    return edited;
  };

  return {
    createTile: (tile, context) => renderer.createTile(apply(tile, context), context),
    createEmptyTile(context) {
      const empty = createEmptyTerrainSemanticTile();
      const edited = apply(empty, context);
      return edited === empty
        ? renderer.createEmptyTile?.(context)
        : renderer.createTile(edited, context);
    },
    disposeTile: (object) => renderer.disposeTile?.(object),
  };
}

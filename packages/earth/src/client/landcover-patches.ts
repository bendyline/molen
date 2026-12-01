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
  polygonBounds,
  type TerrainLandcoverFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';

type LandcoverPatch = {
  id: string;
  cover: string;
  outline: TerrainSemanticRing;
  overlapClasses?: readonly string[];
};

export type EarthLandcoverPatches = {
  colors: Readonly<Record<string, string>>;
  patches: readonly LandcoverPatch[];
};

const label = /^[a-z][a-z0-9_-]*$/;
const color = /^#[0-9a-f]{6}$/i;

export function readEarthLandcoverPatches(value: unknown): EarthLandcoverPatches {
  const doc = value as { format?: unknown; colors?: unknown; patches?: unknown } | null;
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
    if (
      !patch ||
      typeof patch.id !== 'string' ||
      !label.test(patch.id) ||
      ids.has(patch.id) ||
      typeof patch.cover !== 'string' ||
      !Object.hasOwn(colors, patch.cover) ||
      (patch.overlapClasses !== undefined &&
        (!Array.isArray(patch.overlapClasses) ||
          !patch.overlapClasses.every((name) => typeof name === 'string' && label.test(name)))) ||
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
      ...(patch.overlapClasses === undefined ? {} : { overlapClasses: patch.overlapClasses }),
    };
  });
  return { colors, patches };
}

/**
 * Fill missing or explicitly named cover within the reviewed outline. Keep other mapped cover
 * and water visible through cutouts in the patch.
 */
export function withEarthLandcoverPatches(
  renderer: TerrainSemanticTileRenderer,
  catalog: EarthLandcoverPatches | undefined,
  metersPerUnit: number,
): TerrainSemanticTileRenderer {
  if (!catalog?.patches.length) return renderer;
  const patches = catalog.patches.map(({ id, cover, outline, overlapClasses }) => {
    const ring = outline.map(([lon, lat]) => wgs84ToWorld(metersPerUnit, lon, lat));
    return {
      id,
      cover,
      overlap: new Set(overlapClasses),
      ring,
      bounds: polygonBounds({ outer: ring }),
    };
  });

  const apply = (tile: TerrainSemanticTile, context: TerrainPyramidTileLayerContext) => {
    const [x, z] = context.origin;
    const size = context.tileSize;
    const extra: TerrainLandcoverFeature[] = [];
    for (const {
      id,
      cover,
      overlap,
      ring,
      bounds: [left, top, right, bottom],
    } of patches) {
      if (right <= x || left >= x + size || bottom <= z || top >= z + size) continue;
      let polygons: TerrainSemanticPolygon[] = clipTerrainPolygonToTile({
        outer: ring.map(([px, pz]) => [(px - x) / size, (pz - z) / size]),
      });
      if (!polygons.length) continue;
      for (const feature of tile.landcover) {
        if (feature.class === 'park' && (!feature.subclass || feature.subclass === 'park'))
          continue;
        if (overlap.has(feature.subclass ?? feature.class)) continue;
        for (const cover of feature.polygons)
          polygons = polygons.flatMap((polygon) => subtractTerrainPolygon(polygon, cover));
      }
      for (const feature of tile.water) {
        for (const water of feature.polygons ?? [])
          polygons = polygons.flatMap((polygon) => subtractTerrainPolygon(polygon, water));
      }
      if (polygons.length)
        extra.push({ id: `earth-cover:${id}`, class: 'barren', subclass: cover, polygons });
    }
    if (!extra.length) return tile;
    const edited = { ...tile, landcover: [...tile.landcover, ...extra] };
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

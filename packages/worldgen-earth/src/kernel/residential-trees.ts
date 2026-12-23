/** Inferred yard canopy from homes, independent of whether building meshes are requested. */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  clipPolygonToBox,
  polygonArea,
  polygonBounds,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  analyzeFootprint,
  aspectSeed,
  type BuildingRequest,
  buildingMetrics,
  buildingSeedString,
  hashString,
  ringCentroid,
  type ScatterPolygon,
  selectStyle,
  unit01,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import polygonClipping, { type Polygon } from 'polygon-clipping';
import { identityFor } from './building-identity';
import { urbanGroundPaved } from './ground-crowns';
import { buildingLabels, contextLabelForPolygon, isPlaceOutline, landcoverLabel } from './labels';
import { isMapOverrideFeature } from './map-override-tags';
import { regionScatterId, regionStyleRules } from './region';
import type { SemanticAdapterOptions, TileGeometry } from './semantic-adapter';
import { buildingClipBuffer, PROTOMAPS_TILE_BUFFER } from './tile-edges';

const HOMES = new Set([
  'house',
  'detached',
  'semidetached',
  'residential',
  'bungalow',
  'cabin',
  'terrace',
  'townhouse',
  'townhouses',
  'farmhouse',
]);
// Everything else is authoritative: forest/park already have scatter; parking, pitches,
// farmland, sand, barren ground, etc. must never be converted into an inferred yard.
const YARD_COVER = new Set(['residential', 'urban_area', 'grass', 'grassland', 'meadow']);
const INFILL_LABEL = 'home_canopy';
/** The most a yard reaches from its home's center along x and z, m. */
const YARD_REACH = 40;
/** The squares protected land is cut to before any yard is cut out of it, m. */
const PROTECTED_CELL = 160;

/**
 * The mapped land no yard may take, in the box round a place: `(x, z, rx, rz)` in meters gives the
 * pieces of it there as rings in meters.
 *
 * Land cover comes as outlines that cross the whole tile with thousands of corners, and cutting a
 * 35 m yard with one costs polygon-clipping all of them: a tile of Washington's suburbs spent 40 s
 * on its yards. Only what lies near a yard can cut it, so an outline is cut once to each square
 * that has a home (with the reach of a yard round it), and each yard sees the piece of that
 * inside its own box. The boxes stand a meter off the yard, so their edges never cut it.
 */
function protectedLandNear(
  tile: TerrainSemanticTile,
  size: number,
): (x: number, z: number, rx: number, rz: number) => Polygon[] {
  const all = tile.landcover
    .filter(
      (feature) =>
        !isPlaceOutline(feature) &&
        !landcoverLabel(feature)
          .split(/\s+/)
          .every((label) => YARD_COVER.has(label)),
    )
    .flatMap((feature) =>
      feature.polygons.map((polygon) => ({ polygon, bounds: polygonBounds(polygon) })),
    );
  type Land = (typeof all)[number];
  const cut = (land: readonly Land[], x: number, z: number, rx: number, rz: number): Land[] => {
    const box = [(x - rx) / size, (z - rz) / size, (x + rx) / size, (z + rz) / size] as const;
    return land
      .filter(
        ({ bounds: b }) => b[0] <= box[2] && b[2] >= box[0] && b[1] <= box[3] && b[3] >= box[1],
      )
      .flatMap(({ polygon }) => clipPolygonToBox(polygon, box))
      .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  };
  const cells = new Map<string, Land[]>();
  const meters = (ring: TerrainSemanticPolygon['outer']): Vec2[] =>
    ring.map(([x, z]) => [x * size, z * size]);
  return (x, z, rx, rz) => {
    const column = Math.floor(x / PROTECTED_CELL);
    const row = Math.floor(z / PROTECTED_CELL);
    const key = `${column}/${row}`;
    let near = cells.get(key);
    if (near === undefined) {
      const half = PROTECTED_CELL / 2 + YARD_REACH + 2;
      near = cut(all, (column + 0.5) * PROTECTED_CELL, (row + 0.5) * PROTECTED_CELL, half, half);
      cells.set(key, near);
    }
    return cut(near, x, z, rx + 1, rz + 1).map(({ polygon }) => [
      meters(polygon.outer),
      ...(polygon.holes ?? []).map(meters),
    ]);
  };
}

export function residentialTreePolygons(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  options: SemanticAdapterOptions,
): ScatterPolygon[] {
  const { atlas, pack } = options;
  if (atlas === undefined || tile.buildingsGeneralized) return [];
  const toMeters = (ring: readonly Vec2[]): Vec2[] =>
    ring.map(([x, z]) => [x * geom.size, z * geom.size]);
  const protectedLand = protectedLandNear(tile, geom.size);
  const patches: Array<{ identity: string; polygons: ScatterPolygon[] }> = [];
  const seen = new Set<string>();
  // On ground no map polygon covers, a guessed yard is as open as that ground is painted: where
  // the land cover paves it over (a dense block, or a port's or freight yard's ground that
  // built-up evidence sees built), the yard's canopy thins with it. A container terminal's
  // gatehouses and offices otherwise stood in garden trees. Mapped land use keeps its yards.
  const paved = urbanGroundPaved(tile, geom);
  const buffer = buildingClipBuffer(tile, geom.level, options.buffer ?? PROTOMAPS_TILE_BUFFER);
  for (const feature of tile.buildings) {
    if (
      // A host's building (a map override) stands on ground its owner laid out: no yard is guessed.
      isMapOverrideFeature(feature) ||
      feature.class === 'building_part' ||
      (feature.minHeight ?? 0) > 0 ||
      (feature.levels ?? 0) > 3 ||
      (feature.height ?? 0) > 14
    )
      continue;
    const labels = buildingLabels(feature);
    const explicitHome = HOMES.has(labels[0] ?? '');
    if (!explicitHome && !labels.every((label) => label === 'building')) continue;
    for (const [index, polygon] of feature.polygons.entries()) {
      const area = polygonArea(polygon) * geom.size ** 2;
      if (area < 45 || area > 700) continue;
      // A source cut at its buffer has no trustworthy complete home footprint/seed anchor.
      if (
        polygon.outer.some(
          ([x, z]) =>
            x <= -buffer + 1 / 8192 ||
            x >= 1 + buffer - 1 / 8192 ||
            z <= -buffer + 1 / 8192 ||
            z >= 1 + buffer - 1 / 8192,
        )
      )
        continue;
      const center = ringCentroid(polygon.outer);
      const context = contextLabelForPolygon(polygon, center, tile.landcover);
      if (!explicitHome && context !== undefined && !YARD_COVER.has(context)) continue;
      const region = options.regions?.resolve(
        geom.originX + center[0] * geom.size,
        geom.originZ + center[1] * geom.size,
      );
      const fill = region?.bindings.treeFillFactor ?? atlas.default.treeFillFactor ?? 0;
      if (fill <= 0) continue;
      const scatterId = regionScatterId(atlas, region) ?? pack.root.defaults.scatter;
      const regional = options.environment?.at(
        geom.originX + center[0] * geom.size,
        geom.originZ + center[1] * geom.size,
      );
      const scatter =
        options.environment?.hasEcology === true
          ? regional?.scatter
          : scatterId === undefined
            ? undefined
            : pack.scatters[scatterId];
      // A custom scatter pack opts into inferred canopy with this dedicated label.
      const rule = scatter?.rules.find((entry) => entry.classes.includes(INFILL_LABEL));
      if (rule === undefined) continue;
      const outline = toMeters(polygon.outer);
      const identity = identityFor(feature, index, outline, geom);
      if (seen.has(identity)) continue;
      seen.add(identity);
      const request: BuildingRequest = {
        identity,
        labels,
        outline,
        ...(context !== undefined ? { context } : {}),
        ...(feature.height !== undefined ? { height: feature.height } : {}),
        ...(feature.levels !== undefined ? { levels: feature.levels } : {}),
      };
      const analysis = analyzeFootprint(outline, (polygon.holes ?? []).map(toMeters));
      const styleId = selectStyle(
        [
          ...(regional?.buildings ?? []),
          ...regionStyleRules(atlas, region),
          ...pack.root.defaults.rules,
        ],
        buildingMetrics(request, analysis),
        pack.root.defaults.style,
        identity,
      ).style;
      const style = pack.archstyles[styleId];
      if (style === undefined) continue;
      const seed =
        options.environment?.hasEcology === true && scatter !== undefined
          ? hashString(`wg1|yard|${scatter.id}@${scatter.version}|${identity}`)
          : aspectSeed(buildingSeedString(pack.root, style, identity), 'yard-trees');
      const [minX, minZ, maxX, maxZ] = polygonBounds({ outer: outline });
      const cx = center[0] * geom.size,
        cz = center[1] * geom.size;
      const open = context === undefined ? 1 - paved(cx, cz) : 1;
      if (open <= 0) continue;
      // A bounded, irregular patch reaches roughly 18–26 m beyond the home, not its whole block.
      const reach = 18 + unit01(seed, 0) * 8;
      const rx = Math.min(YARD_REACH, (maxX - minX) / 2 + reach);
      const rz = Math.min(YARD_REACH, (maxZ - minZ) / 2 + reach);
      const ring = Array.from({ length: 16 }, (_, i): Vec2 => {
        const angle = (i * dmath.TAU) / 16;
        const r = 0.85 + unit01(seed, i + 2) * 0.15;
        return [cx + dmath.cos(angle) * rx * r, cz + dmath.sin(angle) * rz * r];
      });
      const cuts = protectedLand(cx, cz, rx, rz);
      try {
        const shapes = cuts.length === 0 ? [[ring]] : polygonClipping.difference([ring], ...cuts);
        patches.push({
          identity,
          polygons: shapes.map(
            (shape): ScatterPolygon => ({
              label: INFILL_LABEL,
              // Scatter's alone: the ground beneath keeps its own class and crowns.
              ground: false,
              ring: shape[0] as Vec2[],
              holes: shape.slice(1),
              density: fill * (0.7 + 0.3 * unit01(seed, 1)) * open,
              seed,
            }),
          ),
        });
      } catch {
        // Malformed source landcover should suppress inferred planting, not overwrite it.
      }
    }
  }
  // One owner per shared grid cell even when yards overlap, independent of source order.
  patches.sort((a, b) => (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0));
  return patches.flatMap((patch) => patch.polygons);
}

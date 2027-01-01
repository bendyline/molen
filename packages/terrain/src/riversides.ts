/**
 * The ground beside rivers, canals, ditches and lakes: the rough strip a farmer leaves between the
 * field and the water.
 *
 * Mapped fields and meadows run to the water's edge, and a crop drawn so stands in the river. Real
 * banks are steep, wet and out of a plow's reach: they grow tall grass, sedge and reeds, with
 * willow and bramble scrub in stretches. Farming rules keep them so: the European Union's
 * conditionality (GAEC 4) asks at least 3 m along every watercourse, France 5 m, and a bank's own
 * slope adds to it along a river.
 *
 * The strip is land cover of class `riverbank`, whose finer class says what grows on a stretch:
 * `grassland` or `scrub`. Both are the region's own, so a bank in Castile is dry grass and one in a
 * rainforest country green, and the painter, the grass and the shrubs all read it. It crosses
 * farmland, grazing land and unmapped ground (`BANKS_OVER`), out to the mapped field's edge
 * (side-strips.ts). Woods, marsh and heath already run to the water as they should, and a park's
 * lawn, a quay and a town's waterfront stay as they are, as do the sea's shores and made water
 * (pools, docks, fountains).
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: side-strips.ts (the strips' geometry), roadsides.ts (the same beside roads),
 * water-shoreline.ts (the bank's face and its color, between this and the water).
 */
import { TERRAIN_RIVERBANK_CLASS } from './landcover-appearance';
import { terrainLinePath } from './line-path';
import { ringSignedArea } from './polygon';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import type {
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainWaterFeature,
} from './semantic-types';
import { waterwayWidth } from './semantic-widths';
import {
  countryGround,
  type SideGroundReader,
  scattered,
  sideReach,
  sideStrips,
  stripsKey,
} from './side-strips';

/** World units (m) from the water's edge to the field, by the water's finer class or class. */
export const TERRAIN_RIVERSIDES: Readonly<Record<string, number>> = {
  river: 8,
  riverbank: 8,
  oxbow: 8,
  stream: 4,
  brook: 4,
  canal: 4,
  ditch: 2,
  drain: 2,
  lake: 5,
  reservoir: 5,
  pond: 3,
};

/** Ground a bank is cut out of, by the appearance it is painted with. */
const BANKS_OVER: ReadonlySet<string> = new Set([
  'open_ground',
  'farmland',
  'crop',
  'orchard',
  'vineyard',
  'grassland',
  'meadow',
  'greenfield',
]);

/** Scrub grows in stretches this long (world units), on this share of the banks of each water. */
const STRETCH = 48;
const SCRUB_SHARE: Readonly<Record<string, number>> = {
  river: 0.45,
  riverbank: 0.45,
  oxbow: 0.45,
  stream: 0.45,
  brook: 0.45,
  lake: 0.3,
  pond: 0.3,
};

function kindOf({ class: kind, subclass }: TerrainWaterFeature): string | undefined {
  for (const name of [subclass, kind])
    if (name !== undefined && Object.hasOwn(TERRAIN_RIVERSIDES, name)) return name;
  return undefined;
}

/** The stretches of a ring that are shore: what runs along a tile's edge is only where it was cut. */
function shores(ring: readonly TerrainSemanticPoint[]): TerrainSemanticPoint[][] {
  const cut = (a: TerrainSemanticPoint, b: TerrainSemanticPoint): boolean =>
    [0, 1].some((axis) => {
      const from = a[axis] as number,
        to = b[axis] as number;
      return Math.abs(from - to) < 1e-6 && (from <= 1e-4 || from >= 1 - 1e-4);
    });
  const lines: TerrainSemanticPoint[][] = [];
  let line: TerrainSemanticPoint[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] as TerrainSemanticPoint;
    const b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
    if (cut(a, b)) {
      if (line.length > 1) lines.push(line);
      line = [];
      continue;
    }
    if (line.length === 0) line.push(a);
    line.push(b);
  }
  if (line.length > 1) lines.push(line);
  return lines;
}

/** The banks of `tile`'s water by what grows on them, normalized to it. */
export function terrainRiversidePolygons(
  tile: TerrainSemanticTile,
  { tileSize }: { tileSize: number },
): { grassland: TerrainSemanticPolygon[]; scrub: TerrainSemanticPolygon[] } {
  const banks = {
    grassland: [] as TerrainSemanticPolygon[],
    scrub: [] as TerrainSemanticPolygon[],
  };
  let at: SideGroundReader | undefined;
  for (const feature of tile.water) {
    const kind = kindOf(feature);
    if (kind === undefined) continue;
    at ??= countryGround(tile, tileSize, BANKS_OVER)(false);
    const ground = at;
    const width = TERRAIN_RIVERSIDES[kind] as number;
    const scrub = SCRUB_SHARE[kind] ?? 0;
    const lay = (
      line: readonly TerrainSemanticPoint[],
      edge: number,
      sides?: readonly number[],
    ): void => {
      const path = terrainLinePath(line as TerrainSemanticPoint[], tileSize);
      for (const polygon of sideStrips(path, tileSize, {
        edge,
        reach: (distance, side) => sideReach(ground, path, distance, side, edge, width),
        ...(sides !== undefined ? { sides } : {}),
      }))
        banks.grassland.push(polygon);
      if (scrub === 0) return;
      // Scrub stands on the strip's outer bank side, over the grass, in stretches of its own.
      for (const polygon of sideStrips(path, tileSize, {
        edge,
        reach: (distance, side) => {
          const [x, z] = path.points[0] as TerrainSemanticPoint;
          const stretch = Math.floor(distance / STRETCH) * STRETCH;
          return scattered(x + stretch, z + side * 977) < scrub
            ? sideReach(ground, path, distance, side, edge, width)
            : 0;
        },
        ...(sides !== undefined ? { sides } : {}),
      }))
        banks.scrub.push(polygon);
    };
    for (const line of feature.lines ?? []) lay(line, waterwayWidth(kind, feature.width) / 2);
    for (const { outer, holes } of feature.polygons ?? [])
      for (const [ring, land] of [
        [outer, -1],
        ...(holes ?? []).map((hole) => [hole, 1] as const),
      ] as const)
        for (const line of shores(ring)) lay(line, 0, [land * Math.sign(ringSignedArea(ring))]);
  }
  return banks;
}

/**
 * The tile with the banks of its inland water as land cover of their own (see the module comment).
 * Returns the tile itself when it has none; keeps its packet and content hash, with the edit.
 */
export function withTerrainRiversides(
  tile: TerrainSemanticTile,
  frame: { tileSize: number },
): TerrainSemanticTile {
  if (!tile.water.some((feature) => kindOf(feature) !== undefined)) return tile;
  const { grassland, scrub } = terrainRiversidePolygons(tile, frame);
  if (grassland.length === 0) return tile;
  const derived: TerrainSemanticTile = {
    ...tile,
    landcover: [
      ...tile.landcover,
      { class: TERRAIN_RIVERBANK_CLASS, subclass: 'grassland', polygons: grassland },
      ...(scrub.length > 0
        ? [{ class: TERRAIN_RIVERBANK_CLASS, subclass: 'scrub', polygons: scrub }]
        : []),
    ],
  };
  deriveTerrainSemanticTileContentHash(
    tile,
    derived,
    `riversides@1:${frame.tileSize}:${stripsKey([...grassland, ...scrub])}`,
  );
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}

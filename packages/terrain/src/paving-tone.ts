/**
 * Paving tone: how much lighter or darker one stretch of road or one parking lot is than its
 * style's color.
 *
 * Real paving is never one tone. A street is resurfaced a stretch at a time, so from the air it
 * runs from near-black fresh asphalt (albedo about 0.05) through weathered grey (about 0.12) to
 * pale patched or concrete stretches (about 0.3), and every lot was laid and sealed at its own
 * time. Aerial photographs of Tokyo and Seattle spread their roads over L* 25–70 and 0–80, where
 * one flat road color drew a single peak at L* 40–50: right on average, missing both ends.
 *
 * The tone is a factor in linear light, `2^(stops × s)` with `s` uniform in [-1, 1]: symmetric in
 * stops, so a surface's median (and geometric mean) stays its color while its spread
 * widens. It is world-anchored: a road takes its tone from the cell of a turned lattice (turned
 * `TERRAIN_PAVING_TURN` radians so street grids running north–south or east–west still cross its
 * lines) that its centre line passes through, so the same road in the neighboring tile, or at a
 * coarser level, takes the same tones. Parking lots take one tone each, from their centroid.
 *
 * Roads are resurfaced by class (`TERRAIN_PAVING_CLASSES`, `terrainRoadPavingTone`): a freeway or
 * an arterial is repaved in long contracts and kept to one standard, so it changes tone every
 * kilometre or so and varies little; a side street or a service road is patched a block at a
 * time and varies most. Each named road has tones of its own (seeded by its name or ref), so two
 * streets crossing in one lattice cell differ while each keeps its tone along its length. A single
 * 80 m lattice for every road (December 2026) made each major road change tone every 60–110 m,
 * patchy where real arterials run one tone for blocks (Mike, 2026-12-12).
 *
 * Everything is computed while a tile's surfaces are built (the vertex color and a marking's
 * `beneath`), so the pavement material, either backend, pays nothing per frame.
 *
 * Related: `surface-client.ts` (roads, markings, turning circles and lots call it),
 * `linear-features.ts` (`appendTerrainLineBand`'s `tone` option, `terrainPaintBeneath`),
 * `surface-styles.ts` (`TerrainSurfaceStyle.pavingTone`), and mapped paved land cover, one tone
 * per area (`terrainPavedAreaTone`, painted by `semantic-client.ts`'s land cover painter).
 */

/** Spread of the modern style's paving tone, in stops either way of its color. */
export const TERRAIN_PAVING_TONE = 1;
/**
 * Side of the lattice cells a road takes its tone from when its class is not known, meters (a
 * street's, `TERRAIN_PAVING_CLASSES[5]`).
 */
export const TERRAIN_PAVING_STRETCH = 240;

/**
 * How each class of road is resurfaced, indexed by road importance (freeways 0, trunk to
 * tertiary 1–4, streets 5, service roads 6, the rest 7; `roadImportance` in surface-client.ts):
 * the side of the lattice cells it takes its tones from, meters, the share of the style's
 * spread it varies by, and how much paler than the style's color it is, in stops. A straight road
 * changes tone about every 0.7–1.3 × its stretch. The busier the road the paler: concrete and
 * coarse polished aggregate on freeways, patched and shaded tar on a side street (Tokyo's
 * expressways and avenues read 9 to 13 L* above its streets, Washington's parkways as its streets).
 */
export const TERRAIN_PAVING_CLASSES: readonly {
  readonly stretch: number;
  readonly spread: number;
  readonly lift: number;
}[] = [
  { stretch: 1600, spread: 0.45, lift: 0.3 },
  { stretch: 1000, spread: 0.55, lift: 0.2 },
  { stretch: 900, spread: 0.6, lift: 0.2 },
  { stretch: 650, spread: 0.7, lift: 0.15 },
  { stretch: 450, spread: 0.8, lift: 0.1 },
  { stretch: 240, spread: 1, lift: 0 },
  { stretch: 140, spread: 1, lift: 0 },
  { stretch: 140, spread: 1, lift: 0 },
];
/**
 * A bare concrete bridge deck: how much paler than the style's asphalt it is, in stops, and its
 * share of the style's spread. Where decks are waterproofed and surfaced with the road (most of the
 * world) a bridge is toned as the road it carries; in the United States most are left as cast. In
 * aerial photographs Washington's main-road bridges read L* 73 beside roads of 54 and St. Louis's
 * 87 beside 76, while Tokyo's are 2 off its roads (December 2026).
 */
export const TERRAIN_CONCRETE_DECK: { readonly lift: number; readonly spread: number } = {
  lift: 0.95,
  spread: 0.3,
};
/** The lattice's turn, radians (about 23°), off the north–south and east–west street grids. */
export const TERRAIN_PAVING_TURN = 0.4;
/**
 * A road stretch toned at least this much darker than its road (a factor) is fresh asphalt and
 * drawn one wear grade better kept (fewer cracks and patches, no potholes on a fair road).
 */
export const TERRAIN_PAVING_FRESH = 0.7;

const COS = Math.cos(TERRAIN_PAVING_TURN);
const SIN = Math.sin(TERRAIN_PAVING_TURN);

/** A stable value in [0, 1) for two integers and a salt. */
function cellHash(i: number, j: number, salt: number): number {
  let h =
    Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul(j | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A stable salt for a road's name or ref (FNV-1a); 0 for none. */
export function terrainPavingSalt(key: string | undefined): number {
  if (!key) return 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 0x01000193);
  return h | 0;
}

/** The lattice tone at world X/Z `x`, `z` for cells `stretch` meters across. */
function latticeTone(x: number, z: number, stretch: number, stops: number, salt: number): number {
  if (!(stops > 0) || !(stretch > 0) || !Number.isFinite(x) || !Number.isFinite(z)) return 1;
  const u = Math.floor((x * COS + z * SIN) / stretch);
  const v = Math.floor((z * COS - x * SIN) / stretch);
  return terrainPavingFactor(cellHash(u, v, salt), stops);
}

/** The factor for a value `u` in [0, 1): `2^(stops × (2u − 1))`. */
export function terrainPavingFactor(u: number, stops: number): number {
  return 2 ** (stops * (2 * u - 1));
}

/**
 * Tone of the road stretch whose centre line passes world X/Z `x`, `z`: a linear-light factor
 * over the road's color, between `2^-stops` and `2^stops`. `salt` gives another surface its own
 * tones on the same lattice.
 */
export function terrainPavingTone(x: number, z: number, stops: number, salt = 0): number {
  return latticeTone(x, z, TERRAIN_PAVING_STRETCH, stops, salt);
}

/**
 * Tone of a road of class `importance` (see `TERRAIN_PAVING_CLASSES`) whose centre line passes
 * world X/Z `x`, `z`: the class's lift, stretch and share of `stops`, seeded by the road's name or ref
 * (`key`), so it keeps its tone for that stretch and differs from the street it crosses. On a bare
 * concrete `deck` the lift and spread are `TERRAIN_CONCRETE_DECK`'s.
 */
export function terrainRoadPavingTone(
  x: number,
  z: number,
  stops: number,
  importance: number,
  key?: string,
  deck = false,
): number {
  const row = TERRAIN_PAVING_CLASSES[
    Math.min(TERRAIN_PAVING_CLASSES.length - 1, Math.max(0, importance | 0))
  ] ?? { stretch: TERRAIN_PAVING_STRETCH, spread: 1, lift: 0 };
  // A style without tones (`pavingTone: 0`) is one color for every road.
  if (!(stops > 0)) return 1;
  const { lift, spread } = deck ? TERRAIN_CONCRETE_DECK : row;
  const tone = latticeTone(x, z, row.stretch, stops * spread, 2 ^ terrainPavingSalt(key));
  return tone * 2 ** lift;
}

/**
 * Tone of a paved area (a parking lot) whose centroid lies at world X/Z `x`, `z`: one factor for
 * the whole lot, from the lattice cell its centroid lies in, with tones of its own (not the
 * street's beside it). A lot a tile edge cuts is two polygons, one per tile, and their centroids
 * can fall in different cells: such a lot may change tone at the tile edge.
 */
export function terrainPavingAreaTone(x: number, z: number, stops: number): number {
  return terrainPavingTone(x, z, stops, 1);
}

/**
 * Spread of a mapped paved area's tone (a yard, a works, a school ground, an apron), in stops
 * either way of its class color (see `terrainPavedAreaTone`).
 */
export const TERRAIN_PAVED_AREA_TONE = 0.3;
/**
 * Saturation, in linear light, under which a land cover color is paving and takes its area's whole
 * tone, and from which it takes none: sand, soil, tan rock, warm urban greiges and every green
 * keep their color.
 */
export const TERRAIN_PAVED_CHROMA: readonly [number, number] = [0.12, 0.2];

/**
 * Tone of a mapped land cover area: one linear-light factor for the whole area, between
 * `2^-stops` and `2^stops`, seeded by its map id (`key`) so the pieces a tile edge cuts it into,
 * and the same area at every level, take one tone. An area without an id (unmapped ground,
 * classified cover) takes none (1) and stays even.
 *
 * It replaced a tone the ground shader gave all near-neutral ground, cut into 32 m cells of a
 * warped grid up to 0.7 stops apart: wavy, diagonal patches that no lot was ever paved in (Mike,
 * 2026-12-12). A lot is paved and sealed as a whole, so it changes tone at its edge.
 */
export function terrainPavedAreaTone(
  key: string | number | undefined,
  stops: number = TERRAIN_PAVED_AREA_TONE,
): number {
  if (key === undefined || key === '' || !(stops > 0)) return 1;
  return terrainPavingFactor(cellHash(terrainPavingSalt(String(key)), 0, 3), stops);
}

/**
 * How much of its area's tone a land cover color takes, from its linear-light channels: 1 for
 * near-neutral paving, falling to 0 at `TERRAIN_PAVED_CHROMA[1]` saturation.
 */
export function terrainPavedShare(r: number, g: number, b: number): number {
  const hi = Math.max(r, g, b);
  const saturation = (hi - Math.min(r, g, b)) / Math.max(hi, 0.001);
  const [from, to] = TERRAIN_PAVED_CHROMA;
  const t = Math.min(1, Math.max(0, (saturation - from) / (to - from)));
  return 1 - t * t * (3 - 2 * t);
}

/** How much greener than red a ground color gets, as a share of its brightest channel, before it is grown over. */
const BARE_GREEN = 0.08;

/**
 * How much of a land cover color is ground nothing grows on: 1 for paving, sand and earth, falling
 * to 0 as it turns the green of a lawn. `terrainPavedShare` tells paving alone, by its grey.
 */
export function terrainBareShare(r: number, g: number, b: number): number {
  const t = Math.min(1, Math.max(0, (g - r) / Math.max(r, g, b, 0.001) / BARE_GREEN));
  return Math.max(terrainPavedShare(r, g, b), 1 - t * t * (3 - 2 * t));
}

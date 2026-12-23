/**
 * The flat roof a region lays on a building of a worldwide style.
 *
 * A hotel, an office block, a hospital or a supermarket has one style wherever it stands, with one
 * set of deck colors, while what covers flat roofs differs from place to place: two thirds of
 * Hollywood's are coated white against the sun, one in ten of Antwerp's, and Delhi's are dusty
 * concrete. So the white decks right for Los Angeles stood out of Edinburgh and Macau. The region
 * has already chosen the building a style of its own by the time its use or its business replaces
 * it, and that style's flat covering says what decks are like there: the building keeps the color
 * it would have had.
 *
 * It is handed over as a known color (`BuildingAppearance.known.roof`), like a mapped one, so the
 * building is the same at every level of detail and in its distant stand-in. A color the map gives
 * comes first.
 *
 * Related: semantic-adapter.ts (the caller), building-use.ts and business-identities.ts (which
 * replace the style), content/ecology/source/aerial-palettes.mjs (the measured decks).
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  type ArchMaterialSpec,
  type ArchStyleDoc,
  BUILDING_MATERIAL_MEANS,
  type BuildingRequest,
  hashString,
  parseColor,
  type ResolvedStylePack,
  SHARED_MATERIAL_MEANS,
  unit01,
} from '@bendyline/molen-worldgen/kernel';

const MATERIAL = /^matgraph:molen\.worldgen\.material\./;
/** The covering whose tint is a deck's color; a gravel or tiled roof is what it is anywhere. */
const COATED = 'matgraph:molen.worldgen.material.membrane_coated';

/** What a style covers its flat roofs with, or undefined where it builds none. */
function flatCovering(style: ArchStyleDoc): ArchMaterialSpec | undefined {
  const flat = style.roof.choices.some(({ type, weight }) => type === 'flat' && weight > 0);
  if (!flat) return undefined;
  return style.materials.flatRoof ?? style.materials.roof;
}

const decode = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : dmath.pow((c + 0.055) / 1.055, 2.4);
const encode = (c: number): number =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * dmath.pow(c, 1 / 2.4) - 0.055;

/** The color `tint` shows on `ref`'s texture, `#rrggbb`. */
function shown(tint: string, ref: string): string {
  const name = ref.replace(MATERIAL, '');
  const mean = SHARED_MATERIAL_MEANS[name] ?? BUILDING_MATERIAL_MEANS[name] ?? [1, 1, 1];
  return `#${parseColor(tint)
    .map((channel, i) =>
      Math.round(Math.min(1, encode(decode(channel) * (mean[i] as number))) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** The entry a `roll` in [0, 1) falls on, by weight; `entries` holds at least one. */
function weighted(entries: readonly { color: string; weight: number }[], roll: number): string {
  let left = roll * entries.reduce((sum, { weight }) => sum + weight, 0);
  let color = '#ffffff';
  for (const entry of entries) {
    color = entry.color;
    left -= entry.weight;
    if (left < 0) break;
  }
  return color;
}

/**
 * Give `request`, whose region chose the style `own` before its use or business replaced it, the
 * deck color of that region, where both roof it flat and the map does not say.
 */
export function applyRegionalDeck(
  request: BuildingRequest,
  own: string | undefined,
  styles: ResolvedStylePack['archstyles'],
): void {
  if (own === undefined || request.style === undefined || request.style === own) return;
  if (request.appearance?.known?.roof !== undefined) return;
  if ((request.appearance?.roofType ?? 'flat') !== 'flat') return;
  const style = styles[request.style];
  const region = styles[own];
  if (style === undefined || region === undefined) return;
  // A style that may pitch its roof chose its colors for slopes.
  if (style.roof.choices.some(({ type, weight }) => type !== 'flat' && weight > 0)) return;
  if (!flatCovering(style)?.choices.some(({ ref }) => ref === COATED)) return;
  const covering = flatCovering(region);
  const choice = covering?.choices.find(({ ref }) => MATERIAL.test(ref));
  const palette = choice?.palette ?? covering?.palette;
  const entries = palette === undefined ? undefined : region.palettes[palette]?.entries;
  if (choice === undefined || entries === undefined || entries.length === 0) return;
  const color = weighted(entries, unit01(hashString(`deck|${request.identity}`), 0));
  request.appearance = {
    ...request.appearance,
    known: { ...request.appearance?.known, roof: { color: shown(color, choice.ref) } },
  };
}

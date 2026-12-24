/**
 * Roof tints from roof colors.
 *
 * A family names the color a roof is. What is drawn from above is that color times its material
 * graph's mean, in warm sunlight, on slopes that face away as often as toward it, and until December
 * 2026 it was drawn as written. Read building by building off orthophotos and the World's own frames
 * of the same outlines (about 25,000 mapped buildings: Seattle, St. Louis, Washington, Cape
 * Hatteras, Antwerp, Nara and Tokyo), roofs came out 5 to 8 points yellower than the photographs in
 * every one of them (b* 6 to 9 against -1 to 3), and shingled and slated ones 10 to 30 points of
 * lightness darker (L* 28 to 38 against 45 to 68), a town of near-black gables. So a neutral
 * covering is lifted by what its material loses and cooled by what sunlight adds.
 *
 * Clay tile keeps its hue and is lifted a little: over Venice, which both pictures tile over the same
 * three fifths of, Sentinel-2 reads its roofs at L* 38 to 42 and the World drew them there, where
 * everything else in it stands about nine lighter than its reflectance. Earth and sand decks keep
 * their color as written. `NEUTRAL` is the chroma pigments start at.
 *
 * Flat roofs were the darkest of all beside their photographs. A fifth to a third of the flat
 * roofs of Washington, St. Louis, Nara and Tokyo, and two thirds of Hollywood's, are white
 * (L* 82 to 97 in orthophotos), and nothing the World drew passed 75: the shared membrane texture
 * returns 40% of any tint. Regional roofs are laid in a coated one instead (`membrane_coated`), and
 * `DECK` says how much of its color a deck shows: the share the old texture gave for dark and
 * middling ones, whose readings matched, rising to nearly all of it for a white coating.
 *
 * Related Files:
 * - build-architecture.mjs: tints every regional roof through this
 * - packages/worldgen/src/kernel/distant-look.ts: the materials' measured means
 */
import { fromLab, hexFromLinear, linearFromHex, toLab } from './lab.mjs';

/** L* a covering loses on its way to the picture, by material. */
const LIFT = {
  membrane: 3,
  metal_corrugated: 4,
  metal_standing_seam: 4,
  shingle_asphalt: 13,
  shingle_cedar: 6,
  slate: 11,
  tile_barrel: 9,
  tile_flat: 7,
  tile_pantile: 11,
};
/** L* clay tile is lifted by. */
const CLAY_LIFT = 6;
/** b* that sunlight adds. */
const WARMTH = 5;
/** A slate or a blue-grey shingle stops here: the photographs' own greys reach no bluer in sun. */
const COOLEST = -5;
/** Chroma (a*, b*) from which a color is a pigment, not a grey: earth, clay, painted sheet. */
const NEUTRAL = 11;
/** The coated membrane's mean, and the share of a deck's color that shows: dark, and white. */
const COATED_MEAN = 0.785;
const DECK = { dark: 0.4, light: 0.78, from: 0.42, to: 0.8 };
/** Coverings lifted whatever their color: a brown shingle loses as much as a grey one. */
const ALWAYS = new Set(['shingle_asphalt', 'slate']);
const LIGHTEST = 97;

/** The coated membrane's tint for a deck of `hex`. */
function deckTint(hex) {
  const rgb = linearFromHex(roofTint(hex, 'membrane'));
  const light = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  const pale = Math.min(1, Math.max(0, (light - DECK.from) / (DECK.to - DECK.from)));
  const shows = DECK.dark + (DECK.light - DECK.dark) * pale;
  return hexFromLinear(rgb.map((value) => Math.min(1, (value * shows) / COATED_MEAN)));
}

/** The tint that draws a roof of `hex` over `material`; weighted `[color, weight]` pairs too. */
export function roofTint(color, material) {
  if (Array.isArray(color)) return [roofTint(color[0], material), ...color.slice(1)];
  if (material === 'membrane_coated') return deckTint(color);
  const [l, a, b] = toLab(color);
  const neutral = Math.hypot(a, b) <= NEUTRAL;
  if (!neutral && /^tile_(barrel|pantile)$/.test(material)) return fromLab([l + CLAY_LIFT, a, b]);
  if (!neutral && !ALWAYS.has(material)) return color;
  return fromLab([
    Math.min(LIGHTEST, l + (LIFT[material] ?? 0)),
    a,
    Math.max(b - WARMTH, Math.min(b, COOLEST)),
  ]);
}

export const roofTints = (colors, material) => colors.map((color) => roofTint(color, material));

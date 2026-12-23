/**
 * Leaves, as dark as leaves are. The plants were colored by eye, each against its neighbors, and
 * over the 31 habitats with woods to compare the crowns they plant were a median 3.8 times as
 * bright as Sentinel-2 reads those woods (ground-colors.mjs), and twice as saturated: L* 49 where
 * the canopy reflects 26. A canopy is darker than its leaves, by the shade in and between crowns
 * that molen draws for itself, but by about half, not by four. Woods stood as pale as the lawns
 * beside them where photographs have them 10 to 20 L* darker, and grass and crops as a pale
 * speckle over ground painted at its measured color.
 *
 * `plantedLeaf` brings the bright end down and leaves the dark end (firs, holm oak, the wet
 * tropics' canopy) alone, so the plants keep their order: an olive is still paler than an oak.
 * Sunlight yellows leaves as it does ground, so what it adds comes off (ground-colors.mjs): crowns
 * matched to Sentinel-2's hue were drawn b* 14 for its 8, an olive cast over every wood.
 */
import { unlit } from './ground-colors.mjs';
import { fromLab, toLab } from './lab.mjs';

/** Colors this dark are left as they are; above it a color keeps `SLOPE` of its lead. */
const DARK = 28;
const SLOPE = 0.52;
/** What a color `FULL` above `DARK` keeps of its green and its yellow. */
const FULL = 20;
const GREEN = 0.68;
const YELLOW = 0.68;
/**
 * Trees and shrubs come down further than grass and herbs. In aerial surveys of the United States
 * and Japan and in Sentinel-2, ground WorldCover calls trees reflects a median half of what the
 * grass and fields beside it do (0.3 to 0.7 over eight places); planted on the curve above, woods
 * came out 0.6 to 1.0 times as bright as grass, pale and full of holes. A leaf reflects 5 to 8% of
 * visible light, L* 27 to 34, and only its gloss makes it look lighter close by.
 */
const WOODY = { dark: 28, slope: 0.4, green: 0.58, yellow: 0.58 };
const WOODY_FAMILIES = new Set([
  'bamboo',
  'broadleaf',
  'conifer',
  'hedge',
  'mangrove',
  'palm',
  'shrub',
  'thicket',
]);
/**
 * Leaves are yellower greens than they are remembered: chlorophyll puts them near 120–130 degrees
 * of hue, and crowns in Sentinel-2, in Flanders' and in Japan's survey photographs read 117–137,
 * where these were authored at 135–180 and stood teal under a blue sky. Hue past `LEAF_HUE` keeps
 * `HUE_KEPT` of its lead, so a spruce is still bluer than an oak. Grey leaves have none to turn.
 */
const LEAF_HUE = 130;
const HUE_KEPT = 0.4;
const GREY = [6, 14];
/** Turned and ripe leaves are pale in fact: straw, a maple's orange. They come down half as far. */
const TURNED_SLOPE = 0.76;
const TURNED_CHROMA = 0.88;

const toned = (hex, slope, green, yellow, dark = DARK) => {
  const [l, a, b] = toLab(hex);
  if (l <= dark) return hex;
  const part = Math.min(1, (l - dark) / FULL);
  return fromLab([
    dark + (l - dark) * slope,
    a * (1 - part * (1 - green)),
    b * (1 - part * (1 - yellow)),
  ]);
};

/** A plant's leaf color from the one it was authored in; `woody` for trees and shrubs. */
export function plantedLeaf(hex, woody = false) {
  const [l, a, b] = toLab(
    woody
      ? toned(hex, WOODY.slope, WOODY.green, WOODY.yellow, WOODY.dark)
      : toned(hex, SLOPE, GREEN, YELLOW),
  );
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  if (hue <= LEAF_HUE || hue > 200 || chroma <= GREY[0]) return fromLab(unlit([l, a, b]));
  const part = Math.min(1, (chroma - GREY[0]) / (GREY[1] - GREY[0]));
  const turned = ((hue - (hue - LEAF_HUE) * (1 - HUE_KEPT) * part) * Math.PI) / 180;
  return fromLab(unlit([l, chroma * Math.cos(turned), chroma * Math.sin(turned)]));
}

/** The same for autumn leaves, ripe crops and straw. */
export const turnedLeaf = (hex) => toned(hex, TURNED_SLOPE, TURNED_CHROMA, TURNED_CHROMA);

/** Not leaves: their `foliage` is wood or stone. */
const BARE = new Set(['deadwood', 'fallenwood', 'rock']);

/** A plant document with its leaves toned, its autumn included. */
export function plantedTones(plant) {
  if (BARE.has(plant.family)) return plant;
  const { phenology } = plant;
  const woody = WOODY_FAMILIES.has(plant.family);
  return {
    ...plant,
    foliage: plantedLeaf(plant.foliage, woody),
    ...(phenology
      ? {
          phenology: {
            ...phenology,
            ...(phenology.spring ? { spring: plantedLeaf(phenology.spring, woody) } : {}),
            ...(phenology.autumn ? { autumn: turnedLeaf(phenology.autumn) } : {}),
          },
        }
      : {}),
  };
}

/** A crop document likewise. Its soil is ground, and keeps its color. */
export const croppedTones = (crop) => ({
  ...crop,
  color: crop.kind === 'fallow' ? turnedLeaf(crop.color) : plantedLeaf(crop.color),
  ripe: turnedLeaf(crop.ripe),
});

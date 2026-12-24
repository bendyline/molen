/**
 * Water as satellites see it: the median surface reflectance of each habitat's rivers and open
 * water, and of the named waters in water-courses.mjs, as sRGB.
 *
 * Measured (December 2026) from Sentinel-2 L2A scenes of 2024 to 2026 at points on water of ESA
 * WorldCover 2021, 5 to 14 points a habitat and 3 to 10 a named water, by Qualla's
 * `area-review:water-reflectance`. Contains modified Copernicus Sentinel data; WorldCover is
 * CC BY 4.0. Until then the whole world outside Puget Sound and Tokyo had one teal, `#1b4450`:
 * 10 to 20 CIELAB points bluer than the rivers of every habitat, and as dark as the Mississippi
 * is pale. Readings that scatter by more than 15 points (salt lakes, a few mountain streams in
 * shadow) are left out, and there the water keeps the habitat's other color, or the host's.
 *
 * `waterTint` turns a reading into the material's color. Seen from above under the Earth view's
 * sun, molen's water draws a tint with 1.15 times its red and 0.78 of its blue (three tints,
 * measured in captures of Seattle, Tokyo and the default), and a palette stands a little above
 * the reading, as painted ground does (ground-colors.mjs).
 *
 * Related Files:
 * - water-courses.mjs: where each named water runs
 * - build-catalog.mjs: `surface.water`, `surface.river` and the catalog's `waters`
 */
import { fromLab, toLab } from './lab.mjs';

/**
 * Rivers, canals and docks (`river`); lakes, bays and the sea (`open`); and standing water of
 * 0.4 to 12 ha (`pond`: village tanks, park lakes, farm ponds), 4 to 14 points a habitat.
 */
export const measuredWater = {
  african_desert: { river: '#74766b', open: '#3f4047' },
  african_mangrove: { river: '#50544a', open: '#3c4738', pond: '#514d37' },
  african_moist_forest: { river: '#4a5043', open: '#273639', pond: '#58574d' },
  african_savanna: { river: '#39463d', open: '#485946', pond: '#565444' },
  american_desert: { river: '#3a3c3c', open: '#3f4046', pond: '#383838' },
  aravalli_thorn: { river: '#333533', open: '#4b5b49' },
  asian_moist_forest: { river: '#364142', open: '#404f4a', pond: '#494640' },
  atacama: { river: '#3d5549', open: '#17242b' },
  atlantic_lowland: { river: '#33422f', open: '#1e292c' },
  australian_arid: { river: '#756a55', open: '#3c4b46' },
  australian_heath: { open: '#2a2d37' },
  australian_woodland: { river: '#333c34', open: '#304347', pond: '#343b2b' },
  bengal_delta: { river: '#4d594f', open: '#626055', pond: '#53594f' },
  boreal: { river: '#202321', open: '#1f2428', pond: '#141316' },
  california_chaparral: { river: '#1b352b', open: '#313741', pond: '#202a23' },
  caribbean_dry_forest: { river: '#3a4948', open: '#2d333e', pond: '#5b5e48' },
  desert: { open: '#4d5353' },
  dry_forest: { river: '#3c443d', open: '#404f4e' },
  east_asian_deciduous: { river: '#2d3b33', open: '#36473b', pond: '#252f27' },
  east_asian_evergreen: { river: '#44524a', open: '#424342', pond: '#333834' },
  european_broadleaf: { river: '#27342d', open: '#192e2d', pond: '#243a2d' },
  flooded_grassland: { river: '#786f5b', open: '#696858' },
  fynbos: { river: '#4e584a', open: '#2e3237', pond: '#1e2519' },
  madagascar_spiny: { river: '#5f5343', open: '#27343d', pond: '#595644' },
  mangrove: { river: '#484642', open: '#495547', pond: '#5d654c' },
  mediterranean: { river: '#2e372f', open: '#262b31', pond: '#203123' },
  mediterranean_basin: { river: '#35443f', open: '#2b2f34', pond: '#27372a' },
  montane_grassland: { river: '#051f1f', open: '#506a59' },
  northwoods: { river: '#1b2423', open: '#1d292b' },
  nz_northern_forest: { river: '#334b41', open: '#1c2733', pond: '#2a3121' },
  nz_tussock: { river: '#22493f', open: '#152730', pond: '#2f362d' },
  oceanic_tropical: { river: '#486a61', open: '#232c3c' },
  pacific_coastal: { river: '#2a3b35', open: '#1f292b', pond: '#1c231e' },
  pacific_hypermaritime: { river: '#12181a', open: '#102025' },
  pampas: { river: '#4e4d3a', open: '#49483b', pond: '#37332d' },
  prairie_parkland: { river: '#2a3d31', open: '#394740' },
  rainforest: { river: '#444d46', open: '#333c45', pond: '#3d3f34' },
  sahelian_savanna: { river: '#79795c', open: '#65655b' },
  savanna: { river: '#4d463c', open: '#313d38', pond: '#293426' },
  siberian_boreal: { river: '#202625', open: '#1a2429' },
  sonoran: { river: '#515c52', open: '#273236' },
  south_asian_monsoon: { river: '#505449', open: '#3f4e4a', pond: '#4a5243' },
  southeastern_pine: { river: '#3f493b', open: '#2e3b3a' },
  southern_beech_forest: { river: '#1f292a', open: '#233835' },
  southern_rainforest: { river: '#09221e', open: '#12252d' },
  steppe: { open: '#293d41' },
  sudanian_savanna: { river: '#3b4e36', open: '#38443b' },
  temperate: { river: '#394431', open: '#2d3935', pond: '#2d352a' },
  temperate_conifers: { river: '#334b4a', open: '#21363d', pond: '#132721' },
  tropical_conifers: { river: '#5f7e6a', open: '#2e323e', pond: '#676752' },
  tundra: { river: '#272e22', open: '#1a2f2e' },
  willamette: { river: '#29332c', open: '#50584c', pond: '#1f332a' },
};

/** The median habitat's pond, for those with too few to read. */
export const measuredPond = '#31372c';

/** The same of the named waters. */
export const measuredCourses = {
  amazon: { river: '#514534', open: '#524f46' },
  bafing: { river: '#313c35' },
  brahmaputra: { river: '#605f51' },
  chao_phraya: { river: '#655d4c' },
  colorado: { river: '#31433f' },
  congo: { river: '#504a43', open: '#4d4742' },
  danube: { river: '#344434' },
  elbe: { river: '#272f29' },
  ganges_delta: { river: '#515c4f', open: '#5f6153' },
  han: { river: '#323e38' },
  hong_kong: { open: '#334947' },
  hooghly: { river: '#525a54', open: '#6a6a5f' },
  hudson: { river: '#2e3730', open: '#3e4546' },
  indus: { river: '#6f6f5c' },
  irrawaddy: { river: '#5d5b4a' },
  lake_erie: { open: '#3e4748' },
  lake_michigan: { open: '#232f34' },
  lake_superior: { open: '#1c2731' },
  magdalena: { river: '#474c3e' },
  mahanadi: { river: '#394341', open: '#3a4b41' },
  mekong: { river: '#4b5244', open: '#3a483f' },
  mississippi_lower: { river: '#4b4b3f' },
  mississippi_upper: { river: '#393e35' },
  missouri: { river: '#2d3a32' },
  murray: { river: '#515044' },
  narmada: { river: '#323b34' },
  niger: { river: '#77785d' },
  nile: { river: '#4f4c3e', open: '#343c31' },
  ohio: { river: '#3a4236' },
  orinoco: { river: '#524d41', open: '#69645a' },
  parana: { river: '#5b5749' },
  pearl_river: { open: '#394e45' },
  po: { river: '#495347' },
  potomac: { river: '#2e3a32', open: '#34403a' },
  red_river: { river: '#515b4d' },
  rhine: { river: '#2c352e' },
  rio_de_la_plata: { open: '#615945' },
  rio_grande: { river: '#4c593c' },
  scheldt: { open: '#3c483c' },
  senegal: { river: '#747a5a', open: '#2d382c' },
  thames: { river: '#484b3e' },
  venice_lagoon: { river: '#414a3f', open: '#2e4533' },
  volga: { river: '#2a332a', open: '#272f2c' },
  yangtze: { river: '#5c5e52' },
  yangtze_mouth: { open: '#5b6051' },
  yellow_river: { river: '#656452' },
  zambezi: { river: '#323e3b', open: '#4d564a' },
};

const LIFT = 2;
const GAIN = 1.1;
const CHROMA = 1.2;
/**
 * How much of a river's or pond's green is the water's. A 10 m pixel on a stream 20 to 40 m wide
 * takes in the trees over its banks and their reflection, which the World draws as trees: painted
 * at its reading the Dee at Pontcysyllte came out emerald beside its peat-brown photographs.
 * Rivers wide enough to read clean (the Mississippi, Mekong and Niger) have next to no green.
 */
const BANKS_GREEN = 0.45;
/** What the lit surface makes of a tint, linear, red to blue. */
const DRAWN = [1.15, 0.97, 0.78];

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encoded = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/**
 * The water material's color for measured reflectance `hex`; `narrow` for water whose readings
 * take in its banks (rivers, canals, ponds).
 */
export function waterTint(hex, narrow = false) {
  const [l, a, b] = toLab(hex);
  const seen = fromLab([l * GAIN + LIFT, a * (narrow && a < 0 ? BANKS_GREEN : CHROMA), b * CHROMA]);
  return `#${DRAWN.map((gain, i) => {
    const channel = linear(Number.parseInt(seen.slice(1 + i * 2, 3 + i * 2), 16) / 255) / gain;
    return Math.round(255 * Math.min(1, encoded(channel)))
      .toString(16)
      .padStart(2, '0');
  }).join('')}`;
}

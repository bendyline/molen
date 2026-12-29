// Deterministic, data-only authoring source. Runtime families live in molen-worldgen; these
// presets and habitat associations belong to this downloadable content pack.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  agricultureCrops,
  agricultureForHabitat,
  agricultureOverrides,
  agriculturePlants,
  FARMED_GROUND,
} from './agriculture-presets.mjs';
import { brushComposition, brushPlants } from './brush-presets.mjs';
import {
  canopyShares,
  densityForShare,
  openGroundDetail,
  openGroundShares,
  woodsClosure,
} from './canopy-shares.mjs';
import { gardenComposition, gardenPlants } from './garden-presets.mjs';
import {
  lawnColors,
  measuredBeach,
  measuredFarmland,
  measuredGround,
  measuredLabels,
  measuredLawns,
  measuredRock,
  measuredWetland,
  measuredWoods,
  mixed,
  paintedGround,
  paintedSoil,
  turfColor,
} from './ground-colors.mjs';
import { fromLab, toLab } from './lab.mjs';
import { croppedTones, plantedTones } from './leaf-tones.mjs';
import { plantVariants } from './plant-variants.mjs';
import { measuredCourses, measuredPond, measuredWater, waterTint } from './water-colors.mjs';
import { waterCourses } from './water-courses.mjs';

const root = new URL('../', import.meta.url);
const deciduous = new Set([
  'oak',
  'beech',
  'birch',
  'maple',
  'bigleaf_maple',
  'vine_maple',
  'street_maple',
  'alder',
  'cottonwood',
  'willow',
  'poplar',
  'larch',
  'fruit_tree',
  'grapevine',
]);
const taxa = {
  oak: ['quercus'],
  cork_oak: ['quercus suber'],
  beech: ['fagus'],
  birch: ['betula'],
  maple: ['acer'],
  bigleaf_maple: ['acer macrophyllum'],
  vine_maple: ['acer circinatum'],
  street_maple: ['acer rubrum'],
  alder: ['alnus'],
  willow: ['salix'],
  poplar: ['populus'],
  cottonwood: ['populus trichocarpa'],
  eucalyptus: ['eucalyptus'],
  southern_beech: ['nothofagus'],
  olive: ['olea europaea'],
  spruce: ['picea'],
  sitka_spruce: ['picea sitchensis'],
  fir: ['abies'],
  douglas_fir: ['pseudotsuga menziesii', 'pseudotsuga'],
  hemlock: ['tsuga heterophylla', 'tsuga'],
  pine: ['pinus'],
  stone_pine: ['pinus pinea'],
  cedar: ['thuja plicata'],
  larch: ['larix'],
  cypress: ['cupressus'],
  coconut: ['cocos nucifera', 'cocos'],
  date_palm: ['phoenix dactylifera', 'phoenix'],
};
const plant = (name, title, family, form, height, width, foliage, extra = {}) => ({
  id: `molen.ecology.plant.${name}`,
  version: 1,
  title,
  family,
  form,
  height,
  width,
  crownBase: family === 'conifer' ? 0.15 : 0.42,
  stemRadius: Math.max(0.03, height * 0.027),
  lean: 0.025,
  foliage,
  bark: '#75634c',
  ...(taxa[name] ? { taxa: taxa[name] } : {}),
  ...(deciduous.has(name)
    ? {
        phenology: {
          spring: '#9baa62',
          // Each species turns its own way: maples orange-red, birch and larch gold, beech
          // copper, oak russet, while alders barely color before they drop.
          autumn: AUTUMN[name] ?? '#a58d58',
        },
      }
    : {}),
  ...extra,
});
const AUTUMN = {
  maple: '#bd6a36',
  birch: '#c2a744',
  larch: '#c2a744',
  beech: '#ad7b3f',
  oak: '#946a40',
  // Red alder drops its leaves still dull green, browning at most; it never turns gold.
  alder: '#6e7449',
  // Pacific Northwest colour is muted: bigleaf maple goes a dusky butterscotch, cottonwood a
  // soft yellow, vine maple orange in the understory, and only planted red maples turn red.
  bigleaf_maple: '#8c7c3e',
  cottonwood: '#9e8f45',
  vine_maple: '#9a5631',
  street_maple: '#7b3a2d',
};
const plants = [
  plant('oak', 'Spreading temperate oak form', 'broadleaf', 'round', 13, 12, '#688647'),
  plant('beech', 'Temperate beech form', 'broadleaf', 'round', 18, 11, '#73934e'),
  plant('birch', 'Boreal birch form', 'broadleaf', 'columnar', 13, 6, '#90a45d', {
    bark: '#c6c7af',
    crownBase: 0.28,
  }),
  plant('maple', 'East Asian maple form', 'broadleaf', 'round', 9, 9, '#719245'),
  plant(
    'warm_evergreen',
    'East Asian warm evergreen broadleaf',
    'broadleaf',
    'round',
    16,
    11,
    '#466b4a',
    { crownBase: 0.36 },
  ),
  // Neem, jamun and arjun along Delhi's avenues and in its compounds: dense, dark crowns that a
  // Sentinel-2 frame of the Central Vista reads as near-black canopy.
  plant(
    'avenue_evergreen',
    'South Asian avenue evergreen broadleaf',
    'broadleaf',
    'round',
    15,
    13,
    '#2c4630',
    { crownBase: 0.34 },
  ),
  plant('alder', 'Pacific coastal alder form', 'broadleaf', 'round', 15, 9, '#5f7f5a', {
    // Red alder's smooth bark is pale grey under lichen; it shows once the leaves are down.
    bark: '#9c988b',
  }),
  plant('bigleaf_maple', 'Pacific bigleaf maple form', 'broadleaf', 'round', 20, 13, '#5c7a42', {
    // Moss-covered limbs: grey-green bark in the wet lowland forest.
    bark: '#6b6a52',
    crownBase: 0.36,
  }),
  plant('vine_maple', 'Pacific vine maple understory form', 'broadleaf', 'round', 6, 6, '#5b7a43', {
    crownBase: 0.15,
    stemRadius: 0.07,
    lean: 0.12,
  }),
  plant('street_maple', 'Planted ornamental maple form', 'broadleaf', 'round', 11, 9, '#5f7d40', {
    crownBase: 0.3,
  }),
  plant('cottonwood', 'Pacific black cottonwood form', 'broadleaf', 'columnar', 30, 11, '#5f7650', {
    bark: '#7c776a',
    crownBase: 0.38,
  }),
  plant(
    'podocarp',
    'Southern evergreen conifer canopy form',
    'broadleaf',
    'columnar',
    24,
    12,
    '#5e8060',
    { crownBase: 0.55, leafType: 'needleleaved' },
  ),
  plant('willow', 'Riparian willow form', 'broadleaf', 'round', 10, 11, '#829967', {
    crownBase: 0.23,
  }),
  plant('poplar', 'Upright riparian broadleaf', 'broadleaf', 'columnar', 17, 6, '#859455', {
    crownBase: 0.2,
  }),
  plant(
    'tropical_canopy',
    'Wet tropical canopy broadleaf',
    'broadleaf',
    'umbrella',
    24,
    18,
    '#55834a',
    { crownBase: 0.68, bark: '#857b6b' },
  ),
  plant(
    'tropical_emergent',
    'Tropical emergent broadleaf',
    'broadleaf',
    'umbrella',
    35,
    24,
    '#648d4d',
    { crownBase: 0.78, stemRadius: 1.1, bark: '#8d8474' },
  ),
  plant(
    'tropical_understory',
    'Tropical understory broadleaf',
    'broadleaf',
    'round',
    8,
    7,
    '#5a8b4b',
    { crownBase: 0.2, bark: '#7d7364' },
  ),
  plant(
    'dry_tropical',
    'Seasonally dry tropical broadleaf',
    'broadleaf',
    'umbrella',
    12,
    11,
    '#435230',
    { crownBase: 0.56 },
  ),
  plant(
    'acacia',
    'African savanna umbrella thorn form',
    'broadleaf',
    'umbrella',
    8,
    13,
    '#77915f',
    { crownBase: 0.65 },
  ),
  plant(
    'miombo',
    'Southern African open woodland broadleaf',
    'broadleaf',
    'round',
    13,
    11,
    '#88915e',
  ),
  // Desert crowns read dark olive in half-meter NAIP of Yuma's yards and the Colorado's banks
  // (about #5f6444 lit); the earlier sage tones rendered as pale lawn green from the air.
  plant('mesquite', 'American desert low woodland form', 'broadleaf', 'umbrella', 6, 9, '#5f6644', {
    crownBase: 0.42,
  }),
  plant(
    'eucalyptus',
    'Australian open eucalypt canopy',
    'broadleaf',
    'umbrella',
    22,
    14,
    '#6d8564',
    { bark: '#b9b4a1', crownBase: 0.65 },
  ),
  plant('mallee', 'Australian mallee form', 'broadleaf', 'round', 5, 6, '#91a08b', {
    bark: '#aca88f',
    crownBase: 0.15,
  }),
  plant(
    'southern_beech',
    'Southern temperate rainforest broadleaf',
    'broadleaf',
    'round',
    21,
    14,
    '#537d55',
    { crownBase: 0.4 },
  ),
  plant('olive', 'Mediterranean olive form', 'broadleaf', 'round', 6, 8, '#96a17c', {
    bark: '#8b8070',
    crownBase: 0.33,
  }),
  plant(
    'cork_oak',
    'Mediterranean evergreen oak form',
    'broadleaf',
    'umbrella',
    11,
    13,
    '#75855c',
    { bark: '#8c6f58', crownBase: 0.55 },
  ),
  plant('fruit_tree', 'Cultivated fruit tree form', 'broadleaf', 'round', 4.5, 4.5, '#7d9853', {
    crownBase: 0.3,
  }),
  plant('citrus', 'Evergreen citrus orchard tree', 'broadleaf', 'round', 3.7, 4, '#557746', {
    bark: '#70634f',
    crownBase: 0.24,
    stemRadius: 0.14,
    taxa: ['citrus'],
  }),
  plant('spruce', 'Boreal spruce form', 'conifer', 'columnar', 17, 5, '#426b56'),
  plant('fir', 'Mountain fir form', 'conifer', 'columnar', 20, 6, '#33573f'),
  // A grown pine of any country: a clear trunk under an open, rounded crown of needle sprays
  // (loblolly, Japanese red and black, Aleppo, ponderosa, eastern white). Drawn as the stacked
  // skirts of a fir it made spruce forest of every pinewood from Carolina to Nara.
  plant('pine', 'Temperate pine form', 'broadleaf', 'round', 18, 7.4, '#69844e', {
    crownBase: 0.46,
    stemRadius: 0.27,
    lean: 0.03,
    bark: '#7d6450',
    leafType: 'needleleaved',
  }),
  // Reuse the same broad crown with needle sprays as stone pine. Stacked fir skirts have a
  // different silhouette from the open, high crowns of these mature plantation trees.
  plant('scots_pine_woodland', 'Mature Scots pine', 'broadleaf', 'umbrella', 20, 6.6, '#516f45', {
    crownBase: 0.59,
    stemRadius: 0.31,
    lean: 0.015,
    bark: '#937251',
    leafType: 'needleleaved',
    taxa: ['pinus sylvestris'],
  }),
  plant('cedar', 'Pacific coastal conifer form', 'conifer', 'columnar', 29, 9, '#2f5540', {
    crownBase: 0.12,
  }),
  // Japan's cedar and cypress, planted on two fifths of its woods: a narrow crown on a clear trunk,
  // a fresh green where the Pacific coast's redcedar is nearly black (GSI's photographs of Yoshino
  // and Odaigahara).
  plant('sugi', 'Japanese cedar form', 'conifer', 'columnar', 26, 6.5, '#5c8252', {
    bark: '#7a5f4d',
    crownBase: 0.35,
  }),
  // Second-growth Douglas-fir self-prunes: a tall clear trunk under a dark, slightly warmer crown
  // than redcedar's blue-green; western hemlock is shorter, fuller and a shade lighter.
  plant('douglas_fir', 'Pacific Douglas-fir form', 'conifer', 'columnar', 32, 9, '#35573a', {
    bark: '#5e4a3a',
    crownBase: 0.3,
  }),
  plant('hemlock', 'Pacific western hemlock form', 'conifer', 'columnar', 28, 8, '#3d6247', {
    bark: '#6a5444',
    crownBase: 0.1,
  }),
  plant('sitka_spruce', 'Pacific Sitka spruce form', 'conifer', 'columnar', 38, 10, '#3f6150', {
    bark: '#6e6152',
    crownBase: 0.18,
  }),
  plant('larch', 'Boreal larch form', 'conifer', 'columnar', 16, 5, '#8b9b60'),
  plant('cypress', 'Mediterranean columnar cypress form', 'conifer', 'columnar', 17, 3, '#536f49', {
    crownBase: 0.04,
  }),
  plant(
    'stone_pine',
    'Mediterranean umbrella pine form',
    'broadleaf',
    'umbrella',
    16,
    15,
    '#647c49',
    { crownBase: 0.77, bark: '#a17a5d', leafType: 'needleleaved' },
  ),
  plant('coconut', 'Tropical coastal coconut palm form', 'palm', 'feather', 17, 10, '#7e974d', {
    stemRadius: 0.21,
    lean: 0.16,
    bark: '#a58e70',
  }),
  plant('date_palm', 'Cultivated date palm form', 'palm', 'feather', 13, 9, '#6b7652', {
    stemRadius: 0.42,
    lean: 0.015,
  }),
  plant('fan_palm', 'Warm climate fan palm form', 'palm', 'fan', 14, 7, '#5f6e44', {
    stemRadius: 0.28,
    lean: 0.01,
  }),
  plant('forest_palm', 'Tropical understory feather palm', 'palm', 'feather', 7, 6, '#5b8a52', {
    stemRadius: 0.12,
    lean: 0.08,
  }),
  plant('saguaro', 'Sonoran saguaro form', 'cactus', 'branching', 8, 4.5, '#839a76', {
    stemRadius: 0.42,
    lean: 0,
  }),
  plant(
    'column_cactus',
    'American columnar cactus form',
    'cactus',
    'columnar',
    4.8,
    0.85,
    '#88a17e',
    { stemRadius: 0.38, lean: 0 },
  ),
  plant('prickly_pear', 'American prickly pear form', 'cactus', 'paddle', 1.8, 2.7, '#8fa681', {
    stemRadius: 0.11,
    lean: 0,
  }),
  plant('barrel_cactus', 'American barrel cactus form', 'cactus', 'round', 0.9, 0.8, '#91a16d', {
    stemRadius: 0.35,
    lean: 0,
  }),
  plant('agave', 'American agave rosette form', 'succulent', 'round', 1.2, 2, '#a1b2a0'),
  plant('aloe', 'African aloe rosette form', 'succulent', 'round', 1.1, 1.6, '#99aa89'),
  // Old World dryland silhouettes no other form drew: bottle trunks (`bottle`), candelabra
  // euphorbias and the column clumps of Madagascar's Didiereaceae. `taxa` lets a mapped baobab,
  // boab or tree euphorbia anywhere take its form.
  plant('baobab', 'African baobab bottle-trunk form', 'broadleaf', 'bottle', 16, 18, '#748b52', {
    crownBase: 0.55,
    stemRadius: 2.2,
    lean: 0,
    bark: '#9b8f80',
    taxa: ['adansonia digitata', 'adansonia kilima', 'adansonia'],
  }),
  plant(
    'bottle_baobab',
    'Madagascar and Australian bottle baobab form',
    'broadleaf',
    'bottle',
    12,
    11,
    '#6f8a4f',
    {
      crownBase: 0.62,
      stemRadius: 1.5,
      lean: 0,
      bark: '#a08b77',
      taxa: [
        'adansonia za',
        'adansonia rubrostipa',
        'adansonia madagascariensis',
        'adansonia perrieri',
        'adansonia gregorii',
        'brachychiton rupestris',
      ],
    },
  ),
  plant(
    'grandidier_baobab',
    'Madagascar giant baobab: tall smooth column under a flat crown',
    'broadleaf',
    'bottle',
    25,
    13,
    '#6a8450',
    {
      crownBase: 0.8,
      stemRadius: 1.4,
      lean: 0,
      bark: '#a5866c',
      taxa: ['adansonia grandidieri', 'adansonia suarezensis'],
    },
  ),
  plant(
    'pachypodium',
    'Madagascar bottle-stem succulent tree with a leaf tuft',
    'broadleaf',
    'bottle',
    4.5,
    2.4,
    '#5e7d44',
    {
      crownBase: 0.78,
      stemRadius: 0.32,
      lean: 0.02,
      bark: '#a9a491',
      taxa: ['pachypodium lamerei', 'pachypodium geayi', 'pachypodium'],
    },
  ),
  plant(
    'octopus_tree',
    'Didiereaceae spiny column clump (octopus tree)',
    'cactus',
    'clump',
    7,
    4.2,
    '#7f8d63',
    {
      stemRadius: 0.16,
      lean: 0,
      taxa: [
        'alluaudia procera',
        'alluaudia ascendens',
        'alluaudia',
        'didierea',
        'didierea madagascariensis',
      ],
    },
  ),
  plant(
    'tree_euphorbia',
    'Candelabra tree euphorbia: woody trunk under upright candles',
    'cactus',
    'candelabra',
    8,
    6.5,
    '#6d8a57',
    {
      stemRadius: 0.36,
      lean: 0,
      bark: '#7e7563',
      taxa: [
        'euphorbia candelabrum',
        'euphorbia ingens',
        'euphorbia cooperi',
        'euphorbia abyssinica',
      ],
    },
  ),
  plant(
    'silver_thicket',
    'Silver-grey spiny thicket shrub',
    'thicket',
    'branching',
    2.8,
    3.6,
    '#8e9a78',
    { stemRadius: 0.035, taxa: ['euphorbia stenoclada'] },
  ),
  plant('bamboo', 'Clumping Asian bamboo form', 'bamboo', 'columnar', 8, 4.8, '#839b51', {
    bark: '#9ba76c',
    stemRadius: 0.065,
  }),
  plant('mangrove', 'Tropical mangrove with prop roots', 'mangrove', 'round', 8, 9, '#5c8553', {
    crownBase: 0.47,
    stemRadius: 0.36,
  }),
  plant('scrub', 'Temperate scrub canopy', 'shrub', 'round', 1.8, 2.5, '#7b915b', {
    crownBase: 0.1,
    stemRadius: 0.06,
  }),
  plant('dry_scrub', 'Sparse dryland shrub', 'shrub', 'branching', 1.2, 1.8, '#a1a17c', {
    crownBase: 0.08,
    stemRadius: 0.04,
  }),
  plant('heath', 'Low heath and tundra shrub', 'shrub', 'round', 0.6, 1.3, '#8d9570', {
    crownBase: 0.02,
    stemRadius: 0.025,
  }),
  plant('chaparral', 'Mediterranean sclerophyll shrub', 'thicket', 'round', 2.5, 3.5, '#859075', {
    crownBase: 0.08,
    stemRadius: 0.09,
  }),
  plant('grass', 'Temperate meadow grass patch', 'grass', 'round', 0.65, 2.8, '#93a66a', {
    patch: true,
    bark: '#ada87b',
  }),
  plant('dry_grass', 'Dry grass tussock patch', 'grass', 'round', 0.75, 2.8, '#b6ae78', {
    patch: true,
    bark: '#b6a17c',
  }),
  plant('savanna_grass', 'Tall savanna grass patch', 'grass', 'round', 1.5, 3.6, '#c0b479', {
    patch: true,
    bark: '#b6a17c',
  }),
  plant('alpine_grass', 'Low alpine grass patch', 'grass', 'round', 0.3, 1.8, '#9ba57e', {
    patch: true,
    bark: '#a6a17d',
  }),
  plant('fern', 'Humid forest fern clump', 'fern', 'round', 0.85, 1.4, '#679454'),
  plant('reeds', 'Wetland reed patch', 'reed', 'columnar', 1.9, 3, '#9aa465', {
    patch: true,
    bark: '#b5a47b',
  }),
  plant('banana', 'Cultivated banana broad leaves', 'banana', 'paddle', 4.5, 4.5, '#78a052', {
    bark: '#a4ab72',
    stemRadius: 0.18,
  }),
  plant('oil_palm', 'Cultivated oil palm crown', 'palm', 'feather', 8, 8, '#60834b', {
    bark: '#756345',
    stemRadius: 0.4,
  }),
  plant('coffee', 'Cultivated coffee shrub', 'broadleaf', 'round', 2.5, 2.2, '#567b46', {
    crownBase: 0.1,
    stemRadius: 0.06,
  }),
  plant('tea', 'Clipped tea hedge', 'broadleaf', 'round', 1, 1.4, '#82a25f', {
    crownBase: 0.1,
    stemRadius: 0.025,
  }),
  plant('grapevine', 'Trained vineyard vine', 'broadleaf', 'umbrella', 1.4, 1.6, '#859951', {
    crownBase: 0.55,
    stemRadius: 0.045,
  }),
  plant('rubber', 'Cultivated rubber canopy', 'broadleaf', 'round', 17, 10, '#64874b', {
    crownBase: 0.55,
  }),
  plant('snag', 'Standing weathered deadwood', 'deadwood', 'branching', 7, 3.5, '#8d8271', {
    bark: '#948877',
    stemRadius: 0.3,
    lean: 0.08,
  }),
  ...brushPlants(plant),
  ...gardenPlants(plant),
  ...agriculturePlants(plant),
];

const basePlants = [...plants];
plants.splice(0, plants.length, ...basePlants.flatMap(plantVariants));
const refs = new Set(plants.map((entry) => entry.id));
/** Crown width at scale 1, by plant id: a `crowns` rule fits each plant to its crown with it. */
const plantWidths = new Map(plants.map((entry) => [entry.id, entry.width]));
const plantHeights = new Map(plants.map((entry) => [entry.id, entry.height]));
const plantFamilies = new Map(plants.map((entry) => [entry.id, entry.family]));
/**
 * Sizes of a palm outside a plantation, against the mature height its preset gives. A palm grows
 * by adding trunk for decades, and a park's or a yard's palms are of every age: a young coconut
 * stands under a two-storey eave and an old one rises past a five-storey roof. The usual
 * 0.75–1.2 drew every coconut 11–23 m tall, 3½ storeys at the least. This range
 * gives 6–22 m with the forms (a quarter under 10 m). A small palm is drawn as the whole palm
 * scaled down, its fronds shorter too, which reads as a young or a smaller palm. Plantation rows
 * (`crop_*`) keep their own even range: they were planted together.
 * molen-worldgen-earth's mapped-props.ts gives a mapped palm with no `height` the same spread.
 */
const PALM_SCALE = { min: 0.4, max: 1.15 };
const population = (name, weight = 1) => {
  const model = `molen.ecology.plant.${name}`;
  if (!refs.has(model)) throw new Error(`Unknown plant ${name}`);
  return {
    model,
    variants: ['', '.spreading', '.slender'].map((suffix) => ({
      model: `${model}${suffix}`,
      weight: 1,
    })),
    weight,
    scale: plantFamilies.get(model) === 'palm' ? PALM_SCALE : { min: 0.75, max: 1.2 },
    widthScale: { min: 0.85, max: 1.15 },
    // `align` is left at its default, upright: written out on every population it cost 36 KB of
    // the download. `yaw` stays, as the sampler turns a population without one to face north.
    yaw: 'random',
    // Enough per-plant drift that a stand is not one swatch: autumn crowns range yellow to
    // russet, conifers yellow- to blue-green, and some trees stand in deeper shade.
    tint: { hue: 0.025, saturation: 0.07, lightness: 0.08 },
  };
};
const populations = (names) =>
  names.map((entry) => (Array.isArray(entry) ? population(...entry) : population(entry)));
const colors = (ground, forest, grass) => ({
  default: ground,
  colors: {
    open_ground: ground,
    forest,
    wood: forest,
    scrub: ground,
    grassland: grass,
    grass,
    meadow: grass,
    park: grass,
    garden: grass,
    cemetery: grass,
    recreation_ground: grass,
    village_green: grass,
    golf_course: grass,
    pitch: grass,
    gravel: '#b6b0a2',
    bare_rock: '#aaa395',
    pedestrian: '#aaa79e',
    pavement: '#aaa79e',
    // Unmapped ground between a dense block's buildings: lanes, alleys, forecourts and parking,
    // a step darker than a mapped concrete plaza (matched Kyoto and Seattle frames).
    urban_ground: '#96948d',
    parking: '#747575',
    retail: '#aaa59a',
    civic: '#aaa59a',
    residential: grass,
    wetland: '#7f9272',
    farmland: '#b0a475',
    crop: '#b8ad7f',
    orchard: grass,
    vineyard: '#aaa078',
    barren: '#aca28c',
    // Under a warm sun: Cape Hatteras's beaches photograph near white (L* 78, b* 8, where these drew
    // 17), Antwerp's and New York's sand no yellower.
    sand: '#c2b698',
    beach: '#d6cdb5',
    snow: '#e4e9e7',
    glacier: '#d4dfe0',
    urban_area: '#a5a296',
    commercial: '#aaa59a',
    industrial: '#9d978b',
  },
});
const scatters = [],
  profiles = [];
const crops = [
  ['olive', ['olives', 'olive_trees'], 8, 7],
  ['date_palm', ['dates', 'date_palms'], 9, 9],
  ['coconut', ['coconuts', 'coconut_palms'], 9, 9],
  ['oil_palm', ['oil_palms', 'oil_palm'], 9, 8],
  ['coffee', ['coffee', 'coffea'], 3, 2.5],
  ['tea', ['tea'], 2.4, 1.8],
  ['banana', ['bananas', 'banana_plants'], 4, 4],
  ['rubber', ['rubber_trees', 'rubber'], 8, 6],
  ['grapevine', ['grapes', 'grapevines'], 3, 2],
];
const cropLabels = (aliases) => aliases.flatMap((alias) => [`crop:${alias}`, `trees:${alias}`]);
const knownCrops = crops.flatMap(([, aliases]) => cropLabels(aliases));
// How much of a measured share each rule plants, the most it may, and the mean of its clustering.
// Residential rules keep off roofs and roads and street trees stand beside them; much unmapped
// ground is woods the land cover already paints, so its open part holds well under the average.
const PLANTED = [
  { part: 1, most: 0.55, cluster: 0.665 },
  { part: 0.8, most: 0.5, cluster: 0.746 },
  { part: 0.4, most: 0.3, cluster: 0.746 },
];
const crownArea = (names, crownScale) => {
  let weights = 0;
  let area = 0;
  for (const { model, weight, scale, widthScale } of populations(names)) {
    const mean = ((scale.min + scale.max) / 2) * ((widthScale.min + widthScale.max) / 2);
    weights += weight;
    area += weight * (Math.PI / 4) * (plantWidths.get(model) * mean * crownScale) ** 2;
  }
  return area / weights;
};
/**
 * How tall a list's taller trees stand, meters (ScatterRule.standHeight): the height under which
 * four fifths of its crowns' area is, which is what a canopy height map's upper percentiles read.
 * Undefined for shrubs: a map of trees says nothing of them.
 */
const standHeight = (names) => {
  const stand = populations(names)
    .map(({ model, weight, scale }) => ({
      height: (plantHeights.get(model) * (scale.min + scale.max)) / 2,
      area: weight * plantWidths.get(model) ** 2,
    }))
    .sort((a, b) => a.height - b.height);
  const total = stand.reduce((sum, { area }) => sum + area, 0);
  let below = 0;
  for (const { height, area } of stand) {
    below += area;
    if (below >= total * 0.8) return height >= 6 ? Math.round(height) : undefined;
  }
  return undefined;
};
function plantedDensity(name, use, names, crownScale, forestDensity) {
  const shares = canopyShares[name];
  if (shares === undefined || names.length === 0) return undefined;
  const { part, most, cluster } = PLANTED[use];
  const density = densityForShare(
    Math.min((shares[use] / 100) * part, most),
    crownArea(names, crownScale),
    cluster,
  );
  // Never denser than the habitat's own woods, nor past what a tile's plant budget holds.
  const planted = Math.round(Math.min(density, forestDensity * 0.9, 110));
  // A desert's unmapped ground is bare: a tree or two a block is not worth a rule.
  return use === 2 && planted < 5 ? 0 : planted;
}
// A wood's trees a hectare: enough that crowns of their size close over the ground as the habitat's
// woods do (woodsClosure), where the density it was given falls short. `most` is where a tile's
// plant budget starts to stand one wide tree for three. Never fewer than given: those stands were
// set against pictures.
const WOODS = {
  most: 600,
  cluster: 0.7,
  // Closed woods (this much and more, percent) have thin places and no holes: the plain ramp drops
  // a quarter of every wood below a third of its trees, meadow-sized gaps no closed forest shows
  // from above. `closedCluster` is this ramp's mean.
  closed: 50,
  clustering: { scale: 135, threshold: 0, contrast: 1.6, seedOffset: 7 },
  closedCluster: 0.8,
};
const closedWoods = (name) => (woodsClosure[name] ?? 0) >= WOODS.closed;
// Mapped woods are drawn whole, over the clearing round a lighthouse, a picnic ground or a bare
// cliff top: where a canopy map saw a third of the ground or more under trees they stand as dense
// as they are, thinner below that, and open where none was seen.
const WOODS_SEEN = { full: 0.33, unknown: 1 };
const woodDensity = (name, names, crownScale, given) => {
  const closure = woodsClosure[name];
  if (closure === undefined || names.length === 0 || given === 0) return given;
  const closed = densityForShare(
    closure / 100,
    crownArea(names, crownScale),
    closedWoods(name) ? WOODS.closedCluster : WOODS.cluster,
  );
  return Math.max(given, Math.round(Math.min(closed, WOODS.most)));
};
// Where the terrain package carries a canopy map, a rule stands as many trees as cover what was
// seen (ScatterRule.canopy) instead of the habitat's average: `average` trees a hectare are what
// it plants without one, and with one up to what covers `most` of the ground its trees are left:
// between a town's houses that is a small part of it, and has to hold all that was seen over the
// block. `part` as in PLANTED: the rest of the canopy seen stands on roofs' edges, streets and
// woods. `least` and `density` bound it: the wide crowns of the wet tropics, too few of which find
// a place between houses, and the narrow ones of the north, which close over nothing.
const OBSERVED = { most: 0.9, cluster: 0.7, least: 150, density: 260 };
const FIELDS = ['agricultural_field', 'farmland', 'meadow'];
// Trees among fields stand in their hedges, on their banks and along their lanes, never where the
// plow goes: most of what was seen gathers in the last few meters of each field. Parkland farming
// (the Sahel's shade trees, Australia's paddock trees) keeps them scattered through it.
const HEDGEROW = { within: 8, gain: 5, inside: 0.06, classes: FIELDS };
// Wetland among them: maps say nothing of a swamp's trees, and seven of eight of the Southeast's
// mapped wetlands stand under them.
const OBSERVED_ONLY = [
  ...FIELDS,
  'scrub',
  'heath',
  'wetland',
  'grass',
  'golf_course',
  'school',
  'commercial',
  'retail',
  'industrial',
];
function followCanopy(names, average, crownScale, part) {
  if (!names.length) return { density: average, rule: {} };
  const area = crownArea(names, crownScale);
  const density = Math.round(
    Math.max(
      average,
      OBSERVED.least,
      Math.min(densityForShare(OBSERVED.most * part, area, OBSERVED.cluster), OBSERVED.density),
    ),
  );
  const covered = 1 - Math.exp((-density * area * OBSERVED.cluster) / 10_000);
  const round = (value) => Math.round(value * 1000) / 1000;
  return {
    density,
    rule: {
      canopy: {
        full: round(Math.min(0.95, Math.max(0.05, covered / part))),
        unknown: round(average / density),
      },
    },
  };
}
function habitat(name, title, match, trees, shrubs, cover, settings = {}) {
  const id = `molen.ecology.scatter.${name}`;
  const {
    priority = 10,
    forestDensity = 145,
    scrubDensity = 55,
    openDensity = 1.4,
    surface = colors('#929f73', '#53734f', '#97a46a'),
    // A regional color refinement must not change the habitat's brush/density selection.
    surfacePalette: palette = surface,
    parkTrees = trees,
    homeTrees = parkTrees,
    scatteredFieldTrees = false,
    crownScale = 1,
    // Trees a hectare in parks, homes' streets and unmapped ground: measured (canopy-shares.mjs)
    // unless a habitat's own matched photographs set them.
    parkDensity = plantedDensity(name, 0, parkTrees, crownScale, forestDensity) ?? 19,
    treeAltitude,
    // The trees of the habitat's hills, from `uplandFrom` meters up in place of its own, blending
    // over the 300 m round it.
    uplandTrees = [],
    uplandFrom = 500,
    uplandDensity = forestDensity,
    orchard = ['fruit_tree'],
    wetland = ['reeds'],
    grasslandTrees = 0,
    // Street, common-area and greenbelt canopy inside mapped residential land, beyond the
    // yard patches inferred around each home.
    residentialTrees = plantedDensity(name, 1, homeTrees, crownScale, forestDensity) ?? 0,
    // Clearance of open and residential canopy from road edges; avenue trees overhang them.
    treeRoadClearance = 5,
    openTrees = plantedDensity(name, 2, parkTrees, crownScale, forestDensity) ??
      (surface === desert || surface === dry || surface === cold ? 0 : 14),
    groundDensity = surface === desert ? 110 : surface === dry ? 2200 : 4200,
    // The shrubs on the ground's painted crowns (`ground_crowns`); deserts default to the
    // creosote, dryland shrub and thorn tangle of the American and Saharan deserts.
    crownShrubs,
    // Woods and scrub more than 250 m from mapped water, for a habitat whose own trees keep to
    // the water's edge (mangroves). Empty: none.
    inlandTrees = [],
    inlandShrubs = [],
    inlandDensity = forestDensity,
    // How sparsely the habitat's towns plant their streets (ScatterDoc.streetTrees): the shares
    // of the street tree plan's row trees and yard trees kept. Absent, all of them.
    streetTrees,
    // What the canopy of its closed woods is made of (`ScatterRule.stand`): crowns that meet overhead,
    // the same ones at every distance. Absent, its woods are single trees. The hills' (uplandTrees) are
    // `uplandStand`, at the same spacing, so where the two blend each place has a tree of one of them.
    stand,
    uplandStand,
    // The habitat above it whose scatter this one shares, changing only the rules that differ.
    variantOf,
  } = settings;
  const brush = brushComposition(
    name,
    surface === desert ? 'desert' : surface === dry ? 'dry' : surface === wet ? 'wet' : 'temperate',
  );
  const garden = gardenComposition(name);
  // A region's extra woodland forms join the habitat's own at a minor weight, so the stand keeps
  // its character and a tile with room for more species shows them.
  const joined = (list, extras = [], weight = 0.5) => {
    if (!list.length) return list;
    const present = new Set(list.map((entry) => (Array.isArray(entry) ? entry[0] : entry)));
    return [
      ...list,
      ...extras.filter((entry) => !present.has(entry)).map((entry) => [entry, weight]),
    ];
  };
  // Shrub crowns and worn patches on ground nothing names, by the shares measured there.
  const shares = openGroundShares[name];
  const surfacePalette =
    shares && palette.detail
      ? {
          ...palette,
          detail: Object.fromEntries(
            Object.entries(palette.detail).map(([label, own]) => [
              label,
              label === 'open_ground' || label === 'grassland'
                ? openGroundDetail(shares, own, surface === desert ? 30 : 15)
                : own,
            ]),
          ),
        }
      : palette;
  // The habitat's own shrubs, before the garden's forest forms join them: what its crowns are.
  const wildShrubs = brush.shrubs;
  brush.shrubs = joined(brush.shrubs, garden.forestShrubs);
  brush.herbs = joined(brush.herbs, garden.forestHerbs);
  const rules = [];
  const treeRules = [
    'forest',
    'park',
    'home_canopy',
    'residential_trees',
    'open_trees',
    'field_trees',
    'grounds_trees',
    'open_woodland',
    'supported_climbers',
    'riparian',
  ];
  // Wild and planted trees stand as tall as they were seen to (crops and orchards as they are kept).
  const fitted = new Set([
    ...treeRules,
    'inland_forest',
    'upland_forest',
    'residential_trees',
    'observed_trees',
  ]);
  // A planting that follows an observed canopy map (see OBSERVED), or `average` without one.
  const addObserved = (ruleId, classes, names, average, part, extra = {}) => {
    const { density, rule } = followCanopy(names, average, crownScale, part);
    add(ruleId, classes, names, density, 'canopy', { ...extra, ...rule });
  };
  const add = (ruleId, classes, names, density, layer = 'canopy', extra = {}) => {
    if (!names.length || density <= 0) return;
    rules.push({
      id: ruleId,
      classes,
      densityPerHectare: density,
      // Room for the trees asked for: molen plants at most 900 / minSpacing² a hectare.
      minSpacing: Math.min(
        layer === 'groundcover' ? 0.35 : 1.8,
        Math.floor(3000 / Math.sqrt(density)) / 100,
      ),
      // 48 and 53 degrees: where terrain paints a slope as rock (its `steepGround`).
      slopeMax: layer === 'groundcover' ? 0.33 : 0.4,
      ...(treeAltitude && treeRules.includes(ruleId) ? { altitude: treeAltitude } : {}),
      ...(fitted.has(ruleId)
        ? // Lianas hang in the forest's trees, so they shrink and grow with those.
          { standHeight: standHeight(ruleId === 'supported_climbers' ? trees : names) }
        : {}),
      populations: populations(names).map((p) =>
        layer === 'canopy'
          ? {
              ...p,
              widthScale: { min: 0.85 * crownScale, max: 1.15 * crownScale },
            }
          : p,
      ),
      layer,
      clustering: {
        scale: layer === 'groundcover' ? 35 : 135,
        threshold: 0.18,
        contrast: 1.8,
        seedOffset: 7,
      },
      ...extra,
    });
  };
  const mangrove = name === 'mangrove';
  const wildExclusions = ['orchard', 'vineyard', 'plantation', 'mangrove', ...knownCrops];
  add(
    'forest',
    ['forest', 'wood'],
    trees,
    woodDensity(name, trees, crownScale, forestDensity),
    'canopy',
    {
      notClasses: wildExclusions,
      canopy: WOODS_SEEN,
      ...(closedWoods(name) ? { clustering: WOODS.clustering } : {}),
      ...(mangrove ? { nearWater: { maxDistance: 250 } } : {}),
      ...(uplandTrees.length ? { altitude: { max: uplandFrom, fade: 300 } } : {}),
      ...(stand ? { stand } : {}),
    },
  );
  add(
    'upland_forest',
    ['forest', 'wood'],
    uplandTrees,
    woodDensity(name, uplandTrees, crownScale, uplandDensity),
    'canopy',
    {
      notClasses: wildExclusions,
      canopy: WOODS_SEEN,
      clustering: WOODS.clustering,
      altitude: { min: uplandFrom, fade: 300 },
      ...(uplandStand ? { stand: uplandStand } : {}),
    },
  );
  add('scrub', ['scrub', 'heath'], shrubs, scrubDensity, 'canopy', {
    notClasses: wildExclusions,
    ...(mangrove ? { nearWater: { maxDistance: 250 } } : {}),
  });
  // The rest of the woods: the complement of the water belt above, so the two never overlap.
  add('inland_forest', ['forest', 'wood'], inlandTrees, inlandDensity, 'canopy', {
    notClasses: wildExclusions,
    canopy: WOODS_SEEN,
    awayFromWater: { minDistance: 250 },
  });
  add('inland_scrub', ['scrub', 'heath'], inlandShrubs, scrubDensity, 'canopy', {
    notClasses: wildExclusions,
    awayFromWater: { minDistance: 250 },
  });
  // Groves with lawns between them: a park's trees stand in stands, not evenly spread.
  addObserved('park', ['park', 'garden', 'cemetery', 'zoo'], parkTrees, parkDensity, 1, {
    notClasses: knownCrops,
    clustering: { scale: 110, threshold: 0.35, contrast: 4, seedOffset: 7 },
  });
  // Yards are planted lot by lot, not in forest-scale stands: denser than a park, with clustering
  // fine enough to vary between neighbours instead of blanking whole blocks. Only regions whose
  // atlas sets a tree fill factor infer yards at all.
  add('home_canopy', ['home_canopy'], homeTrees, 120, 'canopy', {
    clustering: { scale: 55, threshold: 0.12, contrast: 2.2, seedOffset: 11 },
    // Inferred yards are bare or full of trees as their neighborhood was seen to be.
    canopy: { full: 0.35, unknown: 1 },
  });
  // Campuses and bases stand as homes do, buildings among lawns under street and lawn trees.
  addObserved(
    'residential_trees',
    ['residential', 'military', 'university', 'college', 'hospital'],
    homeTrees,
    residentialTrees,
    0.8,
    {
      clustering: { scale: 70, threshold: 0.2, contrast: 2.4, seedOffset: 17 },
      avoid: { buildings: 6, roads: treeRoadClearance },
    },
  );
  add('open', ['open_ground'], shrubs, openDensity);
  // In temperate and wet habitats, unmapped ground (verges, institutional lawns, rough lots) keeps
  // a few groves of the park trees, broken up by clustering so most of it still reads as open.
  addObserved('open_trees', ['open_ground'], parkTrees, openTrees, 0.8, {
    clustering: { scale: 70, threshold: 0.22, contrast: 2.4, seedOffset: 13 },
    // A grown park tree's crown reaches 5–6 m; keep it clear of walls and roofs.
    avoid: { buildings: 7, roads: treeRoadClearance },
  });
  // Hedgerow and shade trees among fields, and trees on lawns, shopping centers and works: no map
  // and no average says where, so they stand only where a canopy map shows them.
  addObserved('observed_trees', OBSERVED_ONLY, parkTrees, 0, 0.9, {
    clustering: { scale: 45, threshold: 0.28, contrast: 2.6, seedOffset: 19 },
    avoid: { buildings: 6, roads: treeRoadClearance },
    ...(scatteredFieldTrees ? {} : { edges: HEDGEROW }),
  });
  add('orchard', ['orchard'], orchard, 156.25, 'canopy', {
    rows: { spacing: 8, interval: 8, angle: 0, jitter: 0.04 },
    clustering: undefined,
    notClasses: knownCrops,
    slopeMax: 0.45,
  });
  // Observed crop tags outrank habitat; greenhouse/irrigated cultivation can be introduced.
  for (const [crop, aliases, spacing, interval] of crops) {
    add(`crop_${crop}`, cropLabels(aliases), [crop], 10_000 / (spacing * interval), 'canopy', {
      rows: { spacing, interval, angle: 0, jitter: 0.04 },
      clustering: undefined,
      minSpacing: 0.8,
      slopeMax: 0.45,
      populations: [
        {
          ...population(crop),
          scale: { min: 0.85, max: 1.05 },
          widthScale: { min: 0.9, max: 1.05 },
        },
      ],
    });
  }
  if (name !== 'ice' && name !== 'tundra' && name !== 'montane_grassland') {
    add('vineyard', ['vineyard'], ['grapevine'], 1600, 'canopy', {
      rows: { spacing: 3, interval: 2, angle: 0, jitter: 0.03 },
      minSpacing: 0.8,
      clustering: undefined,
      notClasses: knownCrops,
      slopeMax: 0.5,
    });
  }
  addObserved('open_woodland', ['grassland', 'savanna'], trees, grasslandTrees, 1);
  const brushClustering = {
    scale: 48,
    threshold: 0.22,
    contrast: 2,
    seedOffset: 7,
    sharedSeed: 71,
    detailScale: 7,
  };
  const naturalClasses = ['forest', 'wood', 'scrub', 'heath'];
  add('brush_layer', naturalClasses, brush.shrubs, brush.density, 'understory', {
    notClasses: wildExclusions,
    minSpacing: 0.5,
    avoid: { roads: 2, buildings: 2, water: 0.6 },
    clustering: brushClustering,
  });
  // Shrubs come up in rank grass where trees do: by hedges, wood edges and on land let go. Ground
  // with no crown in sight is grazed, mown or too exposed for either (Orkney's pasture stood full of
  // elder and bramble). Dry and cold country grows its shrubs without trees, seen or not.
  const nearTrees =
    surface === desert || surface === dry || surface === cold
      ? {}
      : { canopy: { full: 0.1, unknown: 1 } };
  add('open_brush', ['grassland', 'savanna'], brush.shrubs, brush.density * 0.12, 'understory', {
    ...nearTrees,
    notClasses: wildExclusions,
    minSpacing: 0.5,
    avoid: { roads: 2, buildings: 2, water: 0.6 },
    clustering: { ...brushClustering, threshold: 0.38 },
  });
  if (brush.climbers)
    add('supported_climbers', ['forest', 'wood'], ['liana_canopy'], 14, 'canopy', {
      notClasses: wildExclusions,
    });
  add('understory', ['forest', 'wood', 'scrub'], cover, groundDensity, 'groundcover', {
    notClasses: wildExclusions,
    avoid: { roads: 0.35, buildings: 0.5, water: 0.25 },
    clustering: { ...brushClustering, detailScale: 3 },
  });
  add('herb_patches', naturalClasses, brush.herbs, groundDensity * 0.45, 'groundcover', {
    notClasses: wildExclusions,
    avoid: { roads: 0.35, buildings: 0.5, water: 0.25 },
    clustering: { ...brushClustering, detailScale: 3 },
  });
  add(
    'forest_floor',
    ['forest', 'wood'],
    brush.floor.filter((p) => p !== 'fallen_log'),
    1000,
    'groundcover',
    {
      notClasses: wildExclusions,
      avoid: { roads: 1, buildings: 1, water: 0.4 },
      clustering: { ...brushClustering, detailScale: 5 },
    },
  );
  if (brush.floor.includes('fallen_log'))
    add(
      'forest_debris',
      ['forest', 'wood'],
      joined([['fallen_log', 3]], garden.debris, 1),
      16,
      'understory',
      {
        notClasses: wildExclusions,
        minSpacing: 0.5,
        avoid: { roads: 3, buildings: 3, water: 1 },
        clustering: brushClustering,
      },
    );
  add(
    'meadow',
    ['grass', 'grassland', 'meadow'],
    joined([...cover, ...brush.herbs], garden.meadow, 0.3),
    surface === desert ? 180 : 4800,
    'groundcover',
    {
      avoid: { roads: 0.35, buildings: 0.5, water: 0.25 },
      clustering: { ...brushClustering, detailScale: 3 },
    },
  );
  add('wetland', ['wetland', 'marsh', 'reedbed'], wetland, 210, 'groundcover');
  if (name !== 'ice')
    add('wetland_floor', ['wetland', 'marsh', 'reedbed'], ['sedge_patch'], 1600, 'groundcover', {
      avoid: { roads: 0.35, buildings: 0.5, water: 0.25 },
      clustering: { ...brushClustering, detailScale: 3 },
    });
  // Ecological geography permits mangroves; actual mapped water/wetland constrains their belt.
  if (mangrove || name === 'bengal_delta')
    add('mangrove_wetland', ['wetland', 'marsh'], ['mangrove'], 110, 'canopy', {
      notClasses: ['mangrove'],
    });
  add('mapped_mangrove', ['mangrove'], ['mangrove'], 120);
  const riparian =
    settings.riparian ??
    trees.filter((entry) =>
      ['willow', 'alder', 'poplar'].includes(Array.isArray(entry) ? entry[0] : entry),
    );
  add('riparian', ['forest', 'wood', 'grassland', 'scrub', 'open_ground'], riparian, 70, 'canopy', {
    nearWater: {
      maxDistance: 30,
      classes: ['river', 'stream', 'canal', 'lake', 'reservoir', 'water'],
    },
    notClasses: wildExclusions,
    slopeMax: 0.35,
  });
  // Planted ground. Yards, parks and street land are planted in pockets a lot or two across, the
  // shrubs and the beds beneath them sharing one density field so a bed gathers round its shrubs.
  // The `garden` layer has its own budget: a wood in the same tile cannot thin it. Densities are
  // nominal: the pocket field keeps about a sixth of a shrub rule and a quarter of a bed rule,
  // and a compact host halves both, so 1,100 shrubs a hectare plants about three a yard.
  const yard = ['residential', 'home_canopy'];
  const park = ['park', 'garden', 'cemetery', 'village_green'];
  const street = ['commercial', 'retail', 'civic', 'school', 'university', 'college', 'hospital'];
  const rough = ['industrial', 'railway', 'brownfield', 'construction', 'landfill', 'urban_area'];
  const pocket = (scale, threshold, seedOffset, detailScale = 5) => ({
    scale,
    threshold,
    contrast: 2.6,
    seedOffset,
    sharedSeed: 113,
    detailScale,
  });
  const planted = (ruleId, classes, names, density, extra) =>
    add(ruleId, classes, names ?? [], density * (surface === desert ? 0.6 : 1), 'garden', {
      notClasses: knownCrops,
      slopeMax: 0.6,
      ...extra,
    });
  planted('yard_shrubs', yard, garden.yardShrubs, 1100, {
    minSpacing: 0.9,
    avoid: { roads: 1.6, buildings: 0.7, water: 0.6 },
    clustering: pocket(16, 0.46, 23),
  });
  planted('yard_beds', yard, garden.yardBeds, 2000, {
    minSpacing: 0.5,
    avoid: { roads: 0.7, buildings: 0.45, water: 0.4 },
    clustering: pocket(16, 0.42, 23, 4),
  });
  planted('yard_ornamentals', yard, garden.yardTrees, 90, {
    minSpacing: 3,
    avoid: { roads: 2.4, buildings: 2.8, water: 1 },
    clustering: { scale: 30, threshold: 0.3, contrast: 2.2, seedOffset: 29 },
  });
  planted('lawn_flowers', [...yard, ...park], garden.lawn, 520, {
    minSpacing: 0.5,
    avoid: { roads: 0.5, buildings: 0.6, water: 0.4 },
    clustering: pocket(22, 0.5, 31, 6),
  });
  planted('park_shrubs', park, garden.parkShrubs, 520, {
    minSpacing: 0.9,
    avoid: { roads: 2.2, buildings: 1.5, water: 0.8 },
    clustering: pocket(38, 0.48, 37, 7),
  });
  planted('park_beds', park, garden.parkBeds, 1500, {
    minSpacing: 0.5,
    avoid: { roads: 1.2, buildings: 0.8, water: 0.5 },
    clustering: pocket(38, 0.46, 37, 5),
  });
  planted('street_planting', street, garden.urban, 300, {
    minSpacing: 0.9,
    avoid: { roads: 1.8, buildings: 0.8, water: 0.6 },
    clustering: pocket(26, 0.5, 41, 6),
  });
  // Rough ground. Verges, vacant lots and unmapped ground between land uses go to rank grass,
  // weeds and pioneer brush; the wild layers hold them, beside the forest floor they resemble.
  add(
    'verge_brush',
    ['open_ground'],
    garden.vergeBrush ?? [],
    surface === desert ? 70 : 130,
    'understory',
    {
      ...nearTrees,
      notClasses: wildExclusions,
      minSpacing: 0.9,
      // Clear of the water by more than a mole or a quay is wide, so harbor walls stay bare.
      avoid: { roads: 2, buildings: 2, water: 6 },
      clustering: { ...brushClustering, scale: 34, threshold: 0.44 },
    },
  );
  add(
    'verge_grass',
    ['open_ground'],
    garden.vergeGrass ?? [],
    surface === desert ? 240 : surface === dry ? 900 : 1700,
    'groundcover',
    {
      notClasses: wildExclusions,
      avoid: { roads: 0.4, buildings: 0.5, water: 0.25 },
      clustering: { ...brushClustering, scale: 34, threshold: 0.3, detailScale: 4 },
    },
  );
  add('waste_ground', rough, garden.weeds ?? [], surface === desert ? 120 : 520, 'groundcover', {
    notClasses: wildExclusions,
    avoid: { roads: 0.6, buildings: 0.4, water: 0.25 },
    clustering: { ...brushClustering, scale: 26, threshold: 0.5, detailScale: 4 },
  });
  add(
    'outcrops',
    ['open_ground', 'scrub', 'heath', 'grassland', 'bare_rock', 'barren'],
    garden.outcrops ?? [],
    surface === desert ? 46 : 26,
    'understory',
    {
      notClasses: wildExclusions,
      minSpacing: 1.2,
      avoid: { roads: 3, buildings: 3, water: 6 },
      clustering: { scale: 70, threshold: 0.5, contrast: 2.4, seedOffset: 43 },
    },
  );
  // A shrub on each crown the ground paints where its detail has brush: the dark crown seen from
  // the air is the creosote or thicket walked up to, each fitted to its crown's width. Finest
  // batches only (the painted crown carries on beyond them); the density is unused.
  // Creosote, bursage and mesquite tangles in deserts; elsewhere the habitat's own brush.
  // Kept lean, as the catalog's download budget is nearly spent: the ground paints crowns on all
  // but cultivated fields, and a fitted plant needs no width range, yaw or alignment (defaults).
  const detail = surfacePalette.detail;
  const crowned =
    crownShrubs ??
    (surface === desert ? [['resin_bush', 3], ['dry_scrub', 2], 'thorn_thicket'] : wildShrubs);
  if (detail !== undefined)
    add('ground_crowns', Object.keys(detail), crowned, 1, 'understory', {
      crowns: Object.fromEntries(Object.entries(detail).map(([label, [brush]]) => [label, brush])),
      notClasses: ['agricultural_field'],
      minSpacing: undefined,
      slopeMax: undefined,
      avoid: { roads: 1, buildings: 1.5, water: 0.6 },
      clustering: undefined,
      lod: { keepByTier: [1, 0] },
      populations: populations(crowned).map(({ widthScale: _width, yaw: _yaw, ...entry }) => ({
        ...entry,
        width: plantWidths.get(entry.model),
      })),
    });
  // A region that shares most of another habitat's planting is a profile that changes that
  // scatter's rules (RegionalProfile.rules), not a scatter of its own: about 5 KB, not 58.
  if (variantOf) {
    const base = scatters.find((entry) => entry.id === `molen.ecology.scatter.${variantOf}`);
    if (!base) throw new Error(`${name} varies ${variantOf}, which is not defined above it`);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const changed = rules.filter((rule) => {
      const own = base.rules.find((entry) => entry.id === rule.id);
      return !same(own, rule);
    });
    const omitted = base.rules
      .filter((rule) => !rules.some((entry) => entry.id === rule.id))
      .map((rule) => rule.id);
    profiles.push({
      id: `molen.ecology.habitat.${name}`,
      title,
      priority,
      match,
      scatter: base.id,
      ...(same(surfacePalette, base.surface) ? {} : { surface: surfacePalette }),
      ...(changed.length ? { rules: changed } : {}),
      ...(omitted.length ? { omitRules: omitted } : {}),
      agriculture: agricultureForHabitat(name),
    });
    return;
  }
  scatters.push({
    format: 'molen/scatter@1',
    id,
    version: 1,
    title,
    doc: 'Representative habitat forms. Actual mapped land cover controls placement; this is not a species occurrence map.',
    surface: surfacePalette,
    defaults: {
      avoid: { roads: 5, buildings: 3, water: 1.5 },
      slopeMax: 0.4,
      // Thinned distant crowns widen so canopy still covers the ground seen from the air.
      lod: { keepByTier: [1, 0.5, 0.2, 0.065], maxInstancesPerBatch: 12_000, coverGrowth: 2.2 },
    },
    rules,
    ...(streetTrees ? { streetTrees } : {}),
  });
  profiles.push({
    id: `molen.ecology.habitat.${name}`,
    title,
    priority,
    match,
    scatter: id,
    agriculture: agricultureForHabitat(name),
  });
}

// A region whose plants and farms are habitat `parent`'s and whose ground is `surface`: a profile
// that repaints the habitat's scatter (RegionalProfile.surface) above it, with no copy of its
// rules. Shores and wildlife fall through to the profiles that carry them.
function repaint(name, title, match, parent, surface, priority = 40) {
  profiles.push({
    id: `molen.ecology.habitat.${name}`,
    title,
    priority,
    match,
    scatter: `molen.ecology.scatter.${parent}`,
    surface,
    agriculture: agricultureForHabitat(parent),
  });
}

const wet = colors('#6e8065', '#406047', '#7b8b63');
// Bellevue's open lawns read cooler and deeper than the shared wet grass, which looks pale and
// yellow there, and the woodland floor is dark under near-continuous conifers. These are the colors
// of the plants themselves. An aerial photograph's greens also hold the shade between the blades and
// the blue of the air above them, which the renderer adds on its own: painted straight from one, the
// lawns came out teal and the conifers nearly black from the street. So grass stays at a hue of
// 90-115 degrees, and conifers at 125-150 and no darker than a quarter lightness.
const pacificCoastal = colors('#59694f', '#2f4a35', '#577a48');
Object.assign(pacificCoastal.colors, {
  scrub: '#4f6547',
  grassland: '#5f7a4e',
  meadow: '#5f7a4e',
  garden: '#4f7444',
  residential: '#5d7056',
  wetland: '#4d6a4c',
});
// Puget Sound, Lake Washington and the Cascade lakes read near-black navy in summer NAIP: deep,
// cold water under a high sun shows almost none of the sky. Measured on the explorer's Seattle
// frames (AERIAL-IMPLEMENTATION.md, "Aerial color calibration"), where the region's water tint
// was a setting of the sample alone until hosts read it from here.
pacificCoastal.water = '#071f2b';
// The Puget, Willamette and northern California lowlands have dry summers (Koppen Csb): mapped
// grass nobody waters (verges, airfield infields, rough parkland) cures to straw from July and
// greens again with the September and October rains. NAIP of August 2017, a record dry Seattle
// summer, shows Boeing Field's infield 93% tan at a mean reflectance of #9f8a63 (August 2015
// agrees; October 2019 shows it green), and the open ground of Seattle's parks half tan (#948d76),
// as many of their lawns go unwatered (Qualla's area review of c23n, December 2026). A season, so
// it is drawn only when the host names a month; without one the grass keeps the growing season's
// green. Natural meadow and grassland are left green: in these ecoregions most of them stand in
// the Cascades' subalpine, where August is the meadows' flowering, not their curing. The
// hypermaritime north (southeast Alaska, Haida Gwaii) has wet summers and no such season.
const pacificDrySummer = {
  ...pacificCoastal,
  seasons: [
    {
      title: 'dry summer',
      months: [7, 8, 9],
      colors: { grass: '#968661' },
    },
  ],
};
// Japan's warm evergreen lowlands (Tokyo, Kyoto, Osaka) on GSI's seamless aerial photographs,
// measured in Tokyo's area review (Qualla, xn76, December 2026: ground nothing maps, school
// grounds, cemeteries and Tokyo Bay over 16 sites). There are almost no lawns in a Japanese
// town: the ground a map leaves unnamed is paving, gravel and small built lots (a neutral mid
// grey, chroma ~1); the wet habitat's grey-green drew it as lawn, a third of Tokyo's land green
// against 8% in the photographs (and the "exposed green between mapped buildings" of molen's
// Kyoto frame). Residential ground was already grey from Kyoto. A field-sized pitch is mostly a
// school ground or ball field of compacted granite sand (masa-do), light grey-tan rather than
// turf. Cemeteries are stone. Tokyo Bay reads a slate blue-grey (L* 37-57 from flight to flight,
// chroma ~4, hue ~250), turbid and hazy, not the deep teal of open ocean; the tint is set a little
// darker and bluer so that, lit and reflecting the sky, it draws at about L* 40. Rural ground keeps its classified
// cover, fields and woods: open_ground is only what nothing else names. These labels are
// `fixed`: a host palette written for lawns (Qualla's) would repaint them as turf; parks and
// grass stay the host's to restyle.
const eastAsianTowns = {
  ...wet,
  default: '#7e807f',
  colors: {
    ...wet.colors,
    open_ground: '#7e807f',
    residential: '#999b91',
    garden: '#6f8059',
    cemetery: '#878884',
    sports_turf: '#a2a29e',
  },
  water: '#42515f',
  fixed: ['open_ground', 'residential', 'cemetery', 'sports_turf'],
};
// Matched orthophotos (Yuma NAIP, Delhi Sentinel-2): dry soil, gravel yards and scrub read a
// warm mid brown, not pale sand; daylight-balanced, the earlier palette rendered grey-cream.
const dry = colors('#8e836a', '#56664a', '#968f6b');
const desert = colors('#887b63', '#4f5a3c', '#8c8562');
// Managed planting is not the potential dry biome. Keep verges dry and parks irrigated.
for (const surface of [dry, desert]) {
  Object.assign(surface.colors, {
    park: '#6d784e',
    garden: '#6a7650',
    cemetery: '#757d58',
    grass: '#7c8059',
    residential: '#867b64',
    sand: '#ad9f84',
    barren: '#958a74',
    // Dry-country wetland is riparian thicket (tamarisk, mesquite, willow): the Colorado's
    // banks at Yuma read dark olive canopy in NAIP, not the shared pale marsh green.
    wetland: '#4f5a3c',
  });
}
// Irrigated city lawns and paler concrete in dry coastal cities (matched Sydney frames).
Object.assign(dry.colors, {
  park: '#6f8256',
  garden: '#6c7f55',
  grass: '#7a875f',
  urban_ground: '#a5a5a0',
});
// Matched Yuma frames: desert parks and grass read olive-tan, mostly unwatered scrub.
Object.assign(desert.colors, {
  park: '#77724f',
  garden: '#6d7350',
  cemetery: '#7a7a58',
  grass: '#7f7a57',
});
// Ground detail, [brush, bare]: the shrub speckle and worn bare patches orthophotos show where
// placing every creosote or saltbush is impossible, plus vacant and dirt lots between yards.
desert.detail = {
  open_ground: [0.6, 0.45],
  scrub: [0.85, 0.2],
  heath: [0.7, 0.2],
  grassland: [0.45, 0.3],
  meadow: [0.3, 0.2],
  barren: [0.25, 0.35],
  sand: [0.12, 0.25],
  park: [0.35, 0.15],
  residential: [0.12, 0.55],
  industrial: [0.05, 0.45],
  commercial: [0.02, 0.3],
};
dry.detail = {
  open_ground: [0.4, 0.35],
  scrub: [0.75, 0.15],
  heath: [0.6, 0.15],
  grassland: [0.25, 0.25],
  barren: [0.2, 0.3],
  residential: [0.1, 0.35],
  industrial: [0.04, 0.4],
};
// Mediterranean climates (Koppen Csa/Csb: California, the Mediterranean basin, central Chile, the
// Cape, southwest Australia) have long dry summers: mapped grass nobody waters (verges, roundabouts,
// rough parkland) cures from June to September, to the straw the habitat's wild grassland already
// wears. Parks, pitches and gardens keep the watered green above. Natural meadow and grassland are
// that straw all year in this palette. Months are the northern calendar's; south of the equator
// the season falls in December to March.
const drySummer = {
  ...dry,
  seasons: [{ title: 'dry summer', months: [6, 7, 8, 9], colors: { grass: dry.colors.grassland } }],
};
// Delhi under Sentinel-2: dusty dark-brown ground and olive lawns between dense canopy.
// Surface reflectance there is low (about 0.08 across the Central Vista frame): dust, smog-dulled
// paving and dark canopy, so the palette sits a step darker than other dry cities.
const aravalli = colors('#625741', '#45523a', '#716a4e');
Object.assign(aravalli.colors, {
  park: '#525935',
  garden: '#525935',
  cemetery: '#595b39',
  grass: '#5b5a38',
  residential: '#5f5543',
  // Buff sandstone, red gravel and dust: Central Vista's paving reads warm, not grey.
  pedestrian: '#8a765a',
  pavement: '#8a765a',
  urban_ground: '#6b5c46',
  civic: '#86735d',
  commercial: '#837562',
  retail: '#837562',
  industrial: '#787061',
  urban_area: '#797061',
  parking: '#69635a',
  sand: '#8f8268',
  barren: '#736a57',
});
aravalli.detail = {
  open_ground: [0.3, 0.35],
  scrub: [0.7, 0.15],
  grassland: [0.25, 0.25],
  barren: [0.15, 0.3],
  residential: [0.08, 0.35],
};
// Towns of sub-Saharan Africa under Copernicus Sentinel-2 (L2A true colour, the least cloudy
// scenes of 2025-26 over each zoom-15 tile, dehazed; December 2026). The ground round and between
// the houses is laterite earth: swept yards, dirt lanes and compounds, with rusted roofs over it.
// A neighbourhood's warm earth tones fill 64-97% of its pixels, and even leafy suburbs read half
// earth under their trees (Nairobi's Karen 54%, Kampala's Kololo 52%, Harare's Borrowdale 71%,
// Lusaka's Kabulonga 66%), where Seattle's Wallingford reads 5% and Cupertino 43% in June. The
// wet and dry palettes, and a host's written for lawns, drew these towns as lawn and grey paving
// (Monrovia's Lakpazee: half grey, a quarter green, against 49% earth in its photograph). Median
// earth, per tile:
//
// | Region | Tiles | Median |
// | --- | --- | --- |
// | Humid west and centre | Monrovia (Lakpazee), Accra (Nima, East Legon), Ibadan, Kinshasa (Matonge), Lagos (Mushin) | #715b46-#85725c |
// | East and south savanna | Kampala (Kawempe), Nairobi (Kibera), Lusaka (Matero), Harare (Mbare) | #887259-#916f55 |
// | Sudanian and Sahelian savanna | Bamako, Ouagadougou, Kano | #937860-#b26f41 |
//
// Paints sit a little darker and cooler than the photograph's earth: under the Earth sun Monrovia's
// #6e5c48 drew #7a6647 against its photograph's #745f4d. The clear scenes are dry-season ones, so
// yards that green in the rains are drawn as they are most of the year. The towns' labels are
// `fixed`: unmapped ground, residential land and the paving it blends toward are earth here
// whatever a host paints them; parks, pitches and woods stay the host's.
const africanEarth = (base, earth) => ({
  ...base,
  default: earth.open,
  colors: {
    ...base.colors,
    open_ground: earth.open,
    residential: earth.residential,
    urban_ground: earth.paved,
    urban_area: earth.paved,
  },
  fixed: ['open_ground', 'residential', 'urban_ground', 'urban_area'],
});
const africanHumidTowns = africanEarth(wet, {
  open: '#685c4a',
  residential: '#685c4a',
  paved: '#6a574a',
});
const africanSavannaTowns = africanEarth(dry, {
  open: '#6f5b48',
  residential: '#6b5846',
  paved: '#755e4f',
});
const sahelTowns = africanEarth(dry, {
  open: '#8e6c55',
  residential: '#8a6a54',
  paved: '#936b57',
});
const cold = colors('#929b81', '#57745d', '#9eaa85');
// What towns plant where the wild canopy is a forest's. Meta and WRI's 1 m canopy map over the
// built-up ground of 850 zoom-12 tiles (December 2026) finds the taller trees of a town, the 95th
// percentile in each 150 m, much the same everywhere: 6 to 10 m in the middle case (12 m in the
// northeastern United States and round Puget Sound) and 10 to 18 m in the leafiest tenth. The
// rainforest's own trees stood 24 m and 35 m high over tropical streets, crowns wider than the
// houses. Rain trees and figs keep a small part in the parks.
const TROPICAL_TOWNS = {
  parkTrees: [
    ['avenue_evergreen', 4],
    ['tropical_understory', 4],
    ['coconut', 1.5],
    ['tropical_canopy', 0.5],
  ],
  homeTrees: [
    ['tropical_understory', 4],
    ['avenue_evergreen', 2],
    ['fruit_tree', 2],
    ['coconut', 1.5],
  ],
};
// What the closed woods of each region are made of (ScatterRule.stand): `[plant, weight, width, height]`,
// widths in meters and heights as shares of the taller trees' (`standHeight`), which are fitted to
// those seen from space. `spacing` is what a hectare's canopy trees leave each, understory left out.
const woodland = (spacing, gaps, crowns) => ({
  spacing,
  gaps,
  crowns: crowns.map(([name, weight, width, height]) => ({
    model: `molen.ecology.plant.${name}`,
    weight,
    width,
    height,
  })),
});
// The wet tropics' lowland and hill forest. From a drone over the ZF-2 plateau north of Manaus it is
// some 150 crowns a hectare, 6 to 12 m across and touching, an emergent of 15 to 20 m every fifty
// meters or so, a palm's star between them and here and there a hole.
const RAINFOREST_STAND = woodland(8, 0.05, [
  ['tropical_canopy', 4, [7, 12], [0.74, 0.95]],
  ['tropical_canopy.spreading', 3, [9, 14], [0.7, 0.9]],
  ['tropical_canopy.slender', 3, [6, 10], [0.8, 1]],
  ['tropical_understory', 2, [6, 9], [0.55, 0.78]],
  ['tropical_emergent', 1, [14, 20], [1, 1.25]],
  ['forest_palm', 1, [5.5, 7.5], [0.55, 0.8]],
]);
// Elsewhere holes follow how closed the region's mapped woods were measured (woodsClosure): what they
// leave open is rides, felled stands and thin ground for the most part, and gaps of a tree or two for
// about two fifths of it. The wood's
// own species come first, so a tile with room for few models shows them.
const closedWood = (name, spacing, crowns) =>
  woodland(spacing, Math.round((100 - woodsClosure[name]) * 0.4) / 100, crowns);
const OAK_WOOD = [
  ['oak', 3, [7.4, 11.4], [0.74, 0.95]],
  ['beech', 2, [6.8, 10.4], [0.82, 1.04]],
  ['oak.spreading', 1, [9.5, 13.5], [0.7, 0.9]],
  ['beech.slender', 1, [5.6, 8.4], [0.86, 1.06]],
  ['birch', 1, [4.4, 6.6], [0.68, 0.9]],
];
// Spruce and fir of a managed hill stand: narrow, a few of them well over the rest.
const HILL_CONIFERS = [
  ['spruce', 5, [4.4, 6.6], [0.76, 1]],
  ['fir', 3, [5, 7.4], [0.8, 1.04]],
  ['spruce.slender', 2, [3.8, 5.6], [0.84, 1.1]],
  ['beech', 1.5, [6.4, 9.6], [0.66, 0.86]],
];
const PACIFIC_CONIFERS = [
  ['douglas_fir', 4, [6, 9.5], [0.84, 1.08]],
  ['cedar', 3, [5.8, 8.6], [0.68, 0.94]],
  ['douglas_fir.slender', 2, [5, 7.4], [0.9, 1.16]],
  ['hemlock', 2, [5, 8], [0.66, 0.96]],
  ['bigleaf_maple', 1, [8, 12], [0.48, 0.66]],
  ['alder', 1, [5.5, 8.5], [0.44, 0.62]],
];
const SOUTHERN_BEECHES = [
  ['southern_beech', 4, [6.5, 10.5], [0.76, 1]],
  ['southern_beech.spreading', 2, [8.5, 12.5], [0.7, 0.92]],
  ['southern_beech.slender', 2, [5, 8], [0.82, 1.08]],
];
habitat('ice', 'Bare rock and ice', { biomes: [0] }, [], [], [], {
  forestDensity: 0,
  openDensity: 0,
  orchard: [],
  wetland: [],
  surface: colors('#b8bab0', '#8c9784', '#a6af99'),
});
habitat(
  'rainforest',
  'Tropical moist forest',
  { biomes: [1] },
  [['tropical_canopy', 5], 'tropical_emergent', 'forest_palm'],
  ['tropical_understory'],
  ['fern'],
  { surface: wet, forestDensity: 190, stand: RAINFOREST_STAND, ...TROPICAL_TOWNS },
);
// The rainforest's plants with the earth of Africa's humid towns (africanHumidTowns): the moist
// forest ecoregions of the west, the Congo basin, the east coast and Madagascar. South Africa's
// coast (Durban's suburbs, Knysna), the Mascarenes and the Seychelles keep the rainforest's.
repaint(
  'african_moist_forest',
  'African tropical moist forest',
  {
    ecoregions: [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
    ],
  },
  'rainforest',
  africanHumidTowns,
);
habitat(
  'dry_forest',
  'Tropical seasonally dry forest',
  { biomes: [2] },
  ['dry_tropical'],
  ['scrub'],
  ['dry_grass'],
  { surface: dry, crownScale: 1.25 },
);
habitat(
  'tropical_conifers',
  'Tropical conifer forest',
  { biomes: [3] },
  ['pine'],
  ['scrub'],
  ['grass'],
  {
    forestDensity: 145,
    // Mexico City, Guadalajara's hills, Tegucigalpa: ash, jacaranda, privet and Indian laurel.
    parkTrees: [['street_maple', 3], ['avenue_evergreen', 2], 'pine'],
    homeTrees: [['street_maple', 3], ['tropical_understory', 3], 'avenue_evergreen'],
    stand: closedWood('tropical_conifers', 6, [
      ['pine', 3, [5.5, 8.5], [0.76, 0.98]],
      ['pine.slender', 2, [4.6, 7], [0.84, 1.08]],
      ['pine.spreading', 1, [7, 10], [0.72, 0.94]],
    ]),
  },
);
habitat(
  'temperate',
  'Temperate broadleaf and mixed forest',
  { biomes: [4] },
  [['oak', 3], ['beech', 2], 'birch'],
  ['scrub'],
  ['grass', 'fern'],
  { stand: closedWood('temperate', 6.5, OAK_WOOD) },
);
habitat(
  'temperate_conifers',
  'Temperate conifer forest',
  { biomes: [5] },
  [
    ['pine', 2],
    ['fir', 2],
  ],
  ['scrub'],
  ['fern'],
  {
    surface: cold,
    // Mountain towns plant maple, ash and birch among the conifers they kept.
    parkTrees: [['street_maple', 2], ['pine', 2], 'fir', 'birch'],
    homeTrees: [['street_maple', 4], ['pine', 2], 'fir', 'birch'],
    stand: closedWood('temperate_conifers', 5.2, [
      ['fir', 3, [4, 6.4], [0.78, 1.02]],
      ['pine', 3, [5, 8], [0.74, 0.95]],
      ['fir.slender', 2, [3.4, 5], [0.86, 1.12]],
      ['pine.slender', 1, [4.2, 6.4], [0.82, 1.02]],
    ]),
  },
);
habitat(
  'boreal',
  'Boreal forest',
  { biomes: [6] },
  [['spruce', 4], 'birch', 'larch'],
  ['heath'],
  ['alpine_grass'],
  {
    surface: cold,
    forestDensity: 125,
    parkTrees: ['birch', 'spruce'],
    stand: closedWood('boreal', 4.4, [
      ['spruce', 3, [3, 4.8], [0.7, 0.98]],
      ['spruce.slender', 3, [2.6, 3.8], [0.76, 1.08]],
      ['birch', 1, [3.6, 5.4], [0.62, 0.84]],
      ['larch', 1, [3.4, 5], [0.76, 1]],
    ]),
  },
);
habitat(
  'savanna',
  'Tropical grassland and open woodland',
  { biomes: [7] },
  ['dry_tropical'],
  ['scrub'],
  ['savanna_grass'],
  { surface: dry, forestDensity: 90, openDensity: 0.8, grasslandTrees: 6 },
);
habitat(
  'steppe',
  'Temperate grassland and steppe',
  { biomes: [8] },
  // Woods on the steppe are river bottoms and planted belts, and its towns plant broad crowns:
  // poplars alone drew every park and wood from Odesa to Denver as columns.
  [['poplar', 2], ['oak', 2], 'birch', 'pine'],
  ['dry_scrub'],
  ['dry_grass'],
  {
    surface: dry,
    forestDensity: 80,
    openDensity: 0.3,
    parkTrees: [['street_maple', 3], ['oak', 2], 'poplar'],
    riparian: [['willow', 2], ['cottonwood', 2], 'poplar'],
  },
);
habitat(
  'flooded_grassland',
  'Flooded grassland',
  { biomes: [9] },
  ['willow'],
  ['scrub'],
  ['reeds'],
  { surface: wet, forestDensity: 65, openDensity: 0.4 },
);
habitat(
  'montane_grassland',
  'Montane grassland and shrubland',
  { biomes: [10] },
  [],
  ['heath'],
  ['alpine_grass'],
  { surface: cold, forestDensity: 0, openDensity: 0.25, parkTrees: [], orchard: [] },
);
habitat('tundra', 'Tundra', { biomes: [11] }, [], ['heath'], ['alpine_grass'], {
  surface: cold,
  forestDensity: 0,
  scrubDensity: 28,
  openDensity: 0.25,
  parkTrees: [],
  orchard: [],
  wetland: ['alpine_grass'],
});
habitat(
  'mediterranean',
  'Mediterranean woodland and scrub',
  { biomes: [12] },
  ['cork_oak', 'pine'],
  ['chaparral'],
  ['dry_grass'],
  { surface: dry, surfacePalette: drySummer, forestDensity: 90, orchard: ['olive'] },
);
habitat(
  'desert',
  'Desert and xeric scrub',
  { biomes: [13] },
  ['dry_scrub'],
  ['dry_scrub'],
  ['dry_grass'],
  {
    surface: desert,
    forestDensity: 15,
    scrubDensity: 18,
    openDensity: 0.65,
    parkTrees: ['dry_tropical'],
    orchard: [],
  },
);
// The atlas labels a quarter-degree cell by the ecoregion at its centre, and RESOLVE's mangrove
// polygons cover estuaries and bays: a cell centred on Guanabara Bay is "mangroves", and so are
// central Rio (Corcovado's forest), Bangkok, Lagos, Panama City and Recife with it. Mangroves keep
// to the water's edge; the woods inland of them, and the parks, are tropical forest.
habitat('mangrove', 'Mangrove habitat', { biomes: [14] }, ['mangrove'], ['mangrove'], ['reeds'], {
  surface: wet,
  forestDensity: 120,
  scrubDensity: 65,
  openDensity: 0,
  inlandTrees: [['tropical_canopy', 5], 'tropical_emergent', 'forest_palm'],
  inlandShrubs: ['tropical_understory'],
  inlandDensity: 190,
  parkTrees: [
    ['avenue_evergreen', 3],
    ['tropical_understory', 3],
    ['coconut', 2],
  ],
  homeTrees: [['tropical_understory', 3], 'coconut'],
  orchard: [],
});
// Lagos, Douala, Libreville, Bissau and Banjul stand in the mangrove cells of the Guinean, Central
// African, East African and Madagascar coasts: the mangrove's plants, Africa's humid towns' earth.
repaint(
  'african_mangrove',
  'African mangrove habitat',
  { ecoregions: [111, 112, 113, 114] },
  'mangrove',
  africanHumidTowns,
);

habitat(
  'african_savanna',
  'African savanna and open woodland',
  { biomes: [7], realms: ['Afrotropic'] },
  // Baobabs stand over the Sahel's and East Africa's savannas and in their villages; candelabra
  // euphorbias on its rocky ground.
  [['acacia', 3], 'miombo', ['baobab', 0.5], ['tree_euphorbia', 0.3]],
  ['dry_scrub'],
  ['savanna_grass'],
  {
    priority: 20,
    surface: dry,
    surfacePalette: africanSavannaTowns,
    scatteredFieldTrees: true,
    forestDensity: 65,
    openDensity: 0.55,
    grasslandTrees: 6,
  },
);
// The Sahel (Niamey's north, Kano, Zinder, El Fasher) and the Mandara plateau: the African savanna's
// plants on a lighter, redder laterite than the south and east's.
repaint(
  'sahelian_savanna',
  'Sahelian savanna',
  { ecoregions: [49, 53] },
  'african_savanna',
  sahelTowns,
);
// The Sudanian belt south of it (Bamako, Manantali, Ouagadougou, northern Ghana to South Sudan)
// takes twice the Sahel's rain: the same towns of laterite, in a savanna of broadleaf trees and
// shrubs rather than grass and thorn.
habitat(
  'sudanian_savanna',
  'Sudanian savanna woodland',
  { ecoregions: [43, 62] },
  [
    ['miombo', 3],
    ['acacia', 2],
    ['baobab', 0.4],
  ],
  ['dry_scrub'],
  ['savanna_grass'],
  {
    priority: 40,
    variantOf: 'african_savanna',
    surface: dry,
    surfacePalette: sahelTowns,
    scatteredFieldTrees: true,
    forestDensity: 65,
    openDensity: 0.55,
    grasslandTrees: 6,
  },
);
habitat(
  'african_desert',
  'African arid shrubland',
  { biomes: [13], realms: ['Afrotropic'] },
  ['acacia'],
  // Tree euphorbias in the Horn's and the Karoo's succulent scrub.
  [['dry_scrub', 6], 'aloe', ['tree_euphorbia', 0.6]],
  ['dry_grass'],
  {
    priority: 20,
    surface: desert,
    forestDensity: 30,
    scrubDensity: 20,
    openDensity: 0.5,
    orchard: [],
  },
);
// Madagascar's south-west, spiny thicket (ecoregion 99) and succulent woodland (100) on red sand
// and limestone: Didiereaceae columns, candelabra euphorbias and silver-grey thicket under
// scattered baobabs and Pachypodium, river banks lined with tamarind-like broadleaf. Its ground is
// the desert's in every rule, on redder soil. The region's own forms, not a species survey.
const spiny = colors('#8b7359', '#55603f', '#8d8461');
Object.assign(spiny.colors, {
  // Thicket a step greyer and greener than the bare sand round it: from the air (where its
  // plants are long gone) the region is grey-olive brush on red ground, not red ground alone.
  scrub: '#7a7558',
  heath: '#7a7558',
  park: desert.colors.park,
  garden: desert.colors.garden,
  cemetery: desert.colors.cemetery,
  grass: desert.colors.grass,
});
spiny.detail = desert.detail;
habitat(
  'madagascar_spiny',
  'Madagascar spiny thicket and succulent woodland',
  { ecoregions: [99, 100] },
  [
    ['octopus_tree', 3],
    ['tree_euphorbia', 2],
    ['bottle_baobab', 2],
    'grandidier_baobab',
    'pachypodium',
  ],
  [
    ['silver_thicket', 4],
    ['octopus_tree', 3],
    ['tree_euphorbia', 2],
    'pachypodium',
    ['bottle_baobab', 0.5],
  ],
  ['dry_grass'],
  {
    priority: 40,
    surface: desert,
    surfacePalette: spiny,
    forestDensity: 70,
    scrubDensity: 45,
    openDensity: 0.8,
    grasslandTrees: 1.5,
    parkTrees: [['dry_tropical', 3], 'bottle_baobab', 'tree_euphorbia'],
    homeTrees: [['dry_tropical', 3], 'fruit_tree', 'coconut'],
    riparian: ['dry_tropical'],
    crownShrubs: [['silver_thicket', 3], ['thorn_thicket', 2], 'dry_scrub'],
    orchard: [],
  },
);
habitat(
  'australian_woodland',
  'Australian eucalypt woodland',
  { ecoregions: [168, 176, 177, 178, 181, 182, 183, 184, 185, 186, 187, 189, 191, 192] },
  [['eucalyptus', 4], 'mallee'],
  ['mallee'],
  ['dry_grass'],
  {
    priority: 40,
    surface: dry,
    scatteredFieldTrees: true,
    forestDensity: 100,
    grasslandTrees: 4,
    parkTrees: [['eucalyptus', 4], 'warm_evergreen'],
    // Suburban gardens and streets: brush box, lilly pilly and jacaranda under a few tall gums.
    homeTrees: [['tropical_understory', 3], ['eucalyptus', 1.5], 'warm_evergreen'],
    crownScale: 1.25,
  },
);
// Hobart, Wellington, Auckland, Concepción: planes, oaks and pohutukawa or other evergreens, with a
// native giant here and there, not the southern rainforest's 21-24 m stand.
const SOUTHERN_TOWNS = {
  parkTrees: [['warm_evergreen', 2], ['oak', 2], ['street_maple', 2], 'southern_beech'],
  homeTrees: [
    ['street_maple', 3],
    ['warm_evergreen', 2],
    ['tropical_understory', 2],
  ],
};
habitat(
  'southern_beech_forest',
  'Southern beech and wet temperate forest',
  { ecoregions: [167, 169, 170, 172, 174, 175, 179, 180] },
  [['southern_beech', 4], 'podocarp'],
  ['scrub'],
  ['fern'],
  {
    priority: 40,
    surface: wet,
    forestDensity: 170,
    ...SOUTHERN_TOWNS,
    stand: closedWood('southern_beech_forest', 6.5, [
      ...SOUTHERN_BEECHES,
      ['podocarp', 2, [6, 10], [0.9, 1.2]],
    ]),
  },
);
habitat(
  'nz_northern_forest',
  'Northern New Zealand evergreen forest',
  { ecoregions: [171, 173] },
  ['podocarp', 'southern_beech'],
  ['scrub'],
  ['fern'],
  // New Zealand DOC's Investigating Alpine Environments guide puts the northern treeline at ~1,500 m.
  {
    priority: 40,
    surface: wet,
    forestDensity: 170,
    treeAltitude: { max: 1500 },
    ...SOUTHERN_TOWNS,
    stand: closedWood('nz_northern_forest', 6.5, [
      ['podocarp', 3, [6.5, 11], [0.84, 1.1]],
      ['southern_beech', 3, [6.5, 10.5], [0.66, 0.88]],
      ['podocarp.slender', 1, [5, 8], [0.92, 1.18]],
    ]),
  },
);
habitat(
  'nz_tussock',
  'New Zealand tussock grassland',
  { ecoregions: [190] },
  [],
  ['heath'],
  ['dry_grass'],
  // Treeless by nature, but Christchurch and the plains' towns plant oaks, poplars and willows.
  {
    priority: 40,
    surface: cold,
    openDensity: 0.3,
    orchard: [],
    parkTrees: [['oak', 3], ['street_maple', 2], 'poplar'],
  },
);
// Puget lowland and Cascade second growth: Douglas-fir over western redcedar and hemlock, with
// bigleaf maple and red alder in gaps and along streams, so evergreens hold nearly nine crowns in
// ten. A tile draws only its few most numerous species, so these weights also decide what a tight
// model budget keeps: three conifers, then whichever broadleaf the tile holds most of.
habitat(
  'pacific_coastal',
  'Pacific coastal conifer rainforest',
  { ecoregions: [349, 351, 352, 358, 359, 364] },
  [['douglas_fir', 6], ['cedar', 3], ['hemlock', 2], 'bigleaf_maple', 'alder'],
  ['scrub'],
  ['fern'],
  {
    priority: 40,
    surface: wet,
    surfacePalette: pacificDrySummer,
    forestDensity: 175,
    // Yards, parks and greenbelts keep their retained Douglas-fir and cedar. Planted maples are a
    // minority that colours in October: a fifth of the trees between houses, fewer in the parks.
    parkTrees: [['douglas_fir', 4], ['cedar', 3], 'hemlock', 'bigleaf_maple', 'street_maple'],
    homeTrees: [
      ['douglas_fir', 4],
      ['cedar', 3],
      ['street_maple', 1.5],
      'hemlock',
      ['bigleaf_maple', 0.5],
    ],
    riparian: [['alder', 4], ['cottonwood', 2], 'bigleaf_maple', 'cedar'],
    residentialTrees: 80,
    openTrees: 90,
    crownScale: 1.4,
    stand: closedWood('pacific_coastal', 6.4, PACIFIC_CONIFERS),
  },
);
// The hypermaritime north coast (southeast Alaska, Haida Gwaii) lies beyond Douglas-fir and
// bigleaf maple: western hemlock and Sitka spruce with redcedar, red alder in the clearings.
habitat(
  'pacific_hypermaritime',
  'North Pacific spruce and hemlock rainforest',
  { ecoregions: [360, 365] },
  [['hemlock', 5], ['sitka_spruce', 3], ['cedar', 2], 'alder'],
  ['scrub'],
  ['fern'],
  {
    priority: 40,
    surface: wet,
    surfacePalette: pacificCoastal,
    forestDensity: 175,
    parkTrees: [['hemlock', 3], ['sitka_spruce', 2], 'alder'],
    riparian: [['alder', 3], 'sitka_spruce'],
    residentialTrees: 40,
    openTrees: 60,
    crownScale: 1.4,
    stand: closedWood('pacific_hypermaritime', 6.6, [
      ['hemlock', 4, [5.6, 8.8], [0.64, 0.9]],
      ['sitka_spruce', 3, [7, 10.6], [0.84, 1.1]],
      ['cedar', 2, [6.4, 9.4], [0.66, 0.92]],
      ['hemlock.slender', 1, [4.6, 7], [0.74, 1]],
      ['alder', 1, [5.5, 8.5], [0.38, 0.55]],
    ]),
  },
);
habitat(
  'atacama',
  'Atacama sparse desert',
  { ecoregions: [598] },
  ['mesquite'],
  ['dry_scrub'],
  ['dry_grass'],
  {
    priority: 40,
    surface: desert,
    forestDensity: 20,
    scrubDensity: 5,
    openDensity: 0,
    orchard: [],
  },
);
habitat(
  'australian_arid',
  'Australian arid scrub',
  { biomes: [13], realms: ['Australasia'] },
  ['mallee'],
  [['dry_scrub', 5], 'mallee'],
  ['dry_grass'],
  {
    priority: 20,
    surface: desert,
    forestDensity: 30,
    scrubDensity: 20,
    openDensity: 0.5,
    orchard: [],
  },
);
habitat(
  'australian_heath',
  'Australian Mediterranean heath',
  { biomes: [12], realms: ['Australasia'] },
  ['eucalyptus', 'mallee'],
  ['chaparral'],
  ['dry_grass'],
  { priority: 20, surface: dry, surfacePalette: drySummer, forestDensity: 80 },
);
habitat(
  'fynbos',
  'Southern African fynbos',
  { biomes: [12], realms: ['Afrotropic'] },
  ['dry_tropical'],
  ['heath', 'chaparral'],
  ['dry_grass'],
  { priority: 20, surface: dry, surfacePalette: drySummer, forestDensity: 30, scrubDensity: 100 },
);
habitat(
  'american_desert',
  'American xeric scrub',
  { biomes: [13], realms: ['Nearctic', 'Neotropic'] },
  ['mesquite'],
  [['dry_scrub', 5], 'prickly_pear', 'agave'],
  ['dry_grass'],
  {
    priority: 20,
    surface: desert,
    forestDensity: 45,
    scrubDensity: 32,
    openDensity: 0.8,
    orchard: [],
  },
);
habitat(
  'sonoran',
  'Sonoran desert cactus community',
  { ecoregions: [435] },
  ['mesquite'],
  [['dry_scrub', 5], ['saguaro', 2], 'prickly_pear'],
  [['dry_grass', 8], 'barrel_cactus'],
  {
    priority: 40,
    surface: desert,
    forestDensity: 40,
    scrubDensity: 38,
    openDensity: 1.2,
    // Parks and planted streets: Washingtonia fan palms lead, with mesquite and date palms (a
    // planted row takes these). No conifers: the low desert grows none.
    parkTrees: [['fan_palm', 3], ['mesquite', 2], 'date_palm'],
    // Irrigated yards: fan and date palms, mesquite and palo verde-like crowns, fruit trees.
    homeTrees: [
      ['fan_palm', 3],
      ['mesquite', 2],
      ['date_palm', 2],
      ['fruit_tree', 2],
    ],
    riparian: [
      ['willow', 3],
      ['mesquite', 2],
    ],
    crownScale: 1.2,
    orchard: [],
    // Desert towns water few street trees: Yuma's 4th Avenue is mostly bare frontage with a palm
    // or a mesquite at a business. About half the default plan: gappier rows, fewer yard trees
    // by the street.
    streetTrees: { rowTrees: 0.55, yardTrees: 0.5 },
  },
);
habitat(
  'aravalli_thorn',
  'Aravalli thorn woodland and managed broadleaf parks',
  { ecoregions: [314] },
  ['dry_tropical'],
  ['dry_scrub'],
  ['dry_grass'],
  {
    priority: 40,
    surface: dry,
    surfacePalette: aravalli,
    forestDensity: 65,
    scrubDensity: 32,
    openDensity: 0.8,
    // Delhi's compounds, verges and avenues sit under neem, jamun and arjun canopy.
    openTrees: 130,
    residentialTrees: 100,
    treeRoadClearance: 1.5,
    parkTrees: [['avenue_evergreen', 4], 'dry_tropical'],
    parkDensity: 70,
    crownScale: 1.5,
    orchard: [],
  },
);
habitat(
  'california_chaparral',
  'California oak woodland and chaparral',
  { ecoregions: [385, 422, 423, 424] },
  ['oak', 'pine'],
  ['chaparral'],
  ['dry_grass'],
  { priority: 40, surface: dry, surfacePalette: drySummer, forestDensity: 80 },
);
habitat(
  'mediterranean_basin',
  'Mediterranean basin woodland',
  { biomes: [12], realms: ['Palearctic'] },
  [['cork_oak', 3], 'stone_pine', 'cypress'],
  ['chaparral'],
  ['dry_grass'],
  {
    priority: 20,
    surface: dry,
    surfacePalette: drySummer,
    forestDensity: 90,
    parkTrees: ['olive', 'stone_pine', 'cypress'],
    orchard: ['olive'],
  },
);
habitat(
  'asian_moist_forest',
  'Asian moist tropical forest',
  { biomes: [1], realms: ['Indomalayan'] },
  [['tropical_canopy', 5], 'forest_palm', 'tropical_emergent'],
  ['tropical_understory', 'bamboo'],
  ['fern'],
  {
    priority: 20,
    surface: wet,
    forestDensity: 190,
    stand: RAINFOREST_STAND,
    ...TROPICAL_TOWNS,
  },
);
// The Gangetic plains and the East Deccan are monsoon country: moist deciduous forest where any
// is left (sal stands), and otherwise farmland, village groves and avenues of mango, neem, peepal
// and jamun, 10–20 m tall. The rainforest set the rest of Indomalaya's moist forest takes (24 m
// canopy, 35 m emergents and forest palms) put trees half the Taj Mahal's height around Agra.
habitat(
  'south_asian_monsoon',
  'South Asian monsoon (moist deciduous) forest and groves',
  { ecoregions: [228, 238, 287] },
  [['avenue_evergreen', 3], ['dry_tropical', 3], 'tropical_canopy'],
  ['tropical_understory', 'scrub'],
  ['grass'],
  {
    priority: 40,
    surface: wet,
    forestDensity: 150,
    parkTrees: [['avenue_evergreen', 4], 'dry_tropical'],
    crownScale: 1.3,
  },
);
habitat(
  'oceanic_tropical',
  'Oceanic tropical forest',
  { biomes: [1, 2], realms: ['Oceania'] },
  [['tropical_canopy', 4], 'forest_palm'],
  ['tropical_understory'],
  ['fern'],
  {
    priority: 20,
    surface: wet,
    stand: RAINFOREST_STAND,
    parkTrees: ['coconut', 'tropical_understory'],
  },
);
habitat(
  'southern_rainforest',
  'Southern temperate rainforest',
  { biomes: [4], realms: ['Neotropic'] },
  ['southern_beech'],
  ['scrub'],
  ['fern'],
  {
    priority: 20,
    surface: wet,
    forestDensity: 170,
    ...SOUTHERN_TOWNS,
    stand: closedWood('southern_rainforest', 6.5, SOUTHERN_BEECHES),
  },
);
habitat(
  'siberian_boreal',
  'Eurasian boreal forest',
  { biomes: [6], realms: ['Palearctic'] },
  [['larch', 3], ['spruce', 3], 'birch'],
  ['heath'],
  ['alpine_grass'],
  {
    priority: 20,
    surface: cold,
    forestDensity: 120,
    stand: closedWood('siberian_boreal', 4.4, [
      ['larch', 3, [3.4, 5.2], [0.76, 1.02]],
      ['spruce', 2, [3, 4.8], [0.7, 0.98]],
      ['spruce.slender', 1, [2.6, 3.8], [0.76, 1.08]],
      ['birch', 1, [3.6, 5.4], [0.62, 0.84]],
    ]),
  },
);
// The hills of Japan, Korea's south and the Yangtze's are conifer more often than not: two fifths of
// Japan's woods are planted cedar and cypress, and Yakushima's cedars begin at 500 m. The Nansei
// islands (251) are filed with Indomalaya's rainforest, but theirs is this forest: evergreen oak and
// laurel, no taller than 20 m, where the rainforest's emergents and forest palms stood.
habitat(
  'east_asian_evergreen',
  'East Asian warm evergreen forest',
  { ecoregions: [251, 642, 643, 657, 670, 680, 681, 682] },
  [['warm_evergreen', 5], 'maple'],
  ['scrub', 'bamboo'],
  ['fern'],
  {
    priority: 40,
    surface: eastAsianTowns,
    forestDensity: 155,
    parkTrees: [
      ['warm_evergreen', 3],
      ['maple', 2],
    ],
    crownScale: 1.2,
    uplandTrees: [['sugi', 5], ['warm_evergreen', 2], 'maple'],
    uplandFrom: 400,
    uplandDensity: 260,
    stand: closedWood('east_asian_evergreen', 5.8, [
      ['warm_evergreen', 5, [6, 9.5], [0.76, 0.98]],
      ['warm_evergreen.spreading', 2, [7.5, 11], [0.7, 0.92]],
      ['maple', 1, [5.5, 8], [0.56, 0.76]],
    ]),
    uplandStand: closedWood('east_asian_evergreen', 5.8, [
      ['sugi', 4, [4.4, 6.6], [0.8, 1.02]],
      ['warm_evergreen', 2, [6, 9], [0.52, 0.7]],
      ['sugi.slender', 2, [3.8, 5.4], [0.88, 1.12]],
      ['maple', 1, [5.5, 8], [0.4, 0.54]],
    ]),
  },
);
habitat(
  'east_asian_deciduous',
  'East Asian deciduous and mixed forest',
  { ecoregions: [655, 666, 667, 669, 671, 677, 683] },
  [['oak', 3], ['beech', 2], ['maple', 2], 'birch'],
  ['scrub'],
  ['fern', 'grass'],
  {
    priority: 40,
    forestDensity: 145,
    parkTrees: ['maple', 'oak'],
    stand: closedWood('east_asian_deciduous', 6.5, [
      ['oak', 3, [6.5, 10.5], [0.74, 0.95]],
      ['beech', 2, [6, 9.5], [0.82, 1.04]],
      ['maple', 2, [5.6, 8.6], [0.6, 0.82]],
      ['birch', 1, [3.8, 5.8], [0.68, 0.9]],
    ]),
  },
);

// Europe's lowland towns and farmland hold about a third of the trees the eastern United States'
// do over the same mapped ground (canopy-shares.mjs), so they share its plants, not its density.
habitat(
  'european_broadleaf',
  'European broadleaf lowland',
  { realms: ['Palearctic'], biomes: [4] },
  [['oak', 3], ['beech', 2], 'birch'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'temperate',
    priority: 20,
    // The Black Forest, the Vosges, the Jura, the Harz and the Bohemian hills are spruce and fir
    // with beech among them; drawn as the lowland's oaks they were neither dark nor pointed.
    uplandTrees: [
      ['spruce', 5],
      ['fir', 3],
      ['beech', 2],
    ],
    uplandDensity: 420,
    stand: closedWood('european_broadleaf', 5.6, OAK_WOOD),
    uplandStand: closedWood('european_broadleaf', 5.6, HILL_CONIFERS),
  },
);
// Britain, Ireland, the Low Countries and Atlantic France: the same towns on ground that stays green.
habitat(
  'atlantic_lowland',
  'Atlantic European lowland',
  { ecoregions: [651, 663, 664, 672, 691] },
  [['oak', 3], ['beech', 2], 'birch'],
  ['scrub'],
  ['grass', 'fern'],
  { variantOf: 'temperate', priority: 40, stand: closedWood('atlantic_lowland', 6.5, OAK_WOOD) },
);
// RESOLVE files the eastern prairies, the southeastern coastal plain, the Pampas and the Willamette
// under temperate grassland, for what grew there before the plough. What stands there now is town
// canopy, oak and river-bottom woods and pine plantation, under rain that keeps the grass green, so
// none of them takes the steppe's dry ground or its poplars.
habitat(
  'prairie_parkland',
  'Prairie parkland and river-bottom woods',
  { ecoregions: [387, 388, 389, 390, 392, 395, 397, 401] },
  [['oak', 4], ['cottonwood', 2], 'maple'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'temperate',
    priority: 40,
    forestDensity: 130,
    parkTrees: [['oak', 3], ['street_maple', 3], 'maple'],
    riparian: [
      ['cottonwood', 3],
      ['willow', 2],
    ],
  },
);
habitat(
  'southeastern_pine',
  'Southeastern pine and oak woodland',
  { ecoregions: [347, 363, 393, 399, 400] },
  [['pine', 4], ['oak', 2], 'warm_evergreen'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'temperate',
    priority: 40,
    forestDensity: 165,
    parkTrees: [['oak', 3], ['pine', 2], 'warm_evergreen'],
    riparian: [['willow', 2], 'cottonwood'],
    stand: closedWood('southeastern_pine', 6, [
      ['pine', 4, [5, 8], [0.8, 1.02]],
      ['oak', 2, [6.5, 10], [0.56, 0.76]],
      ['pine.slender', 1, [4.4, 6.6], [0.86, 1.1]],
      ['warm_evergreen', 1, [6, 9], [0.52, 0.72]],
    ]),
  },
);
// The north woods, from Lake Superior to Maine and the Maritimes: spruce and fir among birch, maple
// and pine. The continent's plain temperate forest (oak, beech, birch) has no conifer in it.
habitat(
  'northwoods',
  'Great Lakes and Acadian mixed forest',
  { ecoregions: [333, 338, 344] },
  [['spruce', 3], ['birch', 3], ['maple', 2], ['pine', 2], 'fir'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'temperate',
    priority: 40,
    forestDensity: 175,
    parkTrees: [['maple', 2], ['spruce', 2], 'birch', 'pine'],
    riparian: [['alder', 2], 'birch'],
    stand: closedWood('northwoods', 5.4, [
      ['spruce', 2, [4, 6.2], [0.76, 1.02]],
      ['birch', 2, [5.4, 8], [0.72, 0.92]],
      ['maple', 2, [6.8, 10], [0.74, 0.94]],
      ['pine', 1, [6.2, 9.4], [0.9, 1.16]],
      ['maple.spreading', 1, [8, 11], [0.7, 0.9]],
      ['spruce.slender', 1, [3.4, 5], [0.82, 1.08]],
    ]),
  },
);
// The Pampas had no trees of their own: estancia groves, windbreaks and avenues are planted
// eucalyptus, poplar and willow, and the cities' streets and parks evergreen and broadleaf shade.
habitat(
  'pampas',
  'Pampas grassland and planted groves',
  { ecoregions: [575, 576] },
  [['eucalyptus', 3], 'poplar', 'willow'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'temperate',
    priority: 40,
    forestDensity: 110,
    parkTrees: [['avenue_evergreen', 3], ['street_maple', 2], 'eucalyptus'],
    riparian: [['willow', 3], 'poplar'],
  },
);
habitat(
  'willamette',
  'Willamette oak and fir valley',
  { ecoregions: [403] },
  [['douglas_fir', 4], ['oak', 2], 'bigleaf_maple'],
  ['scrub'],
  ['grass', 'fern'],
  {
    variantOf: 'pacific_coastal',
    priority: 40,
    forestDensity: 160,
    parkTrees: [['douglas_fir', 3], ['bigleaf_maple', 2], ['street_maple', 2], 'oak'],
    riparian: [['cottonwood', 3], ['alder', 2], 'willow'],
    residentialTrees: 50,
    openTrees: 45,
    crownScale: 1.2,
    stand: closedWood('willamette', 6.4, [
      ['douglas_fir', 4, [6, 9.5], [0.84, 1.08]],
      ['oak', 2, [7, 11], [0.42, 0.56]],
      ['bigleaf_maple', 1, [8, 12], [0.48, 0.64]],
    ]),
  },
);
// Caribbean Venezuela and Colombia, the Netherlands Antilles and the Motagua valley: dry forest and
// thorn scrub whose towns stand under rain trees, mangoes and palms. The American desert's mesquite
// and bare ground stood in Caracas's parks and on the green wall of the Ávila. Its mangrove coast
// keeps the mangrove habitat.
habitat(
  'caribbean_dry_forest',
  'Caribbean dry forest and thorn scrub',
  { ecoregions: [597, 599, 602, 603, 605, 606] },
  [['dry_tropical', 3], ['tropical_understory', 2], 'acacia'],
  [['scrub', 4], ['dry_scrub', 2], 'column_cactus'],
  ['dry_grass'],
  {
    variantOf: 'rainforest',
    priority: 40,
    surface: dry,
    forestDensity: 130,
    openTrees: 14,
    parkTrees: [['avenue_evergreen', 3], ['tropical_canopy', 0.5], 'coconut'],
    homeTrees: [['avenue_evergreen', 2], ['fruit_tree', 2], 'coconut'],
    riparian: ['avenue_evergreen'],
    crownScale: 1.25,
  },
);
// The Sundarbans' mangrove polygon reaches some 80 km inland over the Bengal delta's villages
// (Bagerhat, Khulna, Barisal): coconut, betel-like palms and mango groves round ponds and rice,
// with mangrove only where the map says so.
habitat(
  'bengal_delta',
  'Bengal delta village groves',
  { ecoregions: [323] },
  [['avenue_evergreen', 3], ['coconut', 2], 'forest_palm', 'tropical_understory'],
  ['tropical_understory', 'bamboo'],
  ['grass', 'fern'],
  {
    variantOf: 'south_asian_monsoon',
    priority: 40,
    surface: wet,
    forestDensity: 170,
    openTrees: 40,
    residentialTrees: 60,
    parkTrees: [
      ['avenue_evergreen', 3],
      ['coconut', 2],
    ],
    homeTrees: [['coconut', 2], ['avenue_evergreen', 2], 'fruit_tree'],
    riparian: ['coconut'],
    crownScale: 1.2,
  },
);

// What washes up and grows on beaches, on top of each habitat's own plants (the `shore` channel):
// much the same along most of the world's coasts, so kept once rather than in every habitat. A
// wrack line of seaweed, shells and cobbles a few metres above the water, driftwood above it, and
// dune grass (or, in the tropics, creeping beach vines) at the back of the beach.
function shore(name, title, match, priority, { wrack, driftwood, back }) {
  const id = `molen.ecology.scatter.shore_${name}`;
  const rule = (ruleId, names, density, layer, extra) => ({
    id: ruleId,
    classes: ['beach', 'sand'],
    densityPerHectare: density,
    minSpacing: layer === 'groundcover' ? 0.6 : 4,
    slopeMax: 0.5,
    populations: populations(names),
    layer,
    ...extra,
  });
  scatters.push({
    format: 'molen/scatter@1',
    id,
    version: 1,
    title,
    // Never the ground's: a composed scatter takes its surface from a habitat.
    surface: { default: '#929f73', colors: {} },
    defaults: {
      avoid: { roads: 1.5, buildings: 2, water: 2 },
      slopeMax: 0.5,
      lod: { keepByTier: [1, 0.45, 0.18, 0.06], maxInstancesPerBatch: 12_000 },
    },
    rules: [
      // Urban beaches are often a strip 10-30 m wide between the water and a promenade.
      rule('wrack', wrack, 1400, 'groundcover', {
        nearWater: { maxDistance: 12 },
        clustering: { scale: 25, threshold: 0.15, contrast: 1.8, seedOffset: 61, detailScale: 4 },
      }),
      rule('driftwood', driftwood, name === 'tropical' ? 6 : 30, 'understory', {
        minSpacing: 3,
        nearWater: { maxDistance: 25 },
        avoid: { roads: 2, buildings: 2, water: 2.5 },
        clustering: { scale: 60, threshold: 0.1, contrast: 1.5, seedOffset: 62 },
      }),
      rule('back_beach', back, 700, 'groundcover', {
        nearWater: { maxDistance: 200 },
        avoid: { roads: 1, buildings: 1, water: 9 },
        clustering: { scale: 30, threshold: 0.3, contrast: 2, seedOffset: 63, detailScale: 5 },
      }),
    ],
  });
  profiles.push({ id: `molen.ecology.shore.${name}`, title, priority, match, shore: id });
}
shore('temperate', 'Temperate and cold shores', {}, 0, {
  wrack: [['beach_wrack', 4], 'shell_litter'],
  driftwood: [['driftwood', 3], 'beach_stones'],
  back: ['dune_grass'],
});
shore('tropical', 'Tropical shores', { biomes: [1, 2, 3, 7, 14] }, 1, {
  wrack: [['shell_litter', 3], 'beach_wrack', 'beach_stones'],
  driftwood: ['driftwood'],
  back: ['beach_vine'],
});

// Tall Scots pines are part of the Woodland Cemetery's inscribed landscape. Apply them only to
// mapped forest, with the surrounding temperate palette still used for lawns and gardens.
const temperate = scatters.find(({ id }) => id === 'molen.ecology.scatter.temperate');
const stockholmWoodland = 'molen.ecology.scatter.stockholm_woodland';
const cemeteryRules = new Set([
  'forest',
  'scrub',
  'park',
  'open',
  'open_trees',
  'brush_layer',
  'open_brush',
  'understory',
  'herb_patches',
  'forest_floor',
  'forest_debris',
  'meadow',
  'wetland',
  'wetland_floor',
  'lawn_flowers',
  'park_shrubs',
  'park_beds',
  'verge_brush',
  'verge_grass',
]);
scatters.push({
  ...temperate,
  id: stockholmWoodland,
  title: 'Woodland Cemetery Scots pine forest',
  doc: 'https://whc.unesco.org/en/list/558/',
  rules: temperate.rules
    .filter(({ id }) => cemeteryRules.has(id))
    .map((rule) => {
      if (rule.id === 'forest')
        return {
          ...rule,
          populations: populations([['scots_pine_woodland', 8], 'birch', 'spruce']),
          // A burial ground under single tall pines, not a closed wood.
          stand: undefined,
        };
      // Managed burial areas are open between the trunks, with low shrubs and ground plants.
      if (rule.id === 'brush_layer')
        return {
          ...rule,
          densityPerHectare: 300,
          populations: rule.populations.map((entry) => ({
            ...entry,
            scale: { min: 0.5, max: 0.82 },
          })),
        };
      return rule;
    }),
});
profiles.push({
  id: 'molen.ecology.habitat.stockholm_woodland',
  title: 'Woodland Cemetery, Stockholm',
  priority: 50,
  match: { regions: ['site.stockholm.skogskyrkogarden'] },
  scatter: stockholmWoodland,
  // Every habitat carries a farmland mix; this one keeps the surrounding temperate defaults.
  agriculture: agricultureForHabitat('temperate'),
});

// Wild and farmed ground takes its measured color, last, so every palette above gets it. The labels
// are `fixed`: a host's one palette for the whole world would paint them all as its own country.
// Palettes matched to photographs keep their wild ground, and `fixed` open ground is a town's.
const matchedPalettes = new Set(['pacific_coastal', 'pacific_hypermaritime', 'aravalli_thorn']);
const WET_LIFT = 6;
const BARREN_LIFT = 17;
const SOIL_LIFT = 13;
const FLOOR_LIFT = 5;
const measuredSurface = (name, surface) => {
  const ground = measuredGround[name] ?? {};
  const labels = measuredLabels[name] ?? {};
  const matched = matchedPalettes.has(name);
  // Crops and scrub are painted where a map says so and where a classification does: both readings.
  const read = (label) =>
    ground[label] && labels[label]
      ? mixed(ground[label], labels[label], 0.5)
      : (ground[label] ?? labels[label]);
  const farmland = paintedGround(read('farmland') ?? measuredFarmland);
  const wild = matched ? {} : { ...ground };
  delete wild.farmland;
  if (!matched && read('scrub')) wild.scrub = read('scrub');
  const colors = {
    farmland,
    crop: farmland,
    vineyard: farmland,
    wetland: paintedGround(labels.wetland ?? measuredWetland, WET_LIFT),
  };
  // The floor under planted woods: their own shade is not on it where trees cast none (far off).
  if (!matched && measuredWoods[name]) {
    colors.forest = paintedGround(measuredWoods[name], FLOOR_LIFT);
    colors.wood = colors.forest;
  }
  for (const [label, hex] of Object.entries(wild)) colors[label] = paintedGround(hex);
  if (!matched) {
    if (labels.meadow) colors.meadow = paintedGround(labels.meadow);
    else if (colors.grassland) colors.meadow = colors.grassland;
    colors.bare_rock = paintedGround(labels.bare_rock ?? ground.barren ?? measuredRock);
    if (labels.sand) colors.sand = paintedGround(labels.sand);
  }
  colors.beach = paintedGround(labels.beach ?? measuredBeach);
  // Too little bare ground to measure: worn earth among that grass, not a desert's pale stone.
  if (wild.grassland && !wild.barren) colors.barren = paintedGround(wild.grassland, BARREN_LIFT);
  // Too little scrub to measure: its grassland, a little darker.
  if (wild.grassland && !wild.scrub) colors.scrub = paintedGround(wild.grassland, 5);
  const fixed = [...new Set([...(surface.fixed ?? []), ...Object.keys(colors)])];
  // What nothing names is mostly rough grass.
  const open =
    colors.grassland && !surface.fixed?.includes('open_ground') ? colors.grassland : undefined;
  return {
    ...surface,
    ...(open ? { default: open } : {}),
    colors: { ...surface.colors, ...(open ? { open_ground: open } : {}), ...colors },
    fixed,
  };
};
// Yards matched to orthophotos of their own: Puget Sound's, and Yuma's of gravel and dry soil.
const matchedYards = new Set([
  'pacific_coastal',
  'pacific_hypermaritime',
  'desert',
  'american_desert',
  'sonoran',
]);
// Lawns take the color of the habitat's own town grass, so a park in Delhi is not a park in Dublin.
// Not `fixed`: how green its turf is stays a host's to say. Labels a palette fixes are not lawn there.
const withLawns = (name, surface) => {
  const turf = turfColor(surface.colors.grass);
  // Delhi's lawns were matched to photographs of their own; its courses are watered like any.
  const lawns =
    name === 'aravalli_thorn'
      ? { golf_course: turf, pitch: turf }
      : { golf_course: turf, pitch: turf, ...lawnColors(name) };
  if (matchedYards.has(name)) delete lawns.residential;
  // Straw belongs to its own season; the rest of the year that grass is as green as a park's.
  if (lawns.park && surface.seasons?.some(({ colors: season }) => season.grass))
    lawns.grass = lawns.park;
  const own = Object.entries(lawns).filter(([label]) => !surface.fixed?.includes(label));
  return { ...surface, colors: { ...surface.colors, ...Object.fromEntries(own) } };
};
// The habitat's rivers, open water and ponds as measured, except where a color was matched to
// photographs.
const withWater = (name, { water: _, river: __, pond: ___, ...surface }, matched) => {
  const { river, open, pond = measuredPond } = measuredWater[name] ?? {};
  const water = matched ?? (open && waterTint(open));
  return {
    ...surface,
    ...(water ? { water } : {}),
    ...(river ? { river: waterTint(river, true) } : {}),
    pond: waterTint(pond, true),
  };
};
const matchedWater = new Map(scatters.map((scatter) => [scatter.id, scatter.surface?.water]));
for (const scatter of scatters) {
  const own = scatter.id.split('.').at(-1);
  if (own.startsWith('shore_') || own === 'ice' || !scatter.surface) continue;
  const name = own === 'stockholm_woodland' ? 'boreal' : own;
  scatter.surface = withWater(
    name,
    withLawns(name, measuredSurface(name, scatter.surface)),
    matchedWater.get(scatter.id),
  );
}
for (const profile of profiles) {
  const name = profile.id.split('.').at(-1);
  const base = scatters.find((scatter) => scatter.id === profile.scatter);
  if (base === undefined || base.id.endsWith(`.${name}`)) continue;
  if (!measuredGround[name] && !measuredWater[name] && !measuredLawns[name]) continue;
  const matched = profile.surface ? profile.surface.water : matchedWater.get(base.id);
  const surface = profile.surface ?? base.surface;
  profile.surface = withWater(
    name,
    withLawns(name, measuredGround[name] ? measuredSurface(name, surface) : surface),
    matched,
  );
}
// Worn ground round houses (molen-terrain's `TERRAIN_YARD_GROUND`): the drives, patios, trodden
// paths and thin grass that satellites see between the houses of every town, where a residential
// color alone is all lawn. Over 30 neighbourhoods on six continents (Copernicus Sentinel-2, where
// ESA WorldCover says built; December 2026) it is a warm neutral a little lighter than the lawn, and
// leans only slightly toward the country round it: a -2, b 8 in Dortmund and Hilversum, 0, 9 in
// Cupertino, 1, 10 in Cairo, 2, 7 in Nairobi, 6, 11 in Ankara. So most of the color is the same
// everywhere, with a fifth of the lawn's cast and a quarter of the open ground's. Residential
// ground that is earth or paving already (a desert's, an African or a Japanese town's) needs none.
const YARD_LIGHTER = 4;
const yardColor = (lawn, open) => {
  const [l, a, b] = toLab(lawn);
  const [, openA, openB] = toLab(open);
  return fromLab([l + YARD_LIGHTER, 0.2 * a + 0.25 * openA, 3.5 + 0.2 * b + 0.12 * openB]);
};
for (const entry of [...scatters, ...profiles]) {
  const { surface } = entry;
  if (!surface?.colors?.residential || surface.fixed?.includes('residential')) continue;
  const lawn = surface.colors.residential;
  const [, a] = toLab(lawn);
  if (a > -1 && lawn !== surface.colors.grass) continue;
  entry.surface = {
    ...surface,
    colors: {
      ...surface.colors,
      yard: yardColor(lawn, surface.colors.open_ground ?? surface.default),
    },
  };
}
// Town ground north of the Mediterranean. In orthophotos of 46 zoom-15 tiles of Dutch, German, Swiss
// and Belgian towns the ground between buildings (courts, setts, sheds' roofs, their shade) reads
// 3 to 22 L* darker than the streets, where in Spain and the United States it is as light or
// lighter; drawn with the shared paving it stood 25 lighter. Fixed: a host's one paving for all
// the world would bring that back.
const northernTownGround = {
  urban_ground: '#72706b',
  urban_area: '#7f7c75',
  commercial: '#87837a',
  retail: '#87837a',
  civic: '#8b877d',
  industrial: '#7d7972',
};
const northernTowns = new Set(['european_broadleaf', 'atlantic_lowland', 'siberian_boreal']);
for (const entry of [...scatters, ...profiles]) {
  if (!entry.surface || !northernTowns.has(entry.id.split('.').at(-1))) continue;
  entry.surface = {
    ...entry.surface,
    colors: { ...entry.surface.colors, ...northernTownGround },
    fixed: [...new Set([...(entry.surface.fixed ?? []), ...Object.keys(northernTownGround)])],
  };
}
// Named waters whose reading differs from the rivers and lakes around them.
const waters = waterCourses.flatMap(({ id, title, reach, path }) => {
  const { river, open } = measuredCourses[id] ?? {};
  if (!river && !open) return [];
  return [
    {
      id: `molen.ecology.water.${id}`,
      title,
      path,
      reach: reach * 1000,
      ...(open ? { water: waterTint(open) } : {}),
      ...(river ? { river: waterTint(river, true) } : {}),
    },
  ];
});

// Grazed and mown fields: the country's mapped meadows, else its wild grass.
const pastureOf = (name) => measuredLabels[name]?.meadow ?? measuredGround[name]?.grassland;
// The soil between rows, a little paler than the field it lies in; a mix with its own keeps it.
const withSoil = (profile, name) =>
  profile.agriculture && !profile.agriculture.soil
    ? {
        ...profile,
        agriculture: {
          ...profile.agriculture,
          soil: paintedSoil(measuredGround[name]?.farmland ?? measuredFarmland, SOIL_LIFT),
          ...(pastureOf(name) ? { pasture: paintedGround(pastureOf(name)) } : {}),
        },
      }
    : profile;
const agriculturalProfiles = agricultureOverrides(
  JSON.parse(await readFile(new URL('ecoregions.json', root), 'utf8')).regions,
);
const doc = {
  format: 'molen/regional-catalog@1',
  id: 'molen.ecology.regional',
  version: 1,
  title: 'Global habitat and procedural plant foundation',
  requires: [],
  overrides: [],
  profiles: [
    ...profiles.map((profile) => withSoil(profile, profile.id.split('.').at(-1))),
    ...agriculturalProfiles.map((profile) =>
      withSoil(profile, FARMED_GROUND[profile.id.split('.').at(-1)]),
    ),
  ],
  scatters,
  waters,
  plants: plants.map(plantedTones),
  crops: agricultureCrops().map(croppedTones),
};
// This generated download is read through its authoring source; keep the existing data budget.
const bytes = `${JSON.stringify(doc)}\n`;
const destination = new URL('regional.catalog.json', root);
if (process.argv.includes('--check')) {
  if ((await readFile(destination, 'utf8')) !== bytes)
    throw new Error('Regional catalog is stale; run content/ecology/source/build-catalog.mjs');
} else await writeFile(destination, bytes);
console.log(
  JSON.stringify({
    file: fileURLToPath(destination),
    plants: plants.length,
    habitats: profiles.length,
    bytes: Buffer.byteLength(bytes),
  }),
);

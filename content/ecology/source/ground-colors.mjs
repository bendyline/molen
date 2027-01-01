/**
 * Wild and farmed ground, as satellites see it: the median surface reflectance of each habitat's
 * scrub, grassland, cropland and bare ground, as sRGB.
 *
 * Measured (December 2026) from Sentinel-2 L2A scenes of the growing season (2024 to 2026) at
 * points of each ESA WorldCover 2021 class, 5 to 14 points a habitat. Contains modified Copernicus
 * Sentinel data; WorldCover is CC BY 4.0. The palettes had one straw farmland for the whole world,
 * 25 to 45 CIELAB units from any of these, and drew dry grass and scrub green where it is red-brown.
 *
 * `paintedGround` lifts a reading to a palette color. A 10 m pixel holds the shade between plants
 * that molen draws for itself, and palettes matched to photographs (the Pacific coast, Africa's
 * towns) stand 3 to 10 L* above the reading beside them, with a little more chroma. Sunlight then
 * yellows it, the more the lighter it is: over 20 places drawn in December 2026 crowns stood b* 4
 * past their reading in these terms, grass 6 and pale dry pasture 8. So `SUNLIGHT` comes off first,
 * as it does for roofs (roof-tones.mjs). It reddens earth and straw a little too: dry ground at
 * Paphos, in Montana and in the Magaliesberg was drawn a* 1.5 to 2.6 past its reading, tan turned
 * salmon, so `SUNLIGHT_RED` comes off what is warm already.
 */
import { fromLab, toLab } from './lab.mjs';

export const measuredGround = {
  african_desert: { scrub: '#66584f', grassland: '#736153', barren: '#7d6f5e' },
  african_mangrove: { scrub: '#3f4932', grassland: '#575043' },
  african_moist_forest: { scrub: '#4f5038', grassland: '#4f473a' },
  african_savanna: {
    scrub: '#594f44',
    grassland: '#594f45',
    farmland: '#545042',
    barren: '#a2816b',
  },
  american_desert: { scrub: '#73675e', grassland: '#716256', barren: '#8b7a6c' },
  aravalli_thorn: {
    scrub: '#787362',
    grassland: '#777360',
    farmland: '#5f5a4d',
    barren: '#948570',
  },
  asian_moist_forest: { grassland: '#4e4839', farmland: '#5b5545' },
  atlantic_lowland: { grassland: '#3d4c36', farmland: '#5b5745' },
  atacama: { barren: '#8c796c' },
  australian_arid: { scrub: '#725545', grassland: '#7c5c4d', barren: '#846857' },
  australian_heath: { scrub: '#615546', grassland: '#766051', farmland: '#7e6a5b' },
  australian_woodland: { grassland: '#65594f', farmland: '#555043' },
  bengal_delta: { grassland: '#535548', farmland: '#52544b' },
  boreal: { scrub: '#3d3f30', grassland: '#464839' },
  california_chaparral: {
    scrub: '#63584d',
    grassland: '#716155',
    farmland: '#4c4e3e',
    barren: '#807367',
  },
  caribbean_dry_forest: { scrub: '#575042', grassland: '#5d5649' },
  desert: { scrub: '#7a6a5d', grassland: '#7a6b5a', farmland: '#5d5346', barren: '#a98d72' },
  dry_forest: { scrub: '#5c4e41', grassland: '#645444', farmland: '#645a50' },
  east_asian_deciduous: { grassland: '#384d34', farmland: '#444a3b' },
  east_asian_evergreen: { grassland: '#56564c', farmland: '#47513f' },
  european_broadleaf: { grassland: '#635a4b', farmland: '#444f3c', barren: '#937c67' },
  flooded_grassland: {
    scrub: '#5d5444',
    grassland: '#4f4c3e',
    farmland: '#3e4832',
    barren: '#a69077',
  },
  fynbos: { scrub: '#574e41', grassland: '#5c5243', farmland: '#7f6a5a' },
  madagascar_spiny: { scrub: '#575142', grassland: '#645843', farmland: '#6b5c50' },
  mangrove: { grassland: '#55554f' },
  mediterranean: { scrub: '#63554a', grassland: '#6a564a', farmland: '#554b3e', barren: '#7f7362' },
  mediterranean_basin: {
    scrub: '#625b49',
    grassland: '#816e5b',
    farmland: '#76624f',
    barren: '#977d65',
  },
  montane_grassland: {
    scrub: '#4d4838',
    grassland: '#52533e',
    farmland: '#645f50',
    barren: '#837665',
  },
  northwoods: { grassland: '#334330' },
  nz_northern_forest: { grassland: '#414a37' },
  nz_tussock: { grassland: '#484a36', farmland: '#484938' },
  pacific_coastal: { grassland: '#384737', barren: '#6b6660' },
  pacific_hypermaritime: { grassland: '#35402e' },
  pampas: { scrub: '#4f4b3c', grassland: '#504f3e', farmland: '#545440' },
  prairie_parkland: { grassland: '#565348', farmland: '#364237' },
  rainforest: { grassland: '#454938', farmland: '#4a4a37' },
  sahelian_savanna: {
    scrub: '#5b5444',
    grassland: '#89745d',
    farmland: '#826a53',
    barren: '#ba9e81',
  },
  savanna: { scrub: '#4b4b3b', grassland: '#484a38', farmland: '#63574a' },
  siberian_boreal: { grassland: '#3f4631' },
  sonoran: { scrub: '#827263', barren: '#95816f' },
  south_asian_monsoon: { grassland: '#585649', farmland: '#59594b' },
  southeastern_pine: { grassland: '#525241', farmland: '#525144' },
  southern_beech_forest: { grassland: '#454e36' },
  southern_rainforest: { grassland: '#474c3a', barren: '#676459' },
  steppe: { scrub: '#635b4f', grassland: '#61564a', farmland: '#514a3c' },
  sudanian_savanna: {
    scrub: '#594e41',
    grassland: '#655447',
    farmland: '#6e5d4d',
    barren: '#8d705b',
  },
  temperate: { grassland: '#3e4e3c', farmland: '#525042' },
  temperate_conifers: { grassland: '#4d4e3d', barren: '#76705e' },
  tropical_conifers: { scrub: '#545444', grassland: '#5c5c4c', farmland: '#5b5847' },
  tundra: { grassland: '#414030', barren: '#655f55' },
  willamette: { grassland: '#5c5345', farmland: '#746555' },
};

/**
 * Grass in towns, the same way: WorldCover's grassland within 1.5 to 8 km of the middle of each
 * habitat's cities (5 to 14 points). Parks, verges, lawns and vacant lots together, in the growing
 * season: about half as green as the lawns palettes drew, and no greener than the country round it
 * where nobody waters.
 */
export const measuredLawns = {
  temperate: '#474d3e',
  african_desert: '#695b49',
  african_mangrove: '#605742',
  african_moist_forest: '#51503e',
  african_savanna: '#564e3e',
  american_desert: '#5b5344',
  aravalli_thorn: '#837566',
  asian_moist_forest: '#54544c',
  atlantic_lowland: '#474e3b',
  australian_arid: '#6b614f',
  australian_heath: '#70634f',
  australian_woodland: '#5c5846',
  boreal: '#4d4c3f',
  california_chaparral: '#6c5a51',
  caribbean_dry_forest: '#545243',
  desert: '#796c5b',
  dry_forest: '#545244',
  east_asian_deciduous: '#495443',
  east_asian_evergreen: '#505744',
  european_broadleaf: '#464b39',
  flooded_grassland: '#4d543e',
  fynbos: '#675748',
  madagascar_spiny: '#5b5047',
  mangrove: '#535845',
  mediterranean: '#514d3d',
  mediterranean_basin: '#7c6b58',
  montane_grassland: '#585043',
  northwoods: '#484e40',
  nz_northern_forest: '#525344',
  nz_tussock: '#424c36',
  oceanic_tropical: '#4a533e',
  pacific_coastal: '#575045',
  pacific_hypermaritime: '#3d4032',
  pampas: '#4f5040',
  prairie_parkland: '#4f5745',
  rainforest: '#434d3b',
  sahelian_savanna: '#89785e',
  savanna: '#554b3c',
  siberian_boreal: '#3f4935',
  south_asian_monsoon: '#575c47',
  southeastern_pine: '#535846',
  southern_beech_forest: '#605c4d',
  southern_rainforest: '#464d39',
  steppe: '#504f41',
  sudanian_savanna: '#70604d',
  temperate_conifers: '#484e3a',
  tropical_conifers: '#484b36',
  tundra: '#484a3c',
  willamette: '#565445',
};

/**
 * Grass inside mapped parks and gardens of the same cities: OpenStreetMap's `leisure=park` where
 * WorldCover sees grassland, 8 to 12 points a habitat (Copernicus Sentinel-2, growing season;
 * December 2026). Where towns are dry their parks are watered: from Brisbane to Cape Town they read
 * a* 3 to 8 greener than the towns' other grass. Europe's read a little browner than it.
 */
export const measuredParks = {
  african_desert: '#645c4d',
  african_mangrove: '#5c5943',
  african_moist_forest: '#5d5a4b',
  african_savanna: '#63584c',
  american_desert: '#605d4f',
  asian_moist_forest: '#605f53',
  atlantic_lowland: '#585343',
  australian_arid: '#5d5e4d',
  australian_heath: '#62634a',
  australian_woodland: '#585a45',
  boreal: '#424d37',
  california_chaparral: '#635d50',
  caribbean_dry_forest: '#525746',
  dry_forest: '#706a59',
  east_asian_deciduous: '#5a5f4c',
  east_asian_evergreen: '#676555',
  european_broadleaf: '#565243',
  flooded_grassland: '#575e46',
  fynbos: '#525341',
  mangrove: '#515b48',
  mediterranean: '#575443',
  mediterranean_basin: '#716653',
  montane_grassland: '#535744',
  northwoods: '#4a4b3d',
  nz_northern_forest: '#505441',
  nz_tussock: '#424c34',
  oceanic_tropical: '#4c5742',
  pacific_coastal: '#504e3f',
  pampas: '#575542',
  prairie_parkland: '#485240',
  rainforest: '#4e5749',
  sahelian_savanna: '#766a59',
  savanna: '#50523c',
  siberian_boreal: '#404b3a',
  south_asian_monsoon: '#60594d',
  southeastern_pine: '#454e3c',
  southern_beech_forest: '#4d533b',
  southern_rainforest: '#545643',
  steppe: '#4f5641',
  sudanian_savanna: '#7b6c55',
  temperate: '#4c503b',
  temperate_conifers: '#4b5241',
  tropical_conifers: '#5c5544',
  tundra: '#4d4e42',
  willamette: '#4d513a',
};

/**
 * A golf course, which is watered wherever it lies: the median of 50 zoom-15 tiles with one, in 22
 * habitats from Phoenix and Brisbane to Fife and Hokkaido (Copernicus Sentinel-2, growing season;
 * December 2026). It is L* 33, a* -9, b* 11, and half of them within 3 of that, where the open
 * ground beside runs from a* -14 to 5. Only the driest (the Outback, Arizona in part) read browner.
 */
const COURSE = '#475238';
/** a* above which grass is dry. */
const DRY = -1;
/** Green grass gains more color without its shade than dry grass, whose straw shows through both. */
const LAWN_CHROMA = { green: 1.5, dry: 1.2 };

/**
 * Ground between homes is that grass with paths, drives, sheds and the shade of walls among it:
 * how much of its color is left, and how much darker it reads.
 */
const YARD = { lawn: 0.7, shade: 4 };

/** Halfway, or `share` of the way, from one color to another as the eye sees them. */
export const mixed = (one, other, share) => {
  const [a, b] = [toLab(one), toLab(other)];
  return fromLab(a.map((v, i) => v + (b[i] - v) * share));
};

/**
 * Mown grass has no shade in it that the World draws for itself, and stands lighter than wild. The
 * sun yellows it like any ground (`unlit`): without that, parks from Brisbane to Kinderdijk were
 * drawn b* 6 to 9 past their palette, and dull grass turned straw. A lawn stays at least as yellow
 * as it is green, though, as every leaf is: Korea's deep green came out teal.
 */
function paintedLawn(hex) {
  const [l, a, b] = toLab(hex);
  const chroma = a > DRY ? LAWN_CHROMA.dry : LAWN_CHROMA.green;
  const [light, red, yellow] = unlit([l + Math.max(4, (58 - l) / 2), a * chroma, b * chroma]);
  return fromLab([light, red, Math.max(yellow, -red)]);
}

/** A laid-out sports field: fed, watered and mown, so greener than the grass round it. */
const PLAYED = { turf: '#667c49', share: 0.4 };

/** Golf courses and pitches among lawns painted `grass`: watered, or that grass where it is greener. */
export function turfColor(grass) {
  const watered = paintedLawn(COURSE);
  return toLab(grass)[1] < toLab(watered)[1] ? grass : watered;
}

/**
 * A habitat's lawns by class: unwatered grass as measured; parks and gardens halfway from what their
 * grass reads as to watered turf, since a 10 m pixel of a park has paths, beds and shade in it, or
 * that reading where it is greener; pitches and golf courses watered; and the yards between homes.
 */
export function lawnColors(name) {
  const reading = measuredLawns[name];
  if (!reading) return {};
  const grass = paintedLawn(reading);
  const parks = measuredParks[name] ?? reading;
  const greener = toLab(parks)[1] < toLab(COURSE)[1];
  const park = paintedLawn(greener ? parks : mixed(parks, COURSE, 0.5));
  const turf = turfColor(grass);
  const [l, a, b] = toLab(grass);
  const yard = fromLab([l - YARD.shade, a * YARD.lawn, b * YARD.lawn]);
  return {
    grass,
    cemetery: grass,
    recreation_ground: grass,
    village_green: grass,
    park,
    garden: park,
    zoo: park,
    playground: park,
    pitch: turf,
    golf_course: turf,
    // One bright green for the world's fields stood out of a Welsh valley like a sign.
    sports_turf: mixed(turf, PLAYED.turf, PLAYED.share),
    residential: yard,
  };
}

/**
 * Ground as maps label it, measured the same way at points inside OpenStreetMap's own areas (4 to 8
 * a habitat). Left out: readings that disagree by more than 10, and those half of whose points
 * stand under trees by WorldCover, which read the crowns and not the ground (the Southeast's
 * mapped wetland is mostly swamp forest, and painted its open marsh as dark as treetops). A label
 * and WorldCover's class of the same name are not the same ground: Europe's mapped meadows are
 * mown hay fields, much greener than the grass a classifier finds between things, and mapped
 * wetland is darker than dry marsh.
 */
export const measuredLabels = {
  african_desert: { beach: '#a79d90', farmland: '#67614a', scrub: '#7a6d5d', sand: '#957c67' },
  african_mangrove: { beach: '#938774', farmland: '#4a4f42', wetland: '#353d2c' },
  african_savanna: { beach: '#847a6b', meadow: '#4f4b3a', wetland: '#49463c', scrub: '#635947' },
  american_desert: { beach: '#7c786e', farmland: '#665c51', scrub: '#696256', sand: '#7d6e62' },
  aravalli_thorn: { beach: '#8b7f6e', farmland: '#6f6654', wetland: '#7d7361', scrub: '#706754' },
  asian_moist_forest: { beach: '#9d8e7b', wetland: '#2a422c' },
  atacama: { beach: '#918981', farmland: '#7e7064', wetland: '#8c786d' },
  atlantic_lowland: {
    beach: '#958f7c',
    farmland: '#4d503d',
    meadow: '#454b3a',
    wetland: '#353b2f',
  },
  australian_arid: { beach: '#96806b', scrub: '#6e5041' },
  australian_heath: {
    beach: '#b8aa9a',
    farmland: '#776356',
    meadow: '#6a5b4e',
    wetland: '#61524d',
    scrub: '#635042',
  },
  australian_woodland: { beach: '#8c8572', farmland: '#585246', meadow: '#696150' },
  bengal_delta: { farmland: '#4a4f43', wetland: '#454f4b' },
  boreal: { wetland: '#3b3b2b' },
  california_chaparral: {
    beach: '#8a8175',
    meadow: '#6d5d51',
    wetland: '#49483c',
    scrub: '#5b5044',
  },
  desert: { beach: '#918170', wetland: '#998e81', bare_rock: '#817062', sand: '#b49172' },
  dry_forest: { beach: '#a09780', farmland: '#3f513a', wetland: '#514842' },
  east_asian_deciduous: { beach: '#92836e', farmland: '#3e4b36', scrub: '#3b4b38' },
  east_asian_evergreen: { beach: '#8e8579', farmland: '#3f4d3a', wetland: '#3a4b34' },
  european_broadleaf: {
    beach: '#877771',
    farmland: '#605649',
    meadow: '#484b3b',
    bare_rock: '#61574f',
    sand: '#928572',
  },
  flooded_grassland: {
    beach: '#92877b',
    farmland: '#4d4a39',
    meadow: '#615449',
    wetland: '#515242',
    sand: '#a18d78',
  },
  fynbos: { beach: '#9e927f', wetland: '#5a5043', scrub: '#554f45' },
  madagascar_spiny: { beach: '#7f7867', farmland: '#4f4e43', wetland: '#5b5549' },
  mangrove: {
    beach: '#887e72',
    farmland: '#4d4b3d',
    meadow: '#48443b',
    wetland: '#333f31',
    scrub: '#4f4e45',
  },
  mediterranean: { beach: '#877c73', farmland: '#585243', meadow: '#4f4c3c' },
  mediterranean_basin: { beach: '#8f8470', farmland: '#8d7764', meadow: '#6e5e4d' },
  montane_grassland: { farmland: '#5a573f', meadow: '#5d5041', wetland: '#958d83' },
  northwoods: { farmland: '#3c4834' },
  nz_northern_forest: { beach: '#898175', farmland: '#3f4a34', meadow: '#3f4e37' },
  nz_tussock: { beach: '#686858', farmland: '#344731', meadow: '#4f4b3c', wetland: '#3f3f29' },
  oceanic_tropical: { farmland: '#4a453a' },
  pacific_coastal: {
    beach: '#78766c',
    farmland: '#5e5d4e',
    wetland: '#364431',
    bare_rock: '#544f43',
  },
  pampas: {
    beach: '#817668',
    farmland: '#434a38',
    meadow: '#545143',
    wetland: '#4a4b3f',
    scrub: '#565043',
  },
  prairie_parkland: {
    beach: '#887e70',
    farmland: '#5f5847',
    meadow: '#515343',
    wetland: '#384031',
  },
  rainforest: { beach: '#877f6e', farmland: '#575341', meadow: '#4c493a' },
  sahelian_savanna: {
    farmland: '#756755',
    meadow: '#8d745e',
    wetland: '#6a6250',
    scrub: '#79654c',
    bare_rock: '#88715e',
    sand: '#a38a6d',
  },
  savanna: {
    beach: '#948a71',
    farmland: '#565342',
    meadow: '#575242',
    wetland: '#374632',
    scrub: '#464537',
  },
  siberian_boreal: { farmland: '#544c3c', meadow: '#3d4731', bare_rock: '#54554e' },
  sonoran: { beach: '#a89c8e', farmland: '#8e7b6b', scrub: '#766a5e', sand: '#a18c77' },
  south_asian_monsoon: {
    beach: '#82766e',
    farmland: '#5b5548',
    wetland: '#474c37',
    scrub: '#565141',
  },
  southeastern_pine: { beach: '#938c7b', farmland: '#4d4c3b', meadow: '#4c5441' },
  southern_beech_forest: {
    beach: '#7b766e',
    farmland: '#4a4c37',
    meadow: '#434c36',
    wetland: '#34412c',
  },
  southern_rainforest: {
    farmland: '#575043',
    meadow: '#424e34',
    scrub: '#5b5648',
    bare_rock: '#666155',
  },
  steppe: {
    beach: '#7d7162',
    farmland: '#554f42',
    meadow: '#5a5a49',
    wetland: '#4a4b3a',
    scrub: '#5b5346',
    bare_rock: '#5e5347',
  },
  sudanian_savanna: {
    farmland: '#5b5345',
    meadow: '#554d3f',
    wetland: '#474e40',
    scrub: '#534a3e',
  },
  temperate: { farmland: '#50553d', meadow: '#394636' },
  temperate_conifers: {
    farmland: '#494e3b',
    meadow: '#424d39',
    wetland: '#4b493b',
    bare_rock: '#4c5341',
  },
  tropical_conifers: { beach: '#a29282', farmland: '#524d36', scrub: '#4d4d40' },
  tundra: { beach: '#827a71', wetland: '#463f35', bare_rock: '#4c483c' },
  willamette: { farmland: '#59564a', meadow: '#564e40', wetland: '#3e4837' },
  caribbean_dry_forest: { beach: '#918873' },
};

/** Bare rock and scree where a habitat has too little mapped to read: the median of those that do. */
export const measuredRock = '#595448';

/** Cropland where a habitat has too little to measure: the temperate farm belts' reading. */
export const measuredFarmland = '#525042';

/**
 * Beaches where a habitat has too little to read: the median of the 38 that do. Read apart from the
 * other labels, along the coasts (`beaches=1` of the same survey), at points WorldCover calls bare:
 * dry sand or shingle, not the surf over its foot. One near-white sand, Cape Hatteras's, was every
 * shore's before, and laid cream over Scotland's shingle.
 */
export const measuredBeach = '#8d8273';

/** Marsh and wet meadow where a habitat has too little to read: the median of those that do. */
export const measuredWetland = '#494a3b';

/**
 * Woodland from above, the same way: crowns, their shade and what shows between them. Compare it
 * with a far view of planted woods (`plantedLeaf`); the forest floor under them is painted from it.
 */
export const measuredWoods = {
  african_mangrove: '#3f4030',
  african_moist_forest: '#303f2b',
  african_savanna: '#434335',
  american_desert: '#414639',
  aravalli_thorn: '#515240',
  asian_moist_forest: '#324434',
  atlantic_lowland: '#2b3a26',
  australian_heath: '#453e35',
  australian_woodland: '#524a3c',
  bengal_delta: '#3d4538',
  boreal: '#34382a',
  california_chaparral: '#51493f',
  caribbean_dry_forest: '#2d3f2d',
  dry_forest: '#3c4233',
  east_asian_deciduous: '#2e3f2c',
  east_asian_evergreen: '#344333',
  european_broadleaf: '#2a3627',
  flooded_grassland: '#3b4231',
  fynbos: '#384230',
  madagascar_spiny: '#564c42',
  mangrove: '#33402d',
  mediterranean: '#353b2c',
  mediterranean_basin: '#3a412c',
  montane_grassland: '#313d2e',
  northwoods: '#2a3b29',
  nz_northern_forest: '#273b25',
  nz_tussock: '#253420',
  oceanic_tropical: '#28412b',
  pampas: '#384132',
  prairie_parkland: '#394437',
  rainforest: '#283829',
  sahelian_savanna: '#454837',
  savanna: '#3a4431',
  siberian_boreal: '#2c3829',
  south_asian_monsoon: '#3f473a',
  southeastern_pine: '#2d3e2c',
  southern_beech_forest: '#293325',
  southern_rainforest: '#26301f',
  steppe: '#3a402f',
  sudanian_savanna: '#49483b',
  temperate: '#2b3929',
  temperate_conifers: '#2b3d28',
  tropical_conifers: '#374531',
  tundra: '#333c2b',
  willamette: '#2f3f31',
};

const LIFT = 9;
const CHROMA = 1.2;
/** b* that sunlight adds to white; to a darker surface, its lightness's share of that. */
const SUNLIGHT = 12;
/** a* that it adds to white, the same way. */
const SUNLIGHT_RED = 4;

/** CIELAB with a* and b* less what sunlight will add to them, down to none for a grey. */
export function unlit([l, a, b]) {
  const less = (value, white) => {
    const added = (white * l) / 100;
    return value - added * Math.min(1, Math.max(0, value) / (2 * added));
  };
  return [l, less(a, SUNLIGHT_RED), less(b, SUNLIGHT)];
}

/** A palette color for measured reflectance `hex`, `lift` L* lighter. */
export function paintedGround(hex, lift = LIFT) {
  const [l, a, b] = toLab(hex);
  return fromLab(unlit([l + lift, a * CHROMA, b * CHROMA]));
}

/**
 * Bare soil in the fields of cropland measured at `hex`. In the growing season that reading is
 * soil and crop together, green over Europe, so the soil keeps its lightness and an earth's hue.
 */
export function paintedSoil(hex, lift) {
  const [l, a, b] = toLab(hex);
  return fromLab(unlit([l + lift, Math.max(3, a * CHROMA), Math.max(13, b * CHROMA)]));
}

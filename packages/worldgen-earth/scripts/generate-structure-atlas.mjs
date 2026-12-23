// Bind the default structure library to broad geographic precedents. These are visual priors,
// never claims about the age/style of an individual mapped building. Explicit styles win.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import polygonClipping from 'polygon-clipping';
import { biomeFormat } from '../../../scripts/biome-format.mjs';
import { formatJson } from '../../worldgen/scripts/format-json.mjs';
import {
  additionalArchitectureRegions,
  architectureRegionForCountry,
} from './architecture-geography.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(
  await readFile(resolve(root, '../../content/worldgen/structures/catalog.json'), 'utf8'),
);
const path = resolve(root, '../../content/earth/world.atlas.json');
const atlas = JSON.parse(await readFile(path, 'utf8'));
const countryData = JSON.parse(
  await readFile(resolve(root, '../../content/earth/source/architecture-countries.json'), 'utf8'),
);
const landmarkRegions = JSON.parse(
  await readFile(resolve(root, '../../content/earth/source/landmark-regions.json'), 'utf8'),
);
const landmarkRegionIds = new Set(landmarkRegions.map(({ region }) => region.id));
const homes = new Set(['house', 'bungalow', 'cabin', 'farmhouse', 'townhouse']);
const residential = [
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
];
const variants = (entries) => entries.map((entry) => ({ style: entry.style, weight: 1 }));
const inCountries = (codes) =>
  catalog.entries.filter((entry) => entry.countries.some((code) => codes.includes(code)));
const rulesFor = (entries) => {
  const homeEntries = entries.filter((entry) => homes.has(entry.type) && entry.levels <= 3);
  const rules = [];
  if (homeEntries.length) {
    const base = homeEntries[0].style;
    rules.push({
      when: { class: residential, levelsMin: 4 },
      style: 'molen.worldgen.generic.house',
    });
    rules.push({
      when: { class: ['yes', 'building'], contextClass: ['residential'], levelsMin: 4 },
      style: 'molen.worldgen.generic.house',
    });
    rules.push({
      when: { class: residential, notClass: ['apartments', 'dormitory'], hasHeight: false },
      style: base,
      variants: variants(homeEntries),
    });
    rules.push({
      when: {
        class: ['yes', 'building'],
        contextClass: ['residential'],
        hasHeight: false,
        areaMax: 700,
      },
      style: base,
      variants: variants(homeEntries),
    });
  }
  for (const type of [...new Set(entries.map((entry) => entry.type))].filter(
    (type) => !homes.has(type),
  )) {
    const options = entries.filter((entry) => entry.type === type);
    rules.push({ when: { class: [type] }, style: options[0].style, variants: variants(options) });
  }
  return rules;
};
// Higher-priority small regions take precedence over broader continental envelopes.
const regions = [
  ['north_america', 'North America', [-169, 24, -52, 73], ['US', 'CA'], 1],
  ['mexico', 'Mexico', [-118, 14, -86, 33], ['MX'], 5],
  ['caribbean', 'Caribbean', [-86, 10, -58, 24], ['CU', 'BB', 'TT'], 5],
  ['colombia', 'Colombia', [-79, -4, -66, 13], ['CO'], 5],
  ['andes', 'Central Andean highlands', [-82, -23, -57, 1], ['PE', 'BO'], 4],
  ['chile', 'Chile', [-76, -56, -66, -17], ['CL'], 5],
  ['brazil', 'Brazil', [-74, -34, -34, 6], ['BR'], 3],
  ['britain', 'Britain', [-8, 50, 2, 60], ['GB'], 5],
  ['ireland', 'Ireland', [-11, 51, -5, 56], ['IE'], 6],
  ['nordic', 'Nordic countries', [4, 54, 32, 71], ['NO', 'SE', 'FI', 'DK'], 3],
  ['iceland', 'Iceland', [-25, 63, -13, 67], ['IS'], 5],
  ['baltic', 'Baltic countries', [21, 53, 29, 60], ['EE', 'LV', 'LT'], 5],
  ['france', 'France', [-5, 42, 8, 51], ['FR'], 4],
  ['low_countries', 'Low Countries', [2.5, 49.5, 7.3, 54], ['NL', 'BE'], 6],
  ['germany', 'Germany', [6, 47, 15.5, 55], ['DE'], 5],
  ['alps', 'Alpine region', [6, 45, 17, 48.5], ['CH', 'AT'], 6],
  ['italy', 'Italy', [7, 36, 19, 46], ['IT'], 5],
  ['iberia', 'Iberian Peninsula', [-10, 36, 4, 44], ['ES', 'PT'], 5],
  ['greece', 'Greece', [19, 34, 29, 42], ['GR'], 6],
  [
    'eastern_europe',
    'Eastern Europe',
    [14, 44, 40, 55],
    ['PL', 'CZ', 'RO', 'UA', 'BG', 'RS', 'SK'],
    3,
  ],
  ['adriatic', 'Adriatic coast', [13, 42, 19, 46], ['HR'], 6],
  ['maghreb', 'Northwest Africa', [-14, 27, 12, 37], ['MA', 'TN'], 4],
  ['anatolia', 'Anatolia', [26, 36, 45, 42], ['TR'], 6],
  ['caucasus', 'Caucasus', [40, 40, 47, 44], ['GE'], 7],
  ['levant', 'Levant', [34, 29, 39, 35], ['LB', 'PS', 'JO'], 6],
  ['iran', 'Iran', [44, 25, 64, 40], ['IR'], 5],
  ['arabia', 'Arabian Peninsula', [39, 12, 60, 30], ['YE', 'BH', 'AE', 'QA'], 4],
  ['west_africa', 'West Africa', [-18, 4, 17, 20], ['ML', 'NE', 'GH', 'SN'], 3],
  ['east_africa', 'East Africa', [28, -12, 52, 15], ['KE', 'TZ', 'UG', 'ET'], 3],
  ['south_africa', 'Southern Africa', [16, -35, 33, -22], ['ZA'], 3],
  ['madagascar', 'Madagascar', [43, -26, 51, -11], ['MG'], 4],
  ['south_asia', 'South Asia', [60, 5, 93, 37], ['IN', 'BD', 'NP', 'BT', 'LK', 'PK'], 3],
  ['china', 'China', [74, 18, 135, 54], ['CN'], 2],
  ['korea', 'Korean peninsula', [124, 33, 130, 43], ['KR'], 7],
  ['taiwan', 'Taiwan', [119, 21, 123, 26], ['TW'], 7],
  [
    'mainland_southeast_asia',
    'Mainland Southeast Asia',
    [92, 5, 110, 24],
    ['TH', 'VN', 'KH', 'LA'],
    5,
  ],
  ['maritime_southeast_asia', 'Maritime Southeast Asia', [95, -11, 141, 6], ['MY', 'SG', 'ID'], 4],
  ['philippines', 'Philippines', [116, 5, 127, 20], ['PH'], 6],
  ['australia', 'Australia', [112, -44, 154, -10], ['AU'], 4],
  ['new_zealand', 'New Zealand', [166, -48, 179, -34], ['NZ'], 5],
  ['fiji', 'Fiji', [176, -21, 180, -15], ['FJ'], 5],
  ['pacific', 'South Pacific', [-176, -25, -130, -8], ['TO', 'CK', 'PF'], 4],
];
atlas.regions = atlas.regions.filter(
  (region) => !region.id.startsWith('library.') && !landmarkRegionIds.has(region.id),
);
const supplements = {
  // No prairie here: its clay flat tile reads tan, where Seattle's foursquares wear asphalt
  // shingle (matched NAIP roofs in Wallingford and Sammamish are 5% tan, 80% grey).
  'us.pnw': ['craftsman', 'ranch'],
  'us.southwest': ['ranch'],
  // Thatched gassho farmhouses belong to mountain villages; in a city they read as tan roofs
  // (matched GSI roofs in Kyoto are 0.5% tan).
  jp: ['kyoto_machiya'],
};
// Mid- and high-rise housing is concrete and panel construction, not the region's wood-sided
// house: four or more storeys, or a mapped height above a three-storey walk-up with its roof.
const tallResidential = { 'us.pnw': 'molen.worldgen.catalog.modern_apartments' };
const TALL_RESIDENTIAL_HEIGHT = 14;
for (const region of atlas.regions) {
  const ids = supplements[region.id];
  if (!ids) continue;
  for (const rule of region.bindings.buildings) {
    // Measured geometry and taller residential blocks retain the existing region recipe.
    delete rule.variants;
  }
  // Stable idempotent augmentation: remove previously generated low-rise rules first.
  region.bindings.buildings = region.bindings.buildings.filter(
    (rule) =>
      rule.when?.hasHeight !== false &&
      rule.when?.levelsMin !== 4 &&
      rule.when?.heightMin !== TALL_RESIDENTIAL_HEIGHT,
  );
  const base = region.bindings.buildings[0].style;
  const pool = [
    { style: base, weight: 4 },
    ...ids.map((id) => ({ style: `molen.worldgen.catalog.${id}`, weight: 1 })),
  ];
  region.bindings.buildings.unshift({
    when: { class: residential, notClass: ['apartments', 'dormitory'], hasHeight: false },
    style: base,
    variants: pool,
  });
  region.bindings.buildings.splice(1, 0, {
    when: {
      class: ['yes', 'building'],
      contextClass: ['residential'],
      hasHeight: false,
      areaMax: 700,
    },
    style: base,
    variants: pool,
  });
  const tall = tallResidential[region.id];
  if (tall === undefined) {
    region.bindings.buildings.unshift({ when: { class: residential, levelsMin: 4 }, style: base });
    region.bindings.buildings.splice(1, 0, {
      when: { class: ['yes', 'building'], contextClass: ['residential'], levelsMin: 4 },
      style: base,
    });
    continue;
  }
  const housing = [...residential, 'apartments', 'dormitory'];
  region.bindings.buildings.unshift(
    { when: { class: housing, levelsMin: 4 }, style: tall },
    {
      when: { class: ['yes', 'building'], contextClass: ['residential'], levelsMin: 4 },
      style: tall,
    },
    { when: { class: housing, heightMin: TALL_RESIDENTIAL_HEIGHT }, style: tall },
    {
      when: {
        class: ['yes', 'building'],
        contextClass: ['residential'],
        heightMin: TALL_RESIDENTIAL_HEIGHT,
      },
      style: tall,
    },
  );
}
for (const [id, title, bbox, countries, priority] of regions) {
  const buildings = rulesFor(inCountries(countries));
  if (buildings.length)
    atlas.regions.push({ id: `library.${id}`, title, priority, bbox, bindings: { buildings } });
}
for (const [id, title] of additionalArchitectureRegions)
  atlas.regions.push({ id: `library.${id}`, title, priority: 2, bindings: { buildings: [] } });
// Building traditions that change inside one country: a rectangle masked by that country's land,
// above its envelope. The regional catalog binds each to its own construction family.
const subnational = [
  // Brick rows and clapboard from the Chesapeake to the Maritimes and the lower Great Lakes.
  ['us.northeast', 'Northeastern North America', [-80.6, 38.8, -66.9, 47.5], 'north_america', 9],
  // The Mall, the Federal Triangle and the Southwest Federal Center: limestone, not brick.
  [
    'us.federal_core',
    'Washington monumental core',
    [-77.052, 38.88, -77.003, 38.9005],
    'north_america',
    12,
  ],
  // The Cyclades: whitewashed flat-roofed houses, unlike the tiled mainland.
  ['gr.aegean', 'Aegean islands', [24.2, 36.2, 26.4, 37.98], 'greece', 12],
  // Provence, Languedoc, Roussillon and Corsica: render and Roman tile, not slate.
  ['fr.midi', 'Mediterranean France', [1.6, 41.3, 9.7, 44.4], 'france', 10],
  // Bath and the Cotswolds: oolitic limestone in every wall, not brick.
  ['gb.limestone', 'English limestone belt', [-2.75, 51.2, -1.45, 52.15], 'britain', 9],
  // Scotland and north Northumberland: sandstone and harl under slate.
  ['gb.scotland', 'Scotland', [-8.7, 55.05, -0.7, 60.9], 'britain', 9],
  // Wales: render and dark stone under slate. Stops short of Merseyside and Somerset.
  ['gb.wales', 'Wales', [-5.4, 51.36, -2.98, 53.36], 'britain', 8],
  // Tuscany, Umbria and the Marche: hill towns of bare stone and brick.
  ['it.central', 'Central Italy', [10.0, 42.3, 13.4, 44.1], 'italy', 9],
  // The Rif: limewashed and blue-washed towns, half of them tiled.
  ['ma.rif', 'Rif', [-6.0, 34.75, -3.7, 35.95], 'maghreb', 8],
  // The Sahel: flat-roofed towns of earth, from Senegal to Chad.
  ['sahel.west', 'Western Sahel', [-17.6, 11.8, 16.0, 18.5], 'west_africa', 6],
  ['sahel.central', 'Central Sahel', [13.4, 9.5, 24.0, 16.0], 'central_africa', 6],
  // California and Nevada, and Florida: stucco under low hipped roofs of shingle and tile, not
  // the siding of the rest of the continent. They stop where the Northwest and the Southwest
  // (older rectangles with their own families) begin.
  ['us.california', 'California and Nevada', [-124.6, 32.3, -114.9, 41.9], 'north_america', 10],
  ['us.florida', 'Florida', [-87.7, 24.3, -79.8, 31.0], 'north_america', 10],
  // Hawaii: board-and-batten and block under broad hipped roofs.
  ['us.hawaii', 'Hawaii', [-160.7, 18.7, -154.6, 22.6], 'north_america', 10],
  // Siena and its towns are brick, inside a Tuscany of stone and render.
  ['it.siena', 'Siena', [11.05, 43.0, 11.6, 43.5], 'italy', 10],
  // Alsace builds as the Rhine's other bank does: half-timber under steep clay tile.
  ['fr.alsace', 'Alsace', [6.85, 47.4, 8.25, 49.1], 'france', 10],
  // Bali: brick and paras stone compounds under steep hipped tile.
  ['id.bali', 'Bali', [114.4, -8.9, 115.75, -8.02], 'maritime_southeast_asia', 9],
  // Kerala, coastal Karnataka and Goa: pitched Mangalore tile where the north builds terraces.
  ['in.malabar', 'Malabar coast', [73.6, 8.0, 77.2, 15.9], 'south_asia', 8],
];
const parentOf = new Map([
  ['us.pnw', 'north_america'],
  ['us.southwest', 'north_america'],
]);
atlas.regions = atlas.regions.filter((region) => !subnational.some(([id]) => id === region.id));
for (const [id, title, bbox, parent, priority] of subnational) {
  atlas.regions.push({ id, title, priority, bbox, bindings: { buildings: [] } });
  parentOf.set(id, parent);
}
const outlines = new Map();
for (const country of countryData.countries) {
  const id = architectureRegionForCountry(country);
  const polygons = outlines.get(id) ?? [];
  polygons.push(...country.polygons);
  outlines.set(id, polygons);
}
for (const region of atlas.regions) {
  const parent = parentOf.get(region.id);
  if (parent !== undefined) {
    // Retain these subnational rectangles, masked by their country's actual land outlines.
    const [west, south, east, north] = region.bbox;
    const rectangle = [
      [
        [west, south],
        [east, south],
        [east, north],
        [west, north],
      ],
    ];
    region.polygons = outlines
      .get(`library.${parent}`)
      .flatMap((ring) =>
        polygonClipping.intersection([ring], rectangle).map((polygon) => polygon[0]),
      );
    continue;
  }
  const polygons = outlines.get(region.id);
  if (!polygons?.length)
    throw new Error(`Architectural region has no country outlines: ${region.id}`);
  region.polygons = polygons;
  delete region.bbox;
}
atlas.default.buildings = rulesFor(
  catalog.entries.filter(
    (entry) => entry.style.startsWith('molen.worldgen.catalog.') && entry.region === 'global',
  ),
);
atlas.version = 4;
// Outlines simplified at 0.02 degrees cut estuaries, lagoons and inshore islands off: central
// Lisbon is 2.6 km outside Iberia's, Venice 3.9 km outside Italy's, Mumbai's Fort 4.9 km outside
// South Asia's. A building stands on land, so the nearest outline within 15 km is its region;
// at 2.5 km those cities were built in the worldwide fallback family.
atlas.fallbackDistanceMeters = 15000;
// Conservative residential priors: ordinary North American yards get modest canopy;
// denser PNW overrides still win. Matched orthophotos show Southwest yards irrigated under
// mesquite, palm and citrus, and Delhi's compounds under heavy canopy. Iberia's is a checked
// floor: at 0 Alicante's low-rise districts were nearly treeless against their orthophotos, and
// at 0.35 neither Alicante nor Oviedo is planted more heavily than its photograph. Unconfigured
// regions remain unplanted.
atlas.default.treeFillFactor = 0;
for (const region of atlas.regions) {
  const fill = {
    'library.north_america': 0.35,
    'us.pnw': 0.9,
    'us.southwest': 0.3,
    'us.northeast': 0.35,
    'us.california': 0.3,
    'us.florida': 0.35,
    'us.hawaii': 0.35,
    'library.iberia': 0.35,
    'library.portugal': 0.35,
    'library.south_asia': 0.6,
    'in.malabar': 0.6,
    'library.sri_lanka': 0.6,
    jp: 0.3,
  }[region.id];
  if (fill !== undefined) region.bindings.treeFillFactor = fill;
}
for (const { parent, region } of landmarkRegions) {
  const enclosing = atlas.regions.find(({ id }) => id === parent);
  if (enclosing === undefined) throw new Error(`Missing parent for ${region.id}: ${parent}`);
  atlas.regions.push({ ...region, bindings: enclosing.bindings });
}
atlas.doc =
  'Country-shaped architectural envelopes derived from Natural Earth Admin 0 Countries 1:50m 5.1.1 (public domain), simplified at 0.02 degrees. These are coarse visual priors, not surveyed building identities or a political boundary service. The default style pack regional catalog provides ordinary type-specific architecture; legacy precedent bindings remain for hosts without it. Explicit styles and source dimensions win. See architecture-geography.NOTICE.txt for source provenance.';
// Generated content is excluded from automatic formatting to preserve hashes.
// Format this input as ordinary JSON before comparison, without editing that content.
const output = biomeFormat(`${formatJson(atlas)}\n`, resolve(root, 'generated-atlas.json'));
JSON.parse(output);
if (process.argv.includes('--check')) {
  if ((await readFile(path, 'utf8')).replaceAll('\r\n', '\n') !== output.replaceAll('\r\n', '\n'))
    throw new Error(
      'Structure atlas is stale: run node packages/worldgen-earth/scripts/generate-structure-atlas.mjs',
    );
} else await writeFile(path, output);
console.log(`Structure atlas: ${atlas.regions.length} regions.`);

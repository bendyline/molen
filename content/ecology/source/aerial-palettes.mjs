// Photo-review priors, not measured city quotas. Shared by the regional style generator.
// Weights are independent for walls and roofs; mapped/landmark appearances remain authoritative.
// White first: panel and render draw a tint about a third darker than it is, and seen from the air
// the newer blocks of Vancouver, Miami's shore and the Gold Coast are white or pale (L* 80 to 95 in
// sun), a few of them cream, glass between.
export const urbanWalls = [
  ['#f2f3f2', 4],
  ['#d2cec5', 5],
  ['#b8bfc4', 4],
  ['#ddd6c6', 3],
  ['#9eacb8', 3],
  ['#e3e0d8', 3],
  ['#8f9397', 2],
  ['#a9b3a7', 1],
  ['#ae8b78', 1],
];
export const towerWalls = [
  ['#f8f9f8', 7],
  ['#b8bfc4', 5],
  ['#9eacb8', 5],
  ['#d2cec5', 4],
  ['#ddd6c6', 3],
  ['#8f9397', 3],
  ['#76848d', 2],
  ['#a8634b', 1],
];
// Flat commercial, civic, tower and shed roofs. Matched orthophotos of Seattle, Bellevue and Sydney
// show white and pale grey membranes first, then grey decks, gravel ballast and a few dark ones;
// two warm greys read as one beige city from the air. The shares are those of about 420 large roofs
// read one by one in Washington, St. Louis and Nara (December 2026), where white coatings show
// as white (roof-tones.mjs).
export const flatRoofs = [
  ['#ecece8', 4],
  ['#dadbd7', 5],
  ['#c0c1bd', 4],
  ['#9b9d9d', 3],
  ['#74777b', 2],
  ['#b5ab98', 1],
];
// California and Florida coat their flat roofs white against the sun: nine in ten of Hollywood's
// large ones read L* 80 or more, and seven in ten of its small ones.
const coolRoofs = [
  ['#f4f4f0', 7],
  ['#e8e8e4', 6],
  ['#dadbd7', 3],
  ['#9b9d9d', 2],
  ['#b5ab98', 1],
];
// Bitumen, gravel and slab under a northern sky. Antwerp's large roofs keep to a narrow band of
// middling greys, eight in ten within six points of L* 59 beside the same land in the World, and
// one in ten is white. Bright and near-black ones by the dozen, as these were, made every town
// there a chequerboard from the air.
export const northernRoofs = [
  ['#e2e3df', 2],
  ['#c0c1bd', 3],
  ['#b9bab7', 4],
  ['#b0b2b1', 5],
  ['#a0a2a2', 4],
  ['#8a8d8f', 2],
];
const northern = new Set([
  'atlantic',
  'scottish',
  'welsh',
  'cotswold',
  'lowland',
  'northern',
  'german',
  'continental',
  'east_slavic',
  'alpine',
  'french',
]);
// Dust settles on Delhi's flat concrete roofs and water tanks: Sentinel-2 frames read them a
// warm mid grey-brown rather than the pale membranes of a North American downtown.
const dustyRoofs = [
  ['#a8987c', 3],
  ['#988a73', 3],
  ['#b8a88d', 2],
  ['#82786a', 1],
  ['#c6b79c', 1],
];
export function aerialFlatRoofPalette(family) {
  if (family === 'south_asian') return dustyRoofs;
  if (family === 'sunbelt') return coolRoofs;
  return northern.has(family) ? northernRoofs : flatRoofs;
}
export function aerialRoofPalette(family, home) {
  if (family === 'south_asian' && home) return dustyRoofs;
  if (family === 'southwestern')
    return [
      ['#c8c3b7', 5],
      ['#b7b7b0', 4],
      ['#b8a992', 3],
      ['#d2cbbd', 3],
      ['#a57860', 2],
    ];
  // Glazed and metal roofs catch the sky: Kyoto's GSI mosaic reads as a silver-grey field, and
  // half-meter crops put residential roofs at a median grey of 155 (sRGB).
  if (family === 'east_asian' && home)
    return [
      ['#999ea3', 4],
      ['#adb1b3', 4],
      ['#bfc2c2', 3],
      ['#80868c', 2],
      ['#cfd1ce', 2],
      ['#978d82', 1],
    ];
  return undefined;
}

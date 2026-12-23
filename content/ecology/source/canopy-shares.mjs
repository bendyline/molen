/**
 * Tree cover of mapped land, by habitat: percent of parks, of residential land, and of ground the
 * map says nothing about that stands under trees. build-catalog.mjs plants towns from it.
 *
 * Measured (December 2026) as the share of ESA WorldCover 2021's tree class (10 m, CC BY 4.0) in
 * OpenStreetMap land-use polygons (ODbL), over about thirty zoom-15 tiles a habitat, with small
 * samples drawn toward 40, 20 and 20 percent. Against infrared aerial photographs of Washington
 * and Seattle WorldCover misses single street and yard trees: they read 1.2 to 1.6 times as much
 * canopy, so these are the low side. A habitat absent here keeps the densities it is given.
 */
export const canopyShares = {
  african_desert: [41, 4, 1],
  african_mangrove: [37, 17, 41],
  african_moist_forest: [40, 29, 74],
  african_savanna: [40, 18, 35],
  american_desert: [34, 13, 8],
  aravalli_thorn: [44, 7, 8],
  asian_moist_forest: [55, 55, 62],
  atacama: [27, 2, 0],
  atlantic_lowland: [47, 36, 14],
  australian_arid: [23, 17, 2],
  australian_heath: [53, 15, 27],
  australian_woodland: [45, 32, 24],
  bengal_delta: [40, 45, 35],
  boreal: [30, 29, 19],
  california_chaparral: [28, 16, 16],
  caribbean_dry_forest: [42, 26, 33],
  desert: [32, 5, 5],
  dry_forest: [49, 11, 17],
  east_asian_deciduous: [56, 13, 9],
  east_asian_evergreen: [46, 12, 23],
  european_broadleaf: [49, 32, 20],
  flooded_grassland: [43, 30, 17],
  fynbos: [40, 29, 20],
  madagascar_spiny: [40, 22, 24],
  mangrove: [34, 19, 35],
  mediterranean: [44, 18, 21],
  mediterranean_basin: [44, 22, 14],
  montane_grassland: [18, 7, 8],
  northwoods: [50, 46, 66],
  nz_northern_forest: [35, 32, 21],
  nz_tussock: [30, 30, 11],
  oceanic_tropical: [23, 24, 45],
  pacific_coastal: [64, 65, 34],
  pampas: [37, 12, 15],
  prairie_parkland: [28, 58, 31],
  rainforest: [35, 22, 50],
  sahelian_savanna: [40, 4, 11],
  savanna: [33, 28, 29],
  siberian_boreal: [42, 47, 54],
  sonoran: [35, 5, 3],
  south_asian_monsoon: [40, 25, 40],
  southeastern_pine: [43, 45, 65],
  southern_beech_forest: [16, 18, 12],
  southern_rainforest: [24, 22, 27],
  steppe: [16, 15, 7],
  sudanian_savanna: [40, 8, 7],
  temperate: [64, 71, 44],
  temperate_conifers: [40, 26, 27],
  tropical_conifers: [85, 47, 49],
  tundra: [50, 31, 46],
  willamette: [68, 61, 50],
};

/**
 * Shrubs and bare earth on the same unmapped ground, percent (WorldCover's shrubland and bare
 * classes), for the dry habitats whose ground paints shrub crowns and worn patches.
 */
export const openGroundShares = {
  african_desert: [26, 29],
  african_savanna: [18, 0],
  american_desert: [31, 15],
  atacama: [1, 95],
  australian_arid: [59, 3],
  australian_heath: [5, 1],
  australian_woodland: [0, 1],
  california_chaparral: [11, 5],
  caribbean_dry_forest: [20, 2],
  desert: [4, 43],
  dry_forest: [16, 0],
  fynbos: [33, 2],
  madagascar_spiny: [29, 5],
  mediterranean: [15, 2],
  mediterranean_basin: [3, 6],
  savanna: [2, 1],
  sonoran: [28, 44],
  steppe: [0, 12],
  sudanian_savanna: [13, 2],
};

/**
 * `[brush, bare]` ground detail for a share of shrubs and of bare earth. The two palettes' own
 * values were set where about 15 and 30 percent is shrub; some brush always shows, as WorldCover
 * calls a hectare of grass with single bushes grass.
 */
export function openGroundDetail([shrubs, bare], [brush, worn], usual) {
  const scale = (value, share, typical, least, most) =>
    Math.round(20 * Math.min(0.7, value * Math.min(most, Math.max(least, share / typical)))) / 20;
  return [scale(brush, shrubs, usual, 0.3, 1.5), scale(worn, bare, 8, 0.45, 1.3)];
}

/** Share of ground a stand of `density` crowns a hectare covers, inverted: crowns for `share`. */
export const densityForShare = (share, crownArea, clusterMean) =>
  share <= 0 ? 0 : (-Math.log(1 - share) * 10_000) / (crownArea * clusterMean);

/**
 * How much of the ground the crowns of each habitat's woods cover, percent: the mean of Hansen's
 * tree cover (Global Forest Change v1.11, 30 m, CC BY 4.0) at up to 40 points of WorldCover's
 * tree class a habitat (December 2026). A wood was planted by trees to the hectare whatever their
 * size, so oaks closed and spruce, with crowns half as wide, covered a sixth of the ground.
 */
export const woodsClosure = {
  african_mangrove: 52,
  african_moist_forest: 87,
  african_savanna: 39,
  american_desert: 20,
  aravalli_thorn: 3,
  asian_moist_forest: 62,
  atlantic_lowland: 43,
  australian_heath: 19,
  australian_woodland: 17,
  bengal_delta: 4,
  boreal: 63,
  california_chaparral: 26,
  caribbean_dry_forest: 59,
  dry_forest: 59,
  east_asian_deciduous: 56,
  east_asian_evergreen: 47,
  european_broadleaf: 53,
  flooded_grassland: 43,
  fynbos: 39,
  madagascar_spiny: 24,
  mangrove: 67,
  mediterranean: 47,
  mediterranean_basin: 37,
  montane_grassland: 61,
  northwoods: 86,
  nz_northern_forest: 81,
  nz_tussock: 27,
  oceanic_tropical: 53,
  pacific_coastal: 74,
  pacific_hypermaritime: 73,
  pampas: 35,
  prairie_parkland: 38,
  rainforest: 90,
  savanna: 55,
  siberian_boreal: 59,
  south_asian_monsoon: 23,
  southeastern_pine: 53,
  southern_beech_forest: 76,
  southern_rainforest: 72,
  steppe: 38,
  sudanian_savanna: 27,
  temperate: 76,
  temperate_conifers: 65,
  tropical_conifers: 53,
  willamette: 60,
};

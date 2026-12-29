// Land's End. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [-1.38,0.58],
  "id": "land_s_end",
  "title": "Land's End",
  "anchor": [
    -5.715222,
    50.067704
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -844.52,
        -790.51
      ],
      [
        844.52,
        -790.51
      ],
      [
        844.52,
        790.51
      ],
      [
        -844.52,
        790.51
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -844.52,
          -790.51
        ],
        [
          844.52,
          -790.51
        ],
        [
          844.52,
          790.51
        ],
        [
          -844.52,
          790.51
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Granite headland and scattered offshore rocks at the western end of Penwith.",
  "estimates": [
    "Nearshore DEM returns below nine metres are treated as ocean to suppress a false linear ridge in the sea. Shore and exposure colours are interpretive."
  ],
  "terrain": "Replace the 1720 × 1610 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/land-s-end/",
      "license": "CC BY-SA 4.0",
      "facts": "Land's End location and landscape context. Granite headland and scattered offshore rocks at the western end of Penwith.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/7931/5551.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1720 by 1610 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/7932/5551.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1720 by 1610 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/7931/5552.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1720 by 1610 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/7932/5552.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1720 by 1610 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "rock": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "water": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.32,
    "metallic": 0
  }
};

const width = 1720, depth = 1610;
const samples = [
  '-18 -17 -17 -16 -15 -15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -1 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 5 22 43 54 61 65 67 68 69 70 73 75 77 78 79 79 80 80 81 81',
  '-18 -17 -16 -16 -15 -15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -3 -2 -2 -2 0 9 25 39 50 59 65 67 69 70 72 74 77 78 78 79 80 81 81 82',
  '-17 -17 -16 -16 -15 -14 -14 -13 -13 -12 -11 -11 -10 -9 -8 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 -3 -2 -2 -2 -3 -3 -3 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 7 27 42 56 64 66 68 69 71 72 75 77 78 79 80 81 81 82',
  '-17 -17 -16 -15 -15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 16 36 54 63 64 66 68 70 71 74 76 77 78 79 80 81 82',
  '-17 -16 -16 -15 -15 -14 -14 -13 -12 -12 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 0 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 4 30 48 56 60 63 66 69 70 72 74 76 77 78 79 80 81',
  '-17 -16 -16 -15 -14 -14 -13 -13 -12 -11 -11 -10 -9 -8 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -1 5 23 40 49 55 60 64 67 69 70 72 74 75 77 79 80 81',
  '-17 -16 -16 -15 -14 -14 -13 -13 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 8 33 46 52 57 61 65 67 69 70 72 74 76 78 80 81',
  '-17 -16 -15 -15 -14 -13 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 0 0 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -1 1 6 28 43 50 55 59 63 65 68 69 71 73 75 77 79 81',
  '-16 -16 -15 -15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -3 -2 -2 -2 -2 -1 3 8 7 25 40 47 52 57 61 63 67 69 70 72 74 76 78 80',
  '-16 -16 -15 -14 -14 -13 -13 -12 -11 -11 -10 -9 -8 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 -3 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -3 -2 -2 -2 -2 0 12 28 21 23 34 44 51 56 60 63 66 69 70 71 73 75 77 79',
  '-16 -16 -15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -1 -1 0 1 2 -2 -2 -2 -2 -2 -3 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 0 21 40 43 44 42 44 49 55 61 63 66 69 70 71 72 74 76 78',
  '-16 -15 -15 -14 -13 -13 -12 -12 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -4 -3 -2 -1 0 1 1 2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -3 -2 -2 -1 21 41 49 53 50 48 50 56 60 63 66 69 70 71 72 74 76 78',
  '-16 -15 -15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 2 2 -2 -2 -2 -2 -3 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 1 23 40 49 53 52 51 52 57 61 63 66 68 70 71 72 74 75 77',
  '-16 -15 -14 -14 -13 -12 -12 -11 -11 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 2 2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -1 1 14 33 41 45 49 54 56 58 61 63 66 67 69 71 72 73 75 76',
  '-16 -15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -1 0 0 1 2 3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 1 5 20 32 36 42 46 53 58 60 62 64 66 67 68 70 72 73 74 76',
  '-15 -15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 0 1 1 2 3 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -1 2 12 31 37 40 45 49 54 57 61 63 64 66 67 68 69 71 72 73 76',
  '-15 -15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 2 3 3 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 0 6 20 34 43 50 53 55 57 58 60 62 64 65 66 67 68 70 71 73 76',
  '-15 -15 -14 -13 -13 -12 -11 -11 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 2 3 3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 0 6 22 37 47 54 56 57 58 59 61 62 64 65 66 67 68 69 71 74 76',
  '-15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 0 0 1 2 3 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 7 21 41 53 58 60 60 61 61 62 63 64 65 66 67 67 69 71 74 77',
  '-15 -14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 0 1 1 2 3 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -1 8 26 37 49 57 60 62 63 63 62 63 64 65 66 66 67 67 69 71 74 77',
  '-15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 2 2 3 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 -1 17 37 46 53 58 61 63 64 64 63 64 65 65 65 66 67 67 68 70 73 76',
  '-15 -14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 2 3 3 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -2 -1 3 27 46 53 56 58 61 63 64 64 64 64 65 65 66 66 67 68 69 70 72 75',
  '-14 -14 -13 -13 -12 -11 -11 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -1 -1 0 1 2 3 4 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 1 20 40 49 52 55 58 61 63 64 65 65 65 65 66 66 66 67 68 69 70 72 74',
  '-14 -14 -13 -12 -12 -11 -11 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 0 0 1 2 3 4 4 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 3 10 32 45 50 52 55 58 60 62 64 65 66 66 66 66 66 66 67 68 69 70 72 74',
  '-14 -14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 2 21 36 46 52 52 53 56 58 60 62 63 65 66 66 67 66 66 66 67 68 69 70 72 74',
  '-14 -14 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 2 2 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 8 0 14 26 38 46 51 54 54 55 57 59 60 62 63 65 66 67 67 67 67 67 67 68 69 70 71 73',
  '-14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 2 3 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 0 8 24 13 29 41 47 52 54 55 56 56 57 59 60 62 64 65 66 67 67 68 68 68 67 68 69 70 71 73',
  '-14 -13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 2 3 4 4 5 0 0 1 -1 -2 -1 -2 -2 -2 -2 -2 -2 -2 -2 0 0 12 16 29 40 43 47 52 56 57 58 58 58 58 58 59 60 62 64 65 66 67 68 68 68 68 68 68 69 70 71 72',
  '-14 -13 -13 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 3 4 5 5 0 0 2 -1 0 3 0 0 -1 -2 -2 -2 -2 -2 0 6 28 43 47 51 56 60 61 61 60 60 59 59 59 59 60 61 63 65 66 67 68 68 68 69 69 69 69 69 70 71 72',
  '-14 -13 -12 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 0 0 1 2 3 4 5 5 -2 -2 -2 -2 0 3 13 12 6 3 1 -2 -1 -1 -1 10 25 49 56 60 64 65 64 63 62 61 60 60 60 61 61 62 64 65 66 67 68 68 69 69 69 69 69 69 70 70 72',
  '-14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 6 -2 -2 -2 -2 -2 9 24 8 27 26 20 8 -1 3 11 17 21 55 62 67 68 68 66 65 64 63 63 63 63 64 64 64 65 66 67 68 68 69 69 70 70 70 70 70 70 70 71',
  '-14 -13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -3 -2 -2 -1 0 1 2 2 3 4 5 6 7 -2 -2 -2 -1 0 3 19 13 15 17 20 10 14 25 28 32 60 65 69 70 69 68 66 65 65 65 65 65 65 66 66 66 67 67 68 69 69 69 70 70 71 71 72 72 71 71',
  '-13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 2 2 3 4 5 6 7 -2 -2 -2 -2 -2 0 4 14 16 19 22 25 27 28 31 36 64 67 70 70 69 68 67 66 65 65 65 65 66 66 67 67 67 68 68 69 69 70 70 71 72 72 72 72 72 72',
  '-13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 2 3 3 4 5 6 7 -2 -2 -2 -2 -2 -2 8 14 17 21 25 28 31 33 37 43 66 68 70 70 70 69 68 67 66 66 66 66 66 67 67 67 67 68 69 69 70 70 71 72 72 73 73 73 73 73',
  '-13 -13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 2 3 4 4 5 6 7 -2 -2 -2 -2 -2 -2 6 15 18 22 27 30 34 37 42 48 66 68 69 70 70 70 69 67 67 66 66 66 67 67 67 67 68 68 69 70 70 71 72 72 73 73 73 74 74 73',
  '-13 -13 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -5 -4 -3 -2 -1 -1 0 1 2 3 4 5 5 6 7 -2 -2 -2 -2 -2 -2 0 25 19 23 28 32 36 41 48 54 65 67 70 71 71 70 69 68 67 67 67 67 67 67 67 67 68 68 69 70 70 71 72 73 73 74 74 74 74 74',
  '-13 -12 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 3 4 5 5 6 7 -3 -2 -2 -2 -2 -2 0 14 19 23 28 33 38 44 52 58 66 67 69 70 70 70 69 68 68 67 67 67 67 67 67 68 68 68 69 70 71 71 72 73 74 75 75 75 75 75',
  '-13 -12 -12 -11 -10 -10 -9 -8 -8 -7 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 3 4 5 6 6 7 -3 -2 -2 -2 -2 -2 -1 5 14 23 28 33 39 46 54 60 66 67 69 69 69 69 69 68 68 68 68 67 67 67 67 67 68 68 69 69 71 71 72 73 74 75 76 76 76 76',
  '-13 -12 -12 -11 -10 -10 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 0 0 1 2 3 4 5 6 6 7 -3 -2 -2 -2 -2 -2 0 4 4 19 29 33 39 47 55 61 66 67 68 68 69 69 68 68 68 68 68 68 68 67 67 67 68 68 69 70 70 71 72 74 74 75 76 76 77 77',
  '-13 -12 -12 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 0 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 2 18 23 29 34 40 49 57 62 65 66 67 67 68 68 68 68 68 68 68 68 68 67 67 68 68 69 69 70 71 72 73 74 75 76 77 77 78 78',
  '-13 -12 -12 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 0 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 9 27 23 29 35 41 50 57 62 64 65 66 67 67 67 67 67 68 68 68 68 68 68 68 68 68 69 69 70 71 72 73 74 75 76 77 77 78 78',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -1 18 17 23 29 35 43 51 58 62 64 65 66 66 67 67 67 67 68 69 69 69 68 68 68 68 68 69 69 70 71 72 73 74 75 76 77 78 79 79',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 1 21 17 22 29 36 45 53 58 62 65 65 65 66 66 66 67 67 68 68 68 68 68 68 68 68 68 68 69 70 71 72 73 74 76 77 78 79 80 80',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -1 1 14 17 23 29 37 46 54 58 62 65 66 66 66 66 66 66 67 67 68 68 68 68 68 68 67 68 68 69 70 71 72 73 74 76 77 78 80 80 81',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -3 -2 -2 -2 -2 -1 10 17 24 31 39 49 55 59 62 66 66 66 66 66 66 66 67 67 67 67 67 67 67 67 67 67 67 68 70 71 72 73 74 76 77 79 80 81 82',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -1 11 18 24 31 41 51 56 59 62 66 66 66 67 67 66 66 66 66 66 66 66 67 66 66 66 66 67 68 69 71 72 73 75 76 78 79 80 81 82',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 4 20 24 32 41 52 57 59 62 66 66 66 66 66 66 66 66 66 66 66 66 66 66 66 66 66 66 67 69 70 71 73 75 76 78 79 80 81 82',
  '-13 -12 -11 -11 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 7 27 23 31 40 50 56 58 61 66 66 66 66 66 66 66 66 65 65 65 65 65 65 65 65 65 66 67 68 69 70 72 74 76 78 79 80 81 82',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 6 19 22 28 37 47 53 56 60 66 66 66 66 65 65 65 65 65 65 64 65 65 65 65 65 65 65 66 67 68 69 71 73 75 77 78 79 81 82',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 0 9 20 26 34 43 49 54 58 65 66 65 64 64 65 65 65 65 64 64 64 64 64 64 64 65 65 65 66 67 68 70 72 73 76 77 79 81 82',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 -1 0 11 23 30 37 44 50 55 63 63 62 62 63 64 64 64 64 64 63 63 63 64 64 64 64 64 65 65 66 67 68 70 72 74 76 78 80 82',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 1 1 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 3 21 27 34 40 46 51 60 60 60 61 62 62 63 63 63 64 63 63 63 63 64 64 63 64 64 65 66 66 67 69 71 73 76 78 80 82',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 0 1 2 3 4 5 5 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 5 23 29 35 41 45 55 57 58 59 60 61 62 62 63 63 63 63 63 63 63 64 63 63 63 64 65 66 67 68 70 73 75 78 80 81',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 0 0 1 2 3 4 5 5 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 14 17 26 30 35 39 52 54 56 57 58 60 60 61 62 62 63 63 62 62 62 63 62 62 63 63 64 65 66 67 69 72 75 77 79 81',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 -1 0 1 2 3 4 4 5 6 7 7 -2 -2 -2 -2 -2 -2 -2 -2 -1 2 1 10 26 31 34 50 52 55 56 56 58 60 60 62 63 63 64 63 62 61 61 61 62 62 63 63 64 65 67 69 72 74 77 78 80',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -6 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 3 3 4 5 6 7 7 -2 -3 -2 -2 -2 -2 -2 -2 -2 -2 -1 2 23 27 29 45 47 51 53 55 57 59 60 61 63 64 64 63 62 60 60 60 60 61 62 63 63 65 66 68 71 74 76 78 79',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 2 3 4 5 6 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 21 25 28 38 42 45 49 53 56 58 59 60 61 62 62 62 61 59 59 59 60 61 61 62 63 64 65 68 70 73 75 77 78',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -2 -1 0 1 2 2 3 4 5 5 6 7 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 7 20 24 27 35 37 42 47 52 55 57 59 60 61 61 61 60 59 59 59 59 59 60 61 62 62 63 65 67 69 72 74 76 78',
  '-12 -12 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -4 -4 -3 -2 -2 -1 0 1 2 2 3 4 5 5 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 2 16 19 23 26 35 35 40 46 50 54 57 58 59 60 60 59 59 59 59 59 59 59 60 61 61 62 63 64 66 68 70 73 75 77',
  '-12 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 5 6 7 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 4 7 18 22 25 39 37 37 42 46 51 54 56 57 58 59 59 58 58 58 58 59 59 60 60 61 61 62 64 65 67 69 72 73 76',
  '-12 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 1 1 2 3 4 5 5 6 7 -1 4 5 2 0 0 -2 -2 -2 -2 6 5 17 20 23 41 39 38 39 42 46 50 53 55 56 57 58 57 57 57 58 59 59 60 60 61 62 63 64 65 67 68 71 72 75',
  '-12 -12 -11 -11 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -2 -2 -1 0 0 1 2 3 4 4 5 6 7 2 10 7 3 1 1 -2 -2 -2 -2 -2 -1 7 17 20 39 41 42 41 42 44 47 50 52 54 55 55 56 56 57 58 60 60 61 61 62 62 63 64 65 66 67 70 72 74',
  '-12 -12 -11 -11 -10 -9 -9 -8 -8 -7 -6 -5 -5 -4 -3 -3 -2 -1 -1 0 1 2 3 3 4 5 6 6 -2 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 2 17 38 40 43 45 47 49 50 50 52 53 54 54 55 55 57 59 60 61 62 62 63 64 64 64 65 66 67 69 72 73',
  '-12 -12 -11 -11 -10 -9 -9 -8 -8 -7 -6 -6 -5 -4 -3 -3 -2 -1 -1 0 1 2 2 3 4 5 5 6 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 15 28 28 34 44 48 52 53 53 53 53 54 54 55 55 57 59 60 61 62 64 64 65 65 65 65 66 67 69 71 73',
  '-12 -12 -11 -11 -10 -9 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -2 -1 -1 0 1 2 2 3 4 5 5 6 -3 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 1 1 13 39 46 50 53 55 55 55 54 54 54 55 56 58 60 61 63 64 65 65 66 66 66 67 67 69 71 73',
  '-12 -12 -11 -11 -10 -9 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -2 -2 -1 0 1 1 2 3 4 4 5 6 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 6 33 43 48 52 55 56 56 55 55 54 55 56 58 60 62 63 64 65 66 66 66 66 67 68 69 71 73',
  '-13 -12 -11 -11 -10 -10 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -2 -2 -1 0 1 1 2 3 4 4 5 6 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 2 21 39 43 48 51 53 54 54 54 54 54 55 57 60 62 63 64 65 66 67 67 67 68 68 69 71 73',
  '-13 -12 -11 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -3 -2 -1 0 0 1 2 3 3 4 5 6 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 1 1 2 6 24 37 41 45 48 50 51 52 52 52 55 57 59 61 63 65 65 66 67 68 68 68 69 70 71 72',
  '-13 -12 -11 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -3 -2 -1 -1 0 1 2 3 3 4 5 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 7 10 2 6 23 35 40 43 45 46 48 48 50 54 57 59 61 63 64 65 66 67 68 68 69 70 70 71 72',
  '-13 -12 -12 -11 -10 -10 -9 -9 -8 -7 -7 -6 -5 -5 -4 -3 -3 -2 -1 -1 0 1 2 2 3 4 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 11 16 12 0 1 10 14 13 31 37 39 42 48 54 58 60 60 62 64 65 65 66 67 68 69 70 70 71 72',
  '-13 -12 -12 -11 -10 -10 -9 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -2 -2 -1 0 1 1 2 3 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 1 -1 1 -2 -2 -2 -2 2 22 30 34 39 47 54 58 60 60 61 63 64 65 66 67 68 69 70 71 71 72',
  '-13 -12 -12 -11 -11 -10 -9 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -2 -2 -1 0 0 1 2 3 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 0 5 15 26 35 45 52 56 59 60 61 62 64 65 66 67 69 69 70 71 72 72',
  '-13 -12 -12 -11 -11 -10 -10 -9 -8 -8 -7 -6 -6 -5 -4 -4 -3 -3 -2 -1 0 0 1 2 3 3 4 5 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 0 10 36 45 50 54 57 59 61 62 63 65 66 67 69 70 70 71 71 72',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// Blend continuous colours in world space. Two rotated, differently sized
// value-noise lattices soften the effects of height and local exposure.
function grain(x,z) {
  const hash=(a,b)=>{
    let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77);
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/2147483648-1;
  };
  const i=Math.floor(x), j=Math.floor(z);
  const smooth=t=>t*t*(3-2*t);
  const u=smooth(x-i), v=smooth(z-j);
  const row=k=>hash(i,k)*(1-u)+hash(i+1,k)*u;
  return row(j)*(1-v)+row(j+1)*v;
}
function cover(x,z,scale) {
  const u=x/scale,v=z/scale;
  return .7*grain(.84*u+.54*v+31,.84*v-.54*u-9)
    +.3*grain(1.65*u-2.07*v-14,2.07*u+1.65*v+23);
}
function mix(a,b,t) {
  const from=typeof a==='string'?rgb(a):a, to=typeof b==='string'?rgb(b):b;
  return from.map((v,i)=>v+(to[i]-v)*clamp(t));
}

// The cap and skirt meet the same boundary vertices as the relief.
function relief(out,d,base,ground,surface) {
  const n = [18,36,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('999450','77644f',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    tri(out,slot,a,b,c,mix(baseColor,tone,weight));
  };
  const rows = Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const x=width*(i/n-.5), z=depth*(j/n-.5);
    return [x,ground(x,z,height(x,z))-site.elevation,z];
  }));
  // Compare both possible diagonals with a fresh center sample of the source
  // elevation field. Add a center vertex only where neither diagonal resolves the shape.
  // Boundary samples are unchanged, so the terrain skirt shares all of its edge vertices.
  const cells=[], limit=[68,488,2384,10400][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=rows[j][i],b=rows[j+1][i],c=rows[j+1][i+1],e=rows[j][i+1];
    const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5;
    const y=ground(x,z,height(x,z))-site.elevation;
    const ac=Math.abs(y-(a[1]+c[1])*.5), be=Math.abs(y-(b[1]+e[1])*.5);
    cells.push({a,b,c,e,x,y,z,ac,be,error:Math.min(ac,be)});
  }
  cells.sort((a,b)=>b.error-a.error);
  for(const [j,{a,b,c,e,x,y,z,ac,be,error}] of cells.entries()){
    if(j<limit && error>tolerance){
      const m=[x,y,z];face(a,b,m);face(b,c,m);face(c,e,m);face(e,a,m);
    }else if(ac<be){face(a,b,c);face(c,e,a);}
    else{face(a,b,e);face(b,c,e);}
  }
  const floor=base-site.elevation, center=[width*.0173,floor,depth*.0237], bed=Object.keys(surfaces)[0];
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,bed,a,b,v,col);tri(out,bed,a,v,u,col);tri(out,bed,u,v,center,col);
  };
  for(let i=0;i<n;i++){
    edge(rows[0][i],rows[0][i+1]);edge(rows[i][n],rows[i+1][n]);
    edge(rows[n][i+1],rows[n][i]);edge(rows[i+1][0],rows[i][0]);
  }
}

const fade=(x,z)=>clamp(Math.min(.5-Math.abs(x)/width,.5-Math.abs(z)/depth)*14);
const bell=(x,z,sx,sz)=>Math.exp(-Math.pow(x/sx,2)-Math.pow(z/sz,2));

const bedColor='534637';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*2.977,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*3.5;
  y=h<=8?0:Math.max(.36,h+furrows*Math.min(h*.078,3));
  
  return y;
}

export function build(out,d){
  relief(out,d,-3,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-18))/100-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('40542f','b5aa62',band);
    const cliff=mix('534637','9b8f7f',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('104657','45868e',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    col=mix(col,'a09783',clamp((slope-.19)*1.9));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

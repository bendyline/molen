// Bunda Cliffs. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.21,0.39],
  "id": "bunda_cliffs",
  "title": "Bunda Cliffs",
  "anchor": [
    130.23333333,
    -31.581
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -3289.7,
        -2715.23
      ],
      [
        3289.7,
        -2715.23
      ],
      [
        3289.7,
        2715.23
      ],
      [
        -3289.7,
        2715.23
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -3289.7,
          -2715.23
        ],
        [
          3289.7,
          -2715.23
        ],
        [
          3289.7,
          2715.23
        ],
        [
          -3289.7,
          2715.23
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The near-vertical limestone wall at the Nullarbor edge of the Great Australian Bight.",
  "estimates": [
    "The story latitude falls at sea. This section follows the actual DEM coastal break along the same meridian approximately 41 km north. Cliff faces steepened between samples."
  ],
  "terrain": "Replace the 6700 × 5530 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/bunda-cliffs/",
      "license": "CC BY-SA 4.0",
      "facts": "Bunda Cliffs location and landscape context. The near-vertical limestone wall at the Nullarbor edge of the Great Australian Bight.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3529/2426.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 6700 by 5530 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3530/2426.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 6700 by 5530 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3529/2427.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 6700 by 5530 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3530/2427.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 6700 by 5530 m centred at the model anchor, north up.",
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

const width = 6700, depth = 5530;
const samples = [
  '67 66 68 66 67 68 68 69 66 68 70 68 71 72 70 69 70 72 71 72 72 72 70 71 70 71 74 71 70 70 71 71 70 68 70 70 71 70 69 69 70 66 65 68 69 68 66 69 67 66 67 67 68 67 66 65 65 65 65 66 66 66 65 65 68 68 66 69 70 68 69 67 68',
  '70 65 65 66 67 68 66 68 68 69 68 71 71 72 74 71 71 71 73 70 71 71 71 70 69 72 72 69 70 69 71 67 69 68 70 70 71 70 69 69 71 69 66 68 66 67 67 67 66 66 67 66 68 67 65 65 66 64 65 65 67 65 65 64 68 68 66 68 70 67 69 68 69',
  '65 65 66 66 66 66 66 68 69 70 69 67 71 71 74 70 71 72 74 73 69 69 71 70 70 70 70 73 70 70 72 70 70 67 70 69 69 70 68 70 70 69 67 67 65 67 66 65 67 66 66 66 65 64 66 65 63 65 65 66 63 65 66 66 66 65 69 67 67 68 69 70 68',
  '62 66 67 66 65 66 66 67 69 69 68 68 70 70 71 74 71 70 73 74 70 70 67 70 71 70 70 73 72 72 73 72 69 67 70 66 69 68 68 69 70 70 67 67 64 66 65 66 66 64 66 66 66 65 67 64 65 65 64 65 64 64 67 66 67 65 68 69 69 69 68 68 66',
  '63 66 66 66 63 66 68 68 67 69 68 71 69 70 73 73 71 69 71 74 69 72 67 71 70 70 72 72 72 73 73 71 68 68 67 67 70 68 68 68 70 69 68 67 65 66 64 65 64 62 66 65 67 65 66 65 64 65 64 65 64 64 67 64 66 66 67 69 67 67 67 66 68',
  '66 64 65 64 66 68 68 69 69 68 70 68 71 70 69 70 70 70 73 74 74 70 71 70 71 70 70 70 70 72 70 70 69 70 71 68 71 68 67 69 69 68 68 68 66 66 67 66 64 61 63 64 63 65 66 66 63 65 65 63 61 65 67 66 66 68 72 67 66 67 65 66 66',
  '63 65 65 65 68 69 65 69 68 68 72 67 71 69 69 72 73 70 72 73 73 71 71 70 72 71 73 71 71 72 70 71 70 68 70 69 70 70 68 69 70 69 69 67 68 67 67 65 65 64 64 64 63 65 66 64 64 63 63 63 64 65 65 68 66 67 71 66 66 65 64 64 64',
  '66 67 66 65 66 66 69 69 66 66 68 70 70 68 70 72 71 71 71 70 72 69 70 68 71 70 70 72 71 71 71 71 67 69 66 66 69 68 71 70 69 69 71 68 68 69 66 65 64 63 63 61 63 66 63 65 65 64 64 65 63 65 64 65 66 67 68 68 64 65 63 66 66',
  '67 65 65 65 68 67 69 70 67 67 69 73 70 72 69 73 71 69 70 71 72 73 70 66 71 71 72 70 72 72 71 69 67 70 69 68 69 70 69 66 66 70 67 70 70 67 66 65 66 63 66 61 65 65 64 64 64 65 67 64 63 64 64 65 66 66 67 66 64 64 62 66 65',
  '65 65 66 65 67 66 69 69 68 68 68 70 70 70 70 70 71 70 71 71 68 72 71 71 73 73 71 70 71 71 70 65 69 68 69 69 69 68 66 65 69 71 68 69 68 67 66 67 66 66 66 63 66 64 65 63 63 63 64 65 62 65 65 66 67 67 65 64 67 64 65 64 64',
  '68 67 68 66 66 68 67 68 68 68 70 68 69 71 71 73 71 71 70 72 71 69 71 72 73 72 70 70 71 68 68 66 66 69 70 67 69 71 70 68 69 68 69 67 67 66 68 65 66 63 64 65 61 65 63 62 64 64 63 65 66 64 64 65 64 66 65 64 63 64 63 66 65',
  '68 65 65 65 67 67 66 70 66 67 69 70 67 70 70 72 70 75 73 71 69 72 71 72 73 71 70 70 71 67 70 68 69 68 69 68 70 72 70 70 68 71 67 71 70 68 68 66 66 63 64 64 64 63 63 61 62 63 62 64 65 64 64 66 67 68 65 64 65 65 62 64 65',
  '67 66 65 65 65 66 67 69 65 68 67 70 68 71 71 69 70 73 71 71 68 71 72 70 70 72 71 72 69 69 71 69 71 69 69 68 70 70 68 70 69 70 68 69 68 67 67 64 66 65 64 63 65 62 63 62 61 60 63 65 63 64 66 67 66 65 66 64 64 64 63 64 66',
  '67 65 67 66 66 64 66 66 67 71 69 67 69 70 70 70 72 70 71 67 69 69 69 70 70 72 70 72 70 72 70 71 69 70 70 68 69 70 70 70 72 69 70 69 67 66 65 64 64 63 64 63 64 63 62 62 62 62 62 64 64 62 64 63 64 68 67 64 62 65 64 65 66',
  '65 65 66 67 66 66 65 67 66 67 66 67 68 72 71 71 71 72 71 67 67 69 68 67 70 70 70 69 72 69 72 70 69 68 69 68 69 69 69 71 68 70 71 70 68 68 65 66 64 65 64 64 63 65 64 61 61 60 61 63 60 62 64 64 65 66 65 66 61 64 64 66 66',
  '65 65 66 66 66 67 69 68 66 68 69 67 68 70 71 69 70 71 71 70 69 70 67 68 69 68 71 70 71 68 70 71 68 68 68 69 71 69 69 69 70 70 69 68 66 67 65 65 67 65 62 63 62 65 63 62 61 61 61 64 62 62 64 64 66 67 67 68 63 65 64 67 66',
  '65 66 65 64 66 67 68 68 70 70 71 67 66 69 69 71 71 69 71 70 66 68 66 68 69 70 70 70 70 70 71 69 68 68 67 69 68 69 70 69 69 70 70 68 67 66 66 63 64 61 64 65 61 62 62 62 62 63 63 60 61 63 61 65 66 67 66 66 67 66 64 64 64',
  '62 66 67 65 65 65 67 68 68 68 68 66 67 67 69 71 69 67 71 71 69 67 65 67 70 66 69 69 71 70 71 69 70 69 66 68 67 70 67 69 69 69 67 67 67 66 63 64 62 61 64 65 61 61 63 64 62 61 62 61 60 63 63 63 65 66 66 65 65 65 65 65 65',
  '63 65 67 65 66 67 67 68 67 70 69 70 67 66 67 70 68 68 69 69 69 66 71 70 68 69 68 71 70 71 72 70 70 69 68 66 68 68 69 68 69 69 68 68 65 65 66 62 63 62 62 61 62 61 61 65 62 62 61 62 60 62 63 64 66 66 65 65 64 64 66 65 63',
  '64 65 65 66 66 66 67 67 68 69 65 68 67 69 67 69 67 68 68 68 69 68 68 67 69 69 67 68 69 71 70 69 69 70 69 69 70 70 68 68 67 68 68 67 65 66 64 65 64 61 63 63 61 61 61 60 60 62 62 62 63 63 63 67 68 65 63 63 63 64 64 64 64',
  '66 66 65 65 65 67 67 69 68 69 67 67 68 69 68 68 68 65 68 70 69 68 67 67 69 71 71 67 70 70 69 70 69 68 68 69 70 69 67 70 68 68 67 67 66 67 65 66 63 64 63 64 61 60 61 61 63 64 63 62 64 66 64 65 65 65 63 62 64 62 65 65 66',
  '64 64 66 67 66 68 67 70 67 68 67 69 68 68 69 68 67 67 66 68 68 68 70 70 69 70 70 68 70 71 69 70 69 70 70 69 68 68 69 65 67 66 67 66 68 69 68 69 65 63 62 61 63 61 60 61 63 62 64 62 67 66 65 67 61 61 62 63 64 65 66 65 65',
  '64 66 67 67 67 67 68 70 67 68 68 67 68 69 67 66 69 67 68 69 68 69 68 69 70 70 69 69 70 71 70 70 69 69 68 69 68 68 68 67 66 65 67 67 69 70 67 68 68 65 64 63 61 62 61 63 62 63 66 63 65 65 64 66 61 62 65 63 64 65 67 66 64',
  '66 68 67 67 68 68 67 68 68 68 68 68 68 68 69 66 69 66 69 70 69 70 69 68 68 69 69 70 69 67 69 70 68 70 69 69 70 68 68 69 67 66 67 66 69 71 67 67 67 64 64 65 61 63 62 61 63 63 63 65 64 65 64 63 63 63 64 63 65 64 66 64 64',
  '68 66 66 66 68 66 69 69 69 69 68 68 69 69 66 67 68 67 68 69 68 69 69 69 68 69 69 69 68 69 67 67 69 68 68 68 66 67 71 69 67 65 67 67 71 70 68 66 66 62 63 62 65 62 62 62 63 60 58 60 64 66 66 64 64 61 65 67 64 67 61 64 64',
  '68 65 65 66 67 67 68 67 68 69 67 66 68 67 65 68 66 68 69 69 68 69 70 68 68 68 69 68 68 69 68 70 69 68 68 68 66 69 68 69 66 66 67 68 70 70 70 68 66 63 63 64 63 61 59 56 57 57 52 35 46 54 53 61 57 61 64 67 60 49 34 31 38',
  '68 67 66 66 66 69 67 64 67 68 67 68 69 67 68 67 67 69 67 69 66 68 69 68 67 69 69 68 70 67 68 70 68 66 67 68 68 68 67 71 69 67 68 70 69 67 66 66 65 39 38 54 47 38 36 24 26 29 23 28 27 20 25 29 30 32 31 34 27 28 24 13 21',
  '66 64 64 66 66 68 68 66 67 66 69 67 67 66 69 67 68 66 67 68 68 69 68 69 69 68 67 68 69 68 67 69 67 68 68 69 64 63 65 65 67 64 60 41 39 63 57 41 40 19 23 26 17 18 18 14 14 17 17 22 11 13 15 11 19 23 19 28 28 7 7 6 7',
  '67 65 64 67 67 68 68 67 67 67 69 67 67 65 67 66 66 65 69 69 68 69 68 67 69 67 66 68 68 68 67 69 69 67 67 66 67 65 63 64 58 40 29 29 25 29 22 25 9 14 11 11 12 11 9 8 8 7 6 5 5 5 6 7 7 8 9 9 8 6 2 2 2',
  '67 68 65 66 68 67 68 70 68 68 69 70 67 66 66 66 66 67 67 69 67 68 69 67 67 66 66 67 68 68 67 68 69 67 65 67 68 71 61 62 36 28 26 34 20 15 19 23 10 5 2 2 3 2 2 2 2 1 1 1 1 1 1 1 1 2 2 1 1 1 0 0 0',
  '67 67 65 66 66 66 71 68 66 67 66 66 65 66 65 66 66 66 68 66 67 67 69 68 66 65 66 67 66 66 68 68 69 70 58 53 52 47 37 20 18 10 5 3 2 2 1 0 0 -2 -3 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -2 -2 -2 -2 -2 -3 -3 -3 -2 -1 0 0',
  '70 68 69 65 67 69 74 71 70 71 70 68 67 67 65 65 66 65 68 64 66 66 67 67 65 66 65 66 70 65 70 55 51 56 31 22 28 24 19 14 8 4 1 0 0 -1 -1 -2 -2 -2 -2 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -2 -2 -2 -2 -2 -3 -3 -2 -2 -1 0 0',
  '57 59 59 43 43 45 55 63 59 60 69 71 73 68 69 70 68 68 68 67 68 69 68 67 64 69 67 67 66 46 48 31 28 31 16 18 16 9 6 3 2 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0',
  '13 21 26 17 13 20 14 18 36 18 25 28 28 39 30 40 53 53 59 47 47 51 57 58 52 43 35 38 25 13 15 16 12 9 5 1 -2 -3 -4 -4 -2 -1 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0',
  '11 16 16 13 8 9 16 10 18 12 9 26 39 26 17 16 14 25 12 29 20 25 27 9 17 18 19 20 17 10 8 7 5 3 1 -1 -2 -3 -3 -2 -2 -1 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0',
  '0 0 0 -2 -2 -1 -1 -1 -1 -1 0 4 6 5 4 4 4 4 5 7 8 8 7 6 4 3 2 3 2 0 -1 -2 -1 -1 0 0 0 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-3 -3 -3 -3 -4 -3 -3 -4 -4 -4 -3 -1 1 0 -1 -1 -1 -1 0 1 2 2 1 0 -1 -2 -3 -2 -3 -3 -3 -3 -3 -2 -1 0 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -3 -2 -1 -1 -2 -2 -2 -2 -2 -1 0 0 -1 -1 -2 -2 -3 -3 -3 -2 -2 -2 -2 -1 -1 0 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 0 0 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='rrrrssrrrrrrrrrrsrrssssssssrrrrrrssr..srrsrrrrrrrrrrrrrrrrrrrrsss..ssrrrrrrsrrs.ssssrrrrrrrrrrrrrrrrrrrrrrsssrrrrrrrrrrrsssssrrrsssrrrrrrrrrrrrrrrrrrrrrrrrrrsrsrrsssssrrrssrsrrrrrrrsrrrrrrrrrrrsrrrrrrrrrrrrsrrrrrssssrrrrrrrsrrrrrrrrrsssrrrrsrrrrrrrrrrrrrrrsssrrrrrrrrrrrrrrrssssrrrrrrrrrrrrrrrrrrrs.s.rrrrrrrrsrrrrrsssssrrrrrrrrrrrrrrrrrrrrsrrrrrrrrrrrrrrrrrsssrrrrrrrrrrrrrrrrrrrrrsrrrrrrrrrrrrrrrrs.ssrrrrrrrrsrrrrrrrrsrrrrrrrrrrrrssrrrrrsssssrrrrrrrssrrrsrrrrrrsssrrrrrrrrssrsrrrssssrsrrrrrrsssrrrrrrrrrsrrrrrrrrrrs.sssrrssssssrrrrrsrssrssrrrrrrsrrrrrrrrrrssssrrrrrssssssrrsssssssssrssrrssrrrrrrrrrssrrrrrrrsssssrrrrrrssssssssssssssssrrrrrrsssrrrrrrssrrrsrssrrrsssssssssrsssssrrrrrrrsssrrrrrrrrrrrssrrrssssssssssrssssssrrrrrsrrrrrssrssssss.....s...gg.ssrrrrssssssrrrrsrrrrssss...................ssssssssssssrrrrsss...................................g...............................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/9112)*size-.5,v=clamp(.5+z/9112)*size-.5;
    const i=Math.floor(u),j=Math.floor(v);
    const at=(a,b)=>{
      if(a<0||b<0||a>=size||b>=size)return tone;
      const c=coverMap[b*size+a];
      return c==='g'?rgb('375831'):c==='r'?rgb('ad5535'):c==='s'?rgb('c4a371'):c==='d'?rgb('595344'):tone;
    };
    return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j);
  };
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('b58158','94623d',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    tri(out,slot,a,b,c,mix(baseColor,mix(tone,sampleTone(x,z,tone),.66),weight*1.43));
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

const bedColor='744e36';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*8.268,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*2.77;
  y=h<=2?0:Math.max(.36,h+furrows*Math.min(h*.078,13));
  if(h<27)y=0;else y=Math.max(59,y);
  return y;
}

export function build(out,d){
  relief(out,d,-13,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-4))/79-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('5b5d2d','d9b265',band);
    const cliff=mix('744e36','c99463',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('0e4859','439493',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    col=mix(col,'dbbf94',clamp(slope*1.13));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

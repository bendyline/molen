// Cape Agulhas. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "cape_agulhas",
  "title": "Cape Agulhas",
  "anchor": [
    20.002541666667,
    -34.833333333333
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -1399.35,
        -1635.03
      ],
      [
        1399.35,
        -1635.03
      ],
      [
        1399.35,
        1635.03
      ],
      [
        -1399.35,
        1635.03
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -1399.35,
          -1635.03
        ],
        [
          1399.35,
          -1635.03
        ],
        [
          1399.35,
          1635.03
        ],
        [
          -1399.35,
          1635.03
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Rocky southern tip of Africa with the red and white Cape Agulhas lighthouse behind the shore.",
  "estimates": [
    "Lighthouse location, height and keeper’s building are approximate within the higher ground northeast of the tip. Shore inferred from DEM."
  ],
  "terrain": "Replace the 2850 × 3330 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/cape-agulhas/",
      "license": "CC BY-SA 4.0",
      "facts": "Cape Agulhas location and landscape context. Rocky southern tip of Africa with the red and white Cape Agulhas lighthouse behind the shore.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4550/4942.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2850 by 3330 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4551/4942.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2850 by 3330 m centred at the model anchor, north up.",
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
  },
  "beacon": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 2850, depth = 3330;
const samples = [
  '81 80 76 75 74 74 74 75 76 76 77 77 75 72 73 76 75 73 72 75 76 76 78 81 81 80 82 81 80 80 79 79 77 78 77 78 80 82 86 86 91 95 97 97 98 98 102 105 105 109 111 113 114 115 115 115 114 116 114 111 111 113 115 115 115 110 107 103 103 108 110 107 108',
  '78 78 75 74 74 74 74 74 73 75 76 77 74 71 71 74 73 71 72 73 71 70 72 73 74 78 79 79 77 79 80 80 79 79 76 76 78 78 80 78 80 82 82 82 87 89 92 90 90 95 94 94 95 94 93 97 98 101 101 102 101 104 105 105 106 98 90 80 73 78 82 83 85',
  '75 74 74 73 72 72 72 72 72 72 74 74 73 72 72 72 72 70 70 70 69 69 67 67 70 72 73 73 73 73 73 73 74 76 73 75 74 74 73 73 72 73 75 76 78 82 85 83 83 85 84 83 83 81 80 79 80 83 84 91 89 89 87 82 81 73 68 59 56 56 56 50 59',
  '72 72 71 72 71 71 72 72 71 71 71 71 70 71 72 72 72 72 70 71 72 70 69 69 69 68 68 68 66 65 67 67 67 67 66 67 69 68 68 69 67 68 69 68 69 70 75 73 74 76 75 76 75 71 71 71 71 69 67 70 71 67 64 60 55 49 45 41 35 30 28 30 32',
  '72 72 70 70 71 71 72 72 72 71 71 70 70 69 69 71 72 70 70 71 72 72 73 72 70 67 68 68 68 68 66 63 63 64 63 63 64 64 62 62 63 63 63 63 64 65 67 66 67 69 68 66 67 64 66 66 63 60 59 57 54 46 44 42 36 29 26 27 26 25 23 22 23',
  '69 70 68 66 69 71 69 71 73 73 74 71 69 70 70 71 70 69 69 70 69 69 68 69 67 65 65 65 66 65 64 63 62 64 62 62 61 61 56 53 56 56 57 56 57 59 57 56 59 61 59 57 58 57 55 54 54 55 52 46 39 32 32 29 25 22 19 17 18 19 19 18 15',
  '64 65 65 65 67 70 69 69 69 70 71 69 70 69 70 70 69 67 66 67 66 66 65 64 65 62 62 62 63 63 63 62 62 62 61 59 57 57 54 51 51 53 54 52 51 50 51 50 51 55 51 49 52 49 48 48 47 44 41 34 31 28 23 21 21 17 17 16 14 14 15 14 13',
  '60 61 62 62 62 63 64 65 66 67 68 67 67 67 67 68 68 62 63 67 69 66 64 61 63 62 61 61 62 61 62 62 58 54 56 56 53 52 52 52 52 50 50 49 49 48 48 45 45 46 46 43 42 44 44 42 41 34 30 26 21 20 19 18 16 15 14 13 12 12 12 11 11',
  '57 59 60 59 59 59 61 59 60 64 64 65 64 64 63 65 64 61 63 66 66 65 63 62 63 64 64 65 61 60 60 60 56 53 53 53 50 49 50 49 49 47 46 46 47 47 45 44 45 43 43 42 41 40 40 37 33 26 20 18 16 15 17 15 15 14 13 10 12 12 11 11 11',
  '57 59 60 58 58 61 60 59 59 61 63 63 63 62 63 64 63 62 63 65 65 64 63 64 66 66 65 68 64 62 61 60 58 55 55 54 50 48 47 46 45 45 46 46 46 46 45 44 43 42 41 40 39 35 35 32 29 22 20 17 16 16 15 14 15 13 12 10 10 11 13 12 10',
  '63 62 60 61 61 61 63 62 62 63 60 61 61 63 64 66 63 62 61 61 66 68 68 66 66 66 66 66 66 66 63 62 59 57 54 53 51 49 46 45 44 47 47 45 44 46 44 42 41 39 38 37 37 36 33 27 26 22 20 18 17 16 15 13 13 12 10 10 9 11 10 10 8',
  '66 66 65 66 64 64 65 67 68 67 65 64 66 67 69 68 67 66 66 67 69 74 71 66 65 65 64 63 63 63 60 58 57 56 52 50 50 50 47 46 45 45 45 46 47 45 43 44 43 41 41 41 41 41 38 29 26 20 19 18 17 16 15 16 14 12 11 10 11 11 9 9 6',
  '69 70 69 69 70 68 69 70 71 73 72 69 72 71 72 70 69 69 71 73 72 72 73 70 69 67 63 62 61 60 58 57 57 56 54 50 47 49 48 46 45 45 44 45 45 42 40 40 40 40 40 40 40 39 36 27 24 19 19 15 15 16 14 14 13 13 12 9 10 9 8 6 4',
  '70 71 69 71 70 71 72 73 72 72 73 77 76 75 74 73 70 75 75 74 75 74 72 72 70 67 64 62 61 61 60 57 57 56 56 50 46 49 51 48 47 46 43 43 41 40 40 38 37 37 36 36 36 33 30 25 21 19 17 15 15 16 14 12 11 12 9 4 6 7 6 4 2',
  '68 68 67 69 70 71 72 74 72 72 74 75 75 76 78 77 77 77 76 75 76 74 73 71 69 66 65 64 62 61 59 59 58 57 56 52 48 50 52 50 48 46 45 42 37 36 36 36 36 35 35 33 32 31 31 21 20 16 15 15 14 15 15 10 7 5 6 1 3 4 5 5 4',
  '64 64 64 66 71 71 71 72 71 73 74 74 75 76 76 77 78 78 76 75 74 73 70 68 67 67 66 65 62 61 59 59 58 58 57 54 51 50 51 50 48 48 46 45 39 37 36 37 36 35 33 31 31 31 30 22 20 16 12 12 11 13 10 7 7 2 1 5 4 3 3 3 3',
  '60 63 62 62 65 68 66 66 70 72 72 71 71 71 72 73 76 75 75 75 74 72 70 67 67 65 64 63 61 60 58 58 57 57 55 52 52 52 53 51 50 48 48 48 45 42 41 38 37 37 34 36 36 34 32 26 19 14 13 11 11 10 9 7 5 5 3 3 3 3 2 2 2',
  '57 59 61 61 62 64 62 66 69 69 68 69 69 70 70 69 70 71 73 74 74 72 70 67 67 64 61 62 61 60 59 57 56 54 53 52 52 53 52 51 49 49 51 50 48 48 46 42 40 41 38 41 38 33 30 22 19 18 16 11 10 11 11 8 5 3 3 2 1 1 1 1 1',
  '51 57 59 60 60 61 63 65 65 64 65 64 64 65 65 66 67 66 67 72 70 67 66 66 68 68 60 59 60 60 61 58 53 53 51 52 52 54 52 49 47 48 47 46 47 51 48 46 44 45 44 41 37 29 25 18 17 17 14 12 10 10 9 6 5 5 5 0 0 0 1 1 0',
  '50 55 56 57 58 59 61 61 61 62 63 63 62 63 63 61 61 61 62 62 61 60 60 61 63 62 59 59 61 61 57 56 52 52 49 48 49 50 51 50 46 44 44 42 43 43 44 46 45 45 44 39 34 25 21 17 14 12 10 7 8 9 9 7 7 7 5 3 2 0 1 0 0',
  '48 49 52 52 55 56 58 57 57 60 60 60 60 60 59 59 59 57 57 57 57 54 55 56 53 56 56 56 57 55 51 48 44 45 46 46 44 44 43 43 43 41 40 39 40 40 41 45 45 39 37 31 27 20 15 13 13 11 10 8 8 9 7 6 7 7 4 1 0 1 2 0 0',
  '43 43 45 47 50 52 56 54 55 55 56 57 57 56 56 55 53 53 55 57 56 56 55 52 51 51 52 52 53 50 48 47 45 44 45 43 41 38 39 38 38 38 35 35 38 37 33 36 36 34 32 24 20 16 13 12 13 10 9 9 8 5 2 6 6 3 2 -1 1 2 0 0 0',
  '40 42 44 44 45 49 51 53 51 49 51 52 54 55 54 54 54 53 54 53 53 52 51 49 49 51 52 51 48 46 46 47 44 44 45 42 39 39 39 36 36 36 35 36 36 34 31 32 32 30 28 21 18 15 14 11 10 7 5 5 4 2 2 4 4 3 1 1 1 0 0 0 0',
  '35 35 39 39 41 43 44 46 45 44 45 48 47 47 48 48 48 47 47 48 48 47 47 45 44 44 46 46 46 45 45 45 45 43 40 40 39 39 38 36 34 34 36 37 35 34 30 30 31 26 23 22 17 14 13 11 7 4 4 3 1 1 2 1 0 0 0 0 0 0 0 0 0',
  '32 33 36 37 37 37 38 40 39 37 40 40 41 41 41 39 40 40 40 44 44 44 44 42 41 40 41 44 42 42 42 43 40 38 39 38 38 36 36 36 34 33 34 33 32 32 31 29 27 24 23 18 13 10 10 10 7 4 3 3 2 1 1 0 0 0 0 0 0 0 0 0 0',
  '25 25 24 24 28 30 31 30 29 32 33 35 34 33 33 34 36 36 36 37 36 38 38 36 36 37 39 38 41 41 40 39 38 37 37 36 33 33 33 33 31 30 29 27 23 24 24 24 21 21 22 16 11 8 9 11 8 4 4 2 1 0 0 0 0 0 0 0 0 0 0 0 0',
  '15 16 16 17 18 22 22 21 22 23 24 26 26 25 26 27 28 27 28 30 30 35 35 32 32 32 33 30 32 32 32 34 33 35 35 34 33 32 31 32 27 25 21 18 15 15 16 15 14 15 19 15 13 11 10 10 6 3 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0',
  '7 8 9 11 12 13 12 11 14 16 15 17 16 17 18 19 19 19 20 25 27 29 29 28 28 28 28 27 28 28 28 28 28 30 29 29 30 29 28 27 21 19 14 13 12 13 10 10 11 11 11 13 11 12 12 10 7 4 3 2 2 1 0 0 0 0 0 0 0 0 0 0 0',
  '8 8 8 9 7 7 8 9 11 12 13 14 12 9 10 11 11 13 14 18 21 27 28 28 29 28 29 28 27 28 25 26 26 25 25 26 27 26 24 21 15 13 12 9 10 7 7 8 8 8 8 7 8 10 9 10 9 7 4 3 2 1 1 0 0 0 0 0 0 0 0 0 0',
  '6 7 8 9 6 6 7 10 11 11 12 12 10 8 9 8 8 12 12 14 16 22 23 26 27 27 28 25 26 26 23 23 21 22 24 23 23 22 18 15 13 12 10 8 8 7 6 6 6 6 7 6 6 7 7 7 8 8 4 2 0 1 1 0 0 0 0 0 0 0 0 0 0',
  '4 4 5 6 6 8 8 8 10 9 8 8 9 10 10 7 7 11 11 12 12 13 14 18 19 23 24 23 20 20 19 18 16 17 20 19 21 17 12 11 10 11 9 9 9 8 7 5 5 4 4 4 4 4 4 2 5 5 4 3 3 2 1 0 0 0 0 0 0 0 0 0 0',
  '4 4 4 4 5 8 9 8 8 6 5 7 8 8 7 6 7 9 9 10 12 12 11 13 13 16 19 19 14 13 13 13 11 12 14 15 12 11 10 11 8 7 8 9 8 8 6 5 4 1 2 1 2 3 4 2 3 4 3 4 3 2 1 0 0 0 0 0 0 0 0 0 0',
  '3 3 4 4 6 7 7 7 6 6 4 4 4 5 4 5 5 6 5 8 9 9 8 8 9 10 12 11 8 8 8 9 7 8 10 10 9 8 9 9 6 6 6 7 7 7 5 2 1 1 1 -2 0 3 3 2 3 3 2 1 2 1 2 0 0 0 0 0 0 0 0 0 0',
  '2 2 3 4 5 5 5 6 6 3 2 -1 0 2 1 4 4 2 2 5 5 4 4 6 6 8 8 7 7 6 6 7 7 6 7 7 5 7 8 6 5 6 4 4 6 6 4 1 1 1 1 2 -1 0 1 1 3 4 2 1 0 0 1 1 0 0 0 0 0 0 0 0 0',
  '2 1 0 0 2 3 3 3 2 3 2 1 1 1 1 4 4 2 2 1 1 4 4 3 3 5 5 5 5 5 6 7 7 5 3 4 6 7 5 3 3 3 3 3 4 3 1 1 1 1 0 0 1 1 1 1 1 1 1 3 2 1 1 1 0 0 0 0 0 0 0 0 0',
  '3 0 -2 -1 2 1 0 -1 -1 1 1 1 1 1 1 3 2 2 2 3 1 3 3 3 2 4 4 4 4 4 5 5 4 3 3 3 3 3 3 1 1 2 2 3 2 1 0 1 1 0 0 -1 -1 1 1 0 1 0 0 3 3 1 1 0 0 0 0 0 0 0 0 0 0',
  '3 3 2 1 4 1 0 0 0 -2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 4 4 4 2 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 -1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 1 1 0 3 3 2 1 1 1 1 1 2 2 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 -3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
  const n = [14,34,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('78814a','8b846f',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[140,535,2241,10178][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  
  // Foundation breaks for cape-agulhas-lighthouse.
  // Estimated benches from placed footprints and Qualla terrain. Each level shares
  // perimeter samples with the parent grid. Pairs index that grid, triples are local
  // metre controls. Only the enclosed cells are retriangulated around these controls.
  const [border, benches] = [[[],[[[9,5,11,6],[[9,5],[10,5],[11,5],[9,6],[10,6],[11,6],[573.3128,14.088,-449.6508],[608.9128,14.088,-449.6508],[573.3128,14.088,-431.0508],[608.9128,14.088,-431.0508]],[9,7,6,6,8,9,2,1,7,7,1,6,1,0,6,6,0,8,8,4,9,9,2,7,3,4,8,5,2,9,0,3,8,4,5,9]]]],[[],[[[23,12,25,13],[[23,12],[24,12],[25,12],[23,13],[24,13],[25,13],[573.3128,14.088,-449.6508],[591.1128,14.088,-449.6508],[608.9128,14.088,-449.6508],[573.3128,14.088,-440.3508],[591.1128,14.088,-440.3508],[608.9128,14.088,-440.3508],[573.3128,14.088,-431.0508],[591.1128,14.088,-431.0508],[608.9128,14.088,-431.0508]],[10,7,6,6,9,10,9,12,10,12,13,10,13,11,10,10,11,7,11,8,7,13,14,11,8,1,7,7,1,6,12,4,13,13,4,14,1,0,6,6,0,9,9,3,12,12,3,4,0,3,9,8,2,1,11,2,8,5,2,11,5,11,14,4,5,14]]]],[[],[[[50,25,52,28],[[50,25],[51,25],[52,25],[50,26],[52,26],[50,27],[52,27],[50,28],[51,28],[52,28],[573.3128,14.088,-449.6508],[591.1128,14.088,-449.6508],[608.9128,14.088,-449.6508],[573.3128,14.088,-440.3508],[591.1128,14.088,-440.3508],[608.9128,14.088,-440.3508],[573.3128,14.088,-431.0508],[591.1128,14.088,-431.0508],[608.9128,14.088,-431.0508]],[14,11,10,10,13,14,13,16,14,16,17,14,14,15,11,17,15,14,15,12,11,17,18,15,1,3,10,10,3,13,13,5,16,1,10,11,3,5,13,16,8,17,8,6,18,15,4,12,12,1,11,6,4,15,8,18,17,18,6,15,4,1,12,1,0,3,5,8,16,5,7,8,4,2,1,8,9,6]]]],[[],[[[100,52,104,54],[[100,52],[101,52],[102,52],[103,52],[104,52],[100,53],[104,53],[100,54],[101,54],[102,54],[103,54],[104,54],[573.3128,14.088,-449.6508],[591.1128,14.088,-449.6508],[608.9128,14.088,-449.6508],[573.3128,14.088,-440.3508],[591.1128,14.088,-440.3508],[608.9128,14.088,-440.3508],[573.3128,14.088,-431.0508],[591.1128,14.088,-431.0508],[608.9128,14.088,-431.0508]],[16,13,12,12,15,16,15,18,16,18,19,16,13,1,12,14,2,13,13,2,1,17,13,16,19,17,16,17,14,13,15,5,18,12,5,15,0,5,12,7,8,18,18,8,19,19,20,17,9,20,19,8,9,19,1,0,12,6,14,17,4,3,14,14,3,2,5,7,18,9,10,20,20,6,17,11,6,20,6,4,14,10,11,20]]]]][d];
  for (const [i,j,y] of border) rows[j][i][1]=y;
  const covered=(i,j)=>benches.some(([[l,t,u,v]])=>i>=l&&i<u&&j>=t&&j<v);
  for(const [,points,indices] of benches){
    const vertices=points.map(p=>p.length===2?rows[p[1]][p[0]]:p);
    for(let k=0;k<indices.length;k+=3)face(vertices[indices[k]],vertices[indices[k+1]],vertices[indices[k+2]]);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    if(covered(i,j))continue;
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

// Sealed profiles. Rings run clockwise on the plan, from floor to cap.
function solid(out,slot,rings,pigment) {
  const a=rings[0], b=rings[rings.length-1];
  const middle=r=>[0,1,2].map(i=>r.reduce((s,p)=>s+p[i],0)/r.length);
  const lo=middle(a),hi=middle(b),n=a.length;
  const color=(i,j)=>typeof pigment==='function'?pigment(i,j):rgb(pigment);
  for(let i=0;i<n;i++){
    const k=(i+1)%n;
    tri(out,slot,lo,a[i],a[k],color(i,-1));
    tri(out,slot,hi,b[k],b[i],color(i,rings.length-1));
    for(let j=0;j<rings.length-1;j++){
      const u=rings[j],v=rings[j+1],tone=color(i,j);
      tri(out,slot,u[i],v[i],v[k],tone);
      tri(out,slot,u[i],v[k],u[k],tone);
    }
  }
}

// Profile tuples are [height, half width, half depth, local x, local z].
function block(out,slot,x,z,angle,profile,col){
  const c=Math.cos(angle),s=Math.sin(angle);
  const rings=profile.map(([y,w,h,l=0,t=0])=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[x+c*(a+l)-s*(b+t),y,z+s*(a+l)+c*(b+t)]));
  solid(out,slot,rings,col);
}

function pillar(out,slot,x,z,n,profile,col,rot=0) {
  solid(out,slot,profile.map(([y,rx,rz=rx,dx=0,dz=0])=>Array.from({length:n},(_,k)=>{
    const a=Math.PI*2*k/n+rot;
    return [x+dx+rx*Math.cos(a),y,z+dz+rz*Math.sin(a)];
  })),col);
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*2.964,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*4.17;
  y=h<=2?0:Math.max(.36,h+furrows*Math.min(h*.078,6));
  
  return y;
}

export function build(out,d){
  relief(out,d,-6,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-3))/119-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('40542f','b5aa62',band);
    const cliff=mix('534637','9b8f7f',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('154656','68a9ae',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    
    return ['rock',col];
  });
  const x=475,z=-725,h=ground(x,z,height(x,z))-site.elevation,H=27;
  const n=[6,8,12,20][d];
  pillar(out,'beacon',x,z,n,[[h-H*.83,H*.23],[h+.22*H,H*.22],[h+.39*H,H*.2],[h+.59*H,H*.17],[h+.72*H,H*.16],[h+.77*H,H*.24],[h+.81*H,H*.24],[h+.82*H,H*.14],[h+.93*H,H*.14],[h+H,.3]],(_i,j)=>rgb(j===7?'35535a':j===8||j===5||j===1||j===3?'a2301f':'eae6db'));
  block(out,'beacon',x-9,z-6,.37,[[h-11,7,5],[h+5,7,5]],'e8dfce');
  block(out,'beacon',x-9,z-6,.37,[[h+4.9,7.5,5.5],[h+7,5,.1]],'8a3b2a');
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

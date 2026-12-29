// Mount Cynthus. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [2.08,0.51],
  "id": "cynthus",
  "title": "Mount Cynthus",
  "anchor": [
    25.272,
    37.395
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -554.83,
        -535.19
      ],
      [
        554.83,
        -535.19
      ],
      [
        554.83,
        535.19
      ],
      [
        -554.83,
        535.19
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -554.83,
          -535.19
        ],
        [
          554.83,
          -535.19
        ],
        [
          554.83,
          535.19
        ],
        [
          -554.83,
          535.19
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Granite eminence of Delos above the Aegean with dusty, sparsely covered shoulders.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls."
  ],
  "terrain": "Replace the 1130 × 1090 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/cynthus/",
      "license": "CC BY-SA 4.0",
      "facts": "Mount Cynthus location and landscape context. Granite eminence of Delos above the Aegean with dusty, sparsely covered shoulders.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/18683/12708.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1130 by 1090 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/18684/12708.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1130 by 1090 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/18683/12709.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1130 by 1090 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/18684/12709.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1130 by 1090 m centred at the model anchor, north up.",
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

const width = 1130, depth = 1090;
const samples = [
  '0 0 0 0 0 1 1 1 2 4 5 6 7 7 8 9 10 10 11 12 13 13 14 15 16 17 17 18 19 20 22 23 24 25 26 26 25 25 24 23 23 22 20 18 17 15 14 13 12 11 10 8 6 2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 1 1 2 3 4 5 6 7 8 9 9 10 11 12 12 13 14 15 16 16 17 18 19 20 21 22 23 24 25 26 26 26 25 25 24 23 22 20 19 17 15 14 13 12 11 10 8 6 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 1 1 1 2 3 4 5 6 7 8 9 10 10 11 12 13 14 14 15 16 17 18 19 20 21 22 23 24 25 26 26 26 26 26 25 25 24 22 20 19 17 15 14 12 11 10 9 8 6 4 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 1 1 2 2 3 4 5 6 8 8 9 10 11 12 13 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 27 27 27 27 26 25 24 23 21 19 17 15 14 12 11 10 9 8 6 5 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 1 1 2 3 4 5 6 7 8 9 10 10 11 12 13 14 14 15 17 18 19 20 21 22 23 24 25 26 27 27 28 28 28 28 27 26 25 23 21 20 18 16 14 12 11 10 9 8 7 6 4 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 1 2 3 3 4 5 6 7 8 9 10 11 12 13 13 14 15 16 17 18 19 21 22 23 24 25 27 27 28 29 29 29 29 29 29 27 26 24 22 20 18 16 14 13 11 10 9 8 7 6 4 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 1 2 3 4 5 6 7 7 9 9 10 11 12 13 14 15 16 17 18 19 20 21 22 24 25 26 28 29 30 31 31 31 31 31 30 29 27 25 23 21 19 17 15 14 12 10 9 8 7 6 4 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 2 3 4 4 5 6 7 8 9 10 11 12 12 13 14 15 16 17 18 19 21 22 23 25 26 28 29 30 32 33 33 33 33 32 32 30 28 26 24 22 20 18 16 14 13 11 10 9 8 7 5 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 2 3 4 5 6 7 7 8 9 10 11 12 13 14 15 15 17 18 19 20 21 22 24 26 27 29 31 32 33 34 34 34 34 34 33 32 30 28 25 23 21 19 17 15 13 11 10 9 8 7 5 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 1 1 2 4 5 6 6 7 8 9 10 10 11 12 13 14 15 16 17 18 20 21 22 23 24 26 28 30 32 33 34 35 36 36 36 36 35 33 32 30 27 25 23 20 18 16 14 12 11 10 9 8 5 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 1 2 3 4 5 6 7 8 9 9 10 11 12 13 13 15 15 16 17 19 20 21 23 24 25 28 29 31 32 34 35 36 37 37 38 37 36 35 34 32 29 27 24 22 19 17 15 13 12 10 9 9 6 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 1 2 3 5 6 7 8 9 9 10 11 11 12 13 14 15 16 17 18 19 20 22 23 24 26 28 30 32 33 35 36 37 38 39 39 39 38 37 36 34 31 29 26 23 21 19 16 14 12 11 9 9 7 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 1 2 3 4 6 7 8 8 9 10 10 12 12 13 14 14 15 16 17 19 20 21 22 24 25 26 29 31 32 34 35 37 38 40 40 41 40 40 39 38 36 33 31 28 26 23 20 18 15 13 11 10 9 8 6 2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 2 4 5 6 7 8 9 10 10 11 13 13 14 14 15 16 17 18 20 21 22 23 24 25 27 29 31 33 35 36 37 39 41 41 42 42 42 41 40 38 36 34 31 28 25 22 19 16 14 12 10 9 9 8 5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-1 1 3 5 6 7 8 9 10 11 12 13 14 14 15 16 16 17 18 19 21 22 23 24 25 26 28 30 31 33 35 37 38 40 42 42 43 44 44 43 42 41 39 36 34 31 28 24 21 18 15 13 11 10 9 8 7 3 0 -1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 2 4 6 7 8 9 10 11 12 13 14 14 15 16 17 18 19 19 20 22 23 24 25 27 28 29 30 32 34 36 38 39 41 42 44 45 45 46 45 45 44 42 40 37 34 30 27 24 20 17 15 12 11 10 9 8 6 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 4 5 7 8 9 10 11 12 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 28 29 30 31 33 35 37 39 41 42 43 45 46 48 48 48 47 47 45 43 40 37 34 30 26 22 19 16 14 12 11 10 9 7 5 2 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '4 6 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 28 29 30 31 32 34 36 39 40 42 43 45 47 48 50 50 50 50 50 48 46 43 40 37 33 29 24 21 18 15 13 12 11 10 8 7 4 1 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 7 7 8 9 10 11 12 13 14 14 15 17 18 19 20 21 22 23 24 25 27 28 29 30 31 32 34 36 38 39 41 43 45 47 48 50 51 52 53 53 53 51 49 46 43 40 36 32 26 23 20 17 15 13 12 11 9 9 6 4 3 2 0 -1 0 0 0 0 0 0 0 0',
  '5 8 8 8 10 11 12 13 14 14 15 16 18 19 20 21 22 23 23 24 27 28 30 30 31 32 33 35 37 39 40 42 44 46 49 50 52 53 54 55 56 55 54 52 49 46 42 38 34 29 25 22 19 17 14 13 12 10 9 8 7 6 4 1 0 0 0 0 0 0 0 0 0',
  '5 9 8 9 10 12 13 14 15 16 16 17 19 20 21 22 23 24 25 26 28 30 31 32 32 33 34 36 38 40 42 43 45 48 50 52 54 55 56 57 58 57 56 54 52 48 45 41 37 32 28 25 22 19 17 14 13 12 10 9 8 7 5 3 3 2 0 0 0 0 0 0 0',
  '6 9 9 10 11 13 14 15 16 17 17 18 19 20 21 22 24 25 26 27 30 31 33 33 33 33 35 37 39 41 43 45 47 49 52 54 56 58 59 60 60 60 58 57 54 51 47 43 39 35 31 27 24 22 19 16 15 13 12 10 9 8 6 5 5 3 0 0 0 0 0 0 0',
  '8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 28 30 32 33 33 34 34 35 38 40 42 44 46 48 51 54 57 59 60 62 63 63 63 61 59 57 53 49 45 42 37 33 30 26 24 22 19 18 15 13 11 10 8 7 6 6 4 1 0 0 0 0 0 0',
  '10 10 11 12 13 14 15 16 17 18 19 19 21 21 22 23 25 26 27 28 31 33 34 34 34 35 36 39 41 43 45 47 50 53 56 59 61 63 64 65 66 65 64 62 59 55 52 48 44 39 36 32 29 26 24 22 20 17 15 13 11 9 7 6 5 3 1 0 0 0 0 0 0',
  '10 10 12 13 14 15 16 17 18 19 20 21 21 22 23 24 25 26 27 29 31 33 34 35 35 35 37 39 42 44 46 48 51 54 58 61 63 66 67 68 69 68 67 65 62 58 55 51 47 43 39 36 32 29 27 25 23 20 17 15 12 10 8 7 6 3 1 0 0 0 0 0 0',
  '10 11 12 14 15 16 17 18 19 20 21 22 22 22 23 24 25 26 27 29 31 33 34 35 35 36 37 40 42 44 47 49 53 55 60 63 66 68 70 71 72 71 70 68 65 62 59 55 51 46 42 39 36 33 30 27 25 22 20 16 13 11 9 7 6 4 1 0 0 0 0 0 0',
  '10 12 13 15 16 17 19 20 21 21 22 22 23 23 24 25 26 27 28 29 31 33 34 35 35 36 38 40 42 45 48 51 54 57 62 65 68 71 73 74 75 75 73 71 68 65 62 58 55 50 46 42 39 36 33 30 28 24 21 18 15 12 10 8 6 4 1 -1 0 0 0 0 0',
  '11 13 15 16 17 19 20 22 22 23 23 23 24 24 25 26 27 28 28 30 31 33 34 35 36 37 38 40 43 46 49 52 56 59 64 68 72 74 76 78 79 79 78 76 73 70 67 63 59 54 50 46 43 40 37 33 30 26 23 19 16 13 10 8 8 5 1 -1 0 0 0 0 0',
  '12 14 15 17 18 20 22 22 23 24 24 24 25 26 26 27 27 28 29 30 32 33 34 35 36 37 38 41 43 46 49 53 57 61 67 71 75 77 80 82 83 84 83 81 78 75 72 68 64 59 54 50 46 43 40 36 32 27 24 20 17 14 11 9 9 6 1 -1 0 0 0 0 0',
  '12 14 16 17 19 21 23 23 24 25 26 26 27 27 27 28 28 29 30 31 32 33 34 35 36 37 39 42 44 48 51 54 59 63 69 73 77 81 83 86 87 88 87 86 83 80 77 73 69 63 59 54 50 46 42 38 34 28 25 21 17 14 11 10 9 5 1 -1 0 0 0 0 0',
  '12 14 16 18 20 22 23 25 26 27 28 28 28 29 29 29 29 30 30 31 32 33 34 35 36 38 39 42 45 49 52 56 61 65 71 75 80 84 87 90 91 92 92 90 88 85 81 77 73 67 62 58 53 48 44 40 35 29 25 22 18 14 12 11 6 2 0 0 0 0 0 0 0',
  '13 15 17 19 21 23 24 26 28 29 29 30 30 30 30 30 30 30 31 32 32 33 34 35 36 38 40 43 46 50 53 57 62 66 73 77 82 86 90 93 95 96 96 95 92 89 85 81 77 71 65 61 55 50 46 41 36 30 26 22 18 14 13 12 3 -1 0 0 0 0 0 0 0',
  '13 15 17 20 22 24 26 27 29 30 30 31 31 31 31 30 30 31 31 32 33 34 35 36 37 39 41 44 47 51 54 58 63 67 74 79 84 88 92 95 98 99 99 98 96 93 89 85 81 74 69 63 58 53 48 43 38 31 27 22 18 15 14 13 3 -2 -1 0 0 0 0 0 0',
  '14 16 18 20 22 25 27 28 29 30 30 31 31 31 31 31 31 31 32 32 33 34 35 36 38 40 42 45 48 52 55 59 64 68 74 79 84 89 93 97 99 101 101 101 99 96 93 88 84 78 72 66 60 55 49 44 39 32 27 23 19 16 15 14 4 -1 0 0 0 0 0 0 0',
  '14 16 18 20 22 25 27 28 29 30 30 30 31 31 30 30 31 31 32 33 34 35 36 37 39 41 43 47 50 53 56 60 64 69 75 79 84 89 93 97 100 101 101 102 101 99 95 91 87 80 74 68 62 56 51 45 40 33 28 23 19 17 16 15 5 -1 0 0 0 0 0 0 0',
  '14 16 18 20 22 24 26 28 29 30 30 30 30 30 30 30 31 31 32 34 35 35 37 38 40 43 45 48 51 54 57 60 65 69 75 79 84 88 93 97 100 100 101 102 102 100 97 93 89 82 76 71 64 58 52 46 41 33 29 24 20 18 17 16 5 -1 0 0 0 0 0 0 0',
  '13 15 17 19 21 23 25 27 28 29 29 29 30 30 30 30 31 32 33 34 35 36 38 40 42 44 47 50 52 55 58 61 64 68 73 77 82 87 91 96 99 100 100 101 101 100 98 94 90 83 78 72 66 60 54 48 42 34 30 25 21 19 18 17 6 -1 0 1 0 0 0 0 0',
  '13 15 17 18 20 22 24 25 26 27 28 29 29 29 30 30 31 32 33 34 36 38 39 41 43 46 48 51 53 55 58 61 64 67 72 76 80 85 89 93 97 100 100 100 100 100 98 94 90 84 79 73 67 62 55 49 43 36 31 26 22 20 20 18 6 -2 -1 0 0 0 0 0 0',
  '12 14 16 17 19 21 22 23 25 26 26 27 28 28 29 30 30 32 33 34 36 38 41 42 44 47 49 51 54 56 58 60 63 66 70 74 77 81 86 90 94 97 99 99 100 99 97 94 90 84 79 74 68 63 57 51 45 37 32 28 24 21 21 19 5 -4 -2 0 0 0 0 0 0',
  '12 13 15 16 18 20 21 22 23 24 25 26 27 27 28 29 30 32 33 35 37 39 41 43 45 47 49 52 54 56 58 60 62 65 68 71 74 78 82 87 90 94 96 98 98 98 96 93 90 84 79 74 69 64 58 52 47 39 34 29 26 23 22 20 6 -2 -1 0 0 0 0 0 0',
  '11 13 14 15 16 18 19 20 21 22 23 24 25 26 27 28 29 31 33 34 37 39 42 44 46 48 50 52 54 56 57 59 61 63 66 68 71 75 79 83 87 90 93 95 96 95 94 92 89 83 78 74 69 64 59 54 48 41 36 31 27 24 22 20 12 8 8 3 -2 -2 0 0 0',
  '11 12 13 14 15 17 18 18 19 20 22 23 24 25 26 27 28 30 32 34 37 39 41 44 46 48 50 53 54 56 57 58 60 61 63 65 68 72 75 79 83 86 89 91 92 92 92 90 87 82 77 73 69 64 59 55 50 43 38 33 29 26 23 21 18 18 16 7 -1 -1 0 0 0',
  '10 11 12 13 14 15 16 17 18 19 20 22 23 24 25 26 27 30 32 34 36 38 41 43 46 48 50 52 54 55 56 58 59 60 61 63 66 68 71 75 78 81 85 87 88 89 89 87 84 80 76 72 68 64 60 55 51 44 40 35 30 26 23 21 20 20 19 12 6 5 3 -1 0',
  '10 11 12 13 13 14 15 16 17 18 20 21 22 23 24 25 27 29 31 33 36 38 40 43 45 47 49 52 53 54 56 57 57 58 60 61 63 65 68 71 74 77 81 83 84 85 85 83 81 78 75 71 67 64 60 56 52 46 41 36 31 27 24 22 20 19 18 15 13 12 7 -1 -1',
  '10 11 12 12 13 14 15 16 16 18 19 20 21 23 24 25 26 29 30 32 35 37 40 42 44 46 48 51 52 54 55 56 57 57 59 60 61 63 65 68 70 73 77 79 80 80 81 80 78 76 73 70 67 63 60 57 54 48 44 39 33 29 26 24 22 20 19 17 15 13 9 3 0',
  '9 10 11 12 13 14 14 15 16 17 19 20 21 22 24 25 26 28 30 31 34 36 39 41 43 45 47 49 52 53 54 55 56 57 57 58 60 61 63 65 67 70 73 74 76 76 76 76 75 73 71 69 66 63 60 58 55 50 47 41 36 32 29 27 25 23 21 18 15 12 10 7 2',
  '9 10 11 12 12 13 14 15 16 17 18 19 21 23 24 25 26 28 29 31 33 35 38 40 42 44 46 48 51 52 53 54 56 56 57 58 58 59 61 62 64 66 69 71 72 73 73 73 72 71 70 68 66 64 61 59 56 53 49 44 40 36 33 31 28 25 22 18 15 12 11 9 5',
  '8 9 10 11 12 13 13 14 16 17 18 19 21 23 24 25 26 27 29 30 32 35 37 39 41 43 45 48 50 52 52 54 55 56 57 58 58 58 59 60 62 64 66 68 69 70 70 70 70 69 69 68 66 64 62 60 58 55 51 48 44 41 37 34 30 27 23 19 16 13 11 9 7',
  '8 9 9 10 11 12 13 14 15 17 18 19 22 23 25 26 26 28 29 30 32 34 36 38 40 42 44 47 49 51 52 53 55 56 57 58 58 58 59 60 61 62 64 66 67 68 68 69 69 69 68 67 66 65 63 60 59 56 53 50 47 44 40 37 32 28 24 20 16 13 11 9 8',
  '8 8 9 10 11 12 13 14 15 17 18 20 22 24 25 26 27 28 29 30 32 34 36 37 40 41 44 47 48 50 52 53 55 56 58 58 59 59 59 60 61 62 63 64 65 66 67 68 69 69 68 67 66 65 63 61 59 57 55 52 49 46 42 38 32 28 24 20 16 14 11 9 7',
  '8 9 9 10 11 12 13 14 16 17 19 20 23 24 25 26 27 28 29 30 32 33 35 37 39 41 43 46 48 50 51 53 54 56 58 58 59 60 60 61 61 62 63 64 65 66 67 68 69 69 68 67 66 65 64 62 60 58 56 53 50 46 43 38 33 28 24 20 17 14 12 10 8',
  '9 9 10 10 11 12 13 14 16 18 19 21 23 24 26 26 27 28 29 30 32 33 35 36 39 40 43 46 48 49 51 53 54 56 58 59 60 60 61 61 62 62 63 64 65 66 67 68 69 69 69 68 67 66 64 63 61 58 56 53 50 47 43 38 33 28 24 20 17 15 13 11 9',
  '9 10 10 11 11 12 13 14 16 18 20 22 24 25 26 27 27 28 29 30 31 33 34 36 38 40 42 45 47 49 51 52 54 56 58 59 60 61 61 62 62 63 64 65 65 66 67 68 69 69 69 68 67 66 64 63 62 59 56 53 50 46 42 38 32 28 24 20 18 16 13 12 11',
  '10 10 11 11 12 13 13 15 17 19 20 22 24 25 26 27 27 28 29 30 31 32 34 36 38 40 42 45 47 50 51 52 54 56 58 59 61 61 62 62 63 63 64 65 65 66 67 68 69 69 69 69 68 66 65 63 62 59 57 53 49 46 41 37 31 27 23 21 19 16 14 12 12',
  '10 11 11 12 12 13 14 15 17 19 21 22 24 25 26 26 27 28 29 30 31 32 34 35 37 39 42 45 48 50 51 53 54 56 58 60 61 62 62 63 63 64 65 65 66 66 67 68 69 69 69 69 68 67 65 64 62 59 57 53 49 45 40 36 30 26 23 21 19 18 16 13 9',
  '11 11 12 12 13 13 14 15 17 19 21 22 24 24 25 26 27 28 28 29 30 32 34 35 37 39 42 45 48 50 52 53 55 56 59 61 62 63 63 64 64 64 65 66 66 67 67 68 69 70 70 69 69 67 66 64 62 59 56 53 48 44 39 34 28 25 23 21 19 17 16 12 4',
  '11 12 12 13 13 14 14 15 17 19 21 22 23 24 25 25 26 27 28 29 30 31 33 35 37 39 42 45 48 50 52 54 56 57 60 61 63 64 64 64 65 65 66 66 67 67 68 68 69 70 70 70 69 68 67 65 63 59 56 52 48 43 38 33 27 24 23 22 20 13 10 8 1',
  '12 12 13 13 14 14 14 15 17 18 20 21 23 23 24 25 26 27 27 28 30 31 33 35 37 39 41 45 47 50 52 54 56 57 60 61 63 64 65 65 66 66 67 67 67 68 68 69 70 71 71 71 70 69 68 65 63 59 56 51 46 42 37 32 26 23 22 23 18 7 0 2 0',
  '13 13 14 14 15 14 14 15 16 18 19 20 22 23 23 24 25 26 27 28 30 31 33 35 37 39 41 44 47 49 52 54 56 58 60 61 63 64 65 66 66 67 68 68 68 69 69 70 72 73 73 72 71 70 69 66 63 59 55 50 45 41 36 31 25 23 22 19 12 2 -3 -1 0',
  '13 15 15 15 15 15 14 15 16 17 18 19 21 21 22 23 25 26 27 28 30 31 33 35 37 39 41 44 46 49 51 54 56 58 60 61 62 64 65 66 67 67 68 69 70 70 71 72 73 74 74 73 73 71 70 66 64 59 55 50 44 39 35 30 24 23 22 13 2 -1 -1 0 0',
  '14 15 16 16 15 15 14 14 15 16 17 19 20 21 22 23 24 25 26 28 30 31 33 35 37 39 41 44 46 49 51 54 56 58 60 61 62 64 65 66 67 68 69 70 71 72 73 74 75 76 76 75 74 73 71 67 64 59 55 49 44 38 34 29 23 23 22 8 -4 -2 2 0 0',
  '13 15 16 16 15 15 14 14 14 15 16 18 19 20 21 22 24 25 27 28 30 31 33 34 36 38 41 44 46 48 51 53 55 57 59 60 62 64 65 66 67 68 70 71 72 73 75 76 77 78 77 77 75 74 72 68 65 60 55 49 44 38 33 29 23 22 21 9 -3 -2 1 0 0',
  '12 14 15 15 14 14 14 14 14 14 15 16 18 19 21 22 23 25 27 28 30 31 33 34 36 38 40 43 46 48 50 53 55 57 58 60 62 63 64 66 67 68 70 72 73 74 76 77 79 79 79 78 77 75 72 69 66 60 55 50 44 39 33 29 23 22 21 13 3 -1 -1 -1 0',
  '10 12 13 13 13 13 13 13 13 13 14 15 17 18 20 21 23 25 27 28 30 31 33 34 36 38 40 43 45 48 50 52 54 56 58 59 61 62 64 65 67 68 71 72 74 75 77 78 79 80 80 79 78 75 73 70 66 61 56 50 44 39 34 30 24 22 21 19 12 2 -3 -1 0',
  '9 10 11 11 12 12 13 12 12 13 13 14 16 18 19 21 22 25 27 28 30 31 33 34 36 38 40 43 45 47 49 51 53 55 57 58 60 61 63 65 66 68 71 73 75 76 77 78 79 80 80 79 78 76 74 70 67 61 57 51 45 40 35 30 25 22 21 22 18 7 1 2 0',
  '8 9 10 10 11 11 12 12 12 12 13 14 16 18 19 20 22 24 26 28 30 31 32 34 36 38 40 43 45 47 49 51 52 54 55 57 58 60 62 63 65 68 70 72 74 76 77 78 79 80 80 80 79 77 75 71 68 62 58 52 46 41 36 31 26 23 22 21 19 13 11 8 1',
  '7 8 9 9 10 11 11 11 11 11 12 13 16 17 19 20 21 23 25 27 29 30 31 33 36 38 40 42 44 46 48 50 51 53 54 55 56 58 60 62 64 67 69 71 74 76 77 78 79 80 80 80 79 78 75 72 68 62 58 53 47 42 37 32 27 24 22 20 18 17 16 12 5',
  '7 7 8 9 9 10 10 10 10 11 12 13 15 17 18 19 21 22 24 26 28 29 31 32 35 37 39 41 44 46 48 49 50 52 53 54 55 57 58 60 63 65 68 70 73 75 76 78 79 80 80 80 79 77 75 71 68 62 58 54 48 44 39 34 29 25 23 21 19 17 16 13 10',
  '6 7 8 8 9 9 9 10 10 11 12 13 15 16 18 19 20 22 23 24 26 28 29 31 33 35 37 40 43 45 47 48 49 50 51 52 53 55 57 59 61 63 67 69 72 74 75 77 78 80 80 79 79 77 74 71 67 62 58 54 50 46 41 35 30 26 24 21 19 17 14 13 13',
  '6 6 7 8 8 9 9 9 10 11 12 13 15 16 18 18 19 21 22 23 25 27 28 30 32 34 36 39 41 43 45 46 48 48 50 51 52 54 55 57 60 62 65 68 70 72 74 76 77 79 79 79 78 77 74 70 67 62 59 55 51 48 43 37 32 27 24 21 19 17 15 13 13',
  '5 6 6 7 7 8 8 9 10 11 12 13 15 16 17 18 19 21 22 23 24 26 27 29 30 32 34 37 39 42 43 45 46 46 48 49 50 52 54 56 58 60 63 66 68 70 72 74 76 77 78 78 78 76 73 70 67 62 59 56 53 50 45 39 33 29 25 21 19 17 15 13 12',
  '4 5 6 6 7 7 8 8 9 10 11 13 15 16 16 17 18 20 22 23 24 25 27 28 30 31 33 36 38 40 42 43 43 44 46 47 48 50 52 54 56 58 61 64 66 69 71 73 75 76 76 77 78 76 73 70 66 62 59 57 54 52 47 41 34 30 25 21 18 16 14 13 12',
  '3 5 5 5 6 7 7 8 9 10 11 12 15 16 16 17 18 20 22 23 24 25 26 28 29 31 32 34 36 39 40 41 42 42 44 45 46 48 50 52 54 56 60 62 65 67 69 71 73 74 75 76 77 76 72 69 66 62 60 57 55 53 49 42 35 30 26 21 18 16 14 12 11',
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
    const tone=mix('a19176','827c75',clamp((slope-.18)*1.7));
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

const bedColor='625044';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*14.898,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*3.71;
  y=h<=0?0:Math.max(.36,h+furrows*Math.min(h*.078,2));
  
  return y;
}

export function build(out,d){
  relief(out,d,-3,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-4))/106-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('4f4036','b78e6e',band);
    const cliff=mix('625044','c8ad8e',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('204777','4e9d9d',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    if(y>65)col=mix(col,'dbc7a6',clamp(.47+fine*.41));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

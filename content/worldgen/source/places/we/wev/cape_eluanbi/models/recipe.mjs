// Cape Eluanbi. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "cape_eluanbi",
  "title": "Cape Eluanbi",
  "anchor": [
    120.852778,
    21.902222
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -1379.71,
        -1139.12
      ],
      [
        1379.71,
        -1139.12
      ],
      [
        1379.71,
        1139.12
      ],
      [
        -1379.71,
        1139.12
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -1379.71,
          -1139.12
        ],
        [
          1379.71,
          -1139.12
        ],
        [
          1379.71,
          1139.12
        ],
        [
          -1379.71,
          1139.12
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Cape Eluanbi with a white lighthouse on the raised headland overlooking South Bay.",
  "estimates": [
    "White tower is illustrative in position and height. Shoreline generalized from local terrain."
  ],
  "terrain": "Replace the 2810 × 2320 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/21.902222/120.852778","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Lighthouse Road 35184678288142 and shop point 17605949673354 constrain the estimated beacon vicinity.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/cape-eluanbi/",
      "license": "CC BY-SA 4.0",
      "facts": "Cape Eluanbi location and landscape context. Cape Eluanbi with a white lighthouse on the raised headland overlooking South Bay.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13691/7169.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2810 by 2320 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13692/7169.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2810 by 2320 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13691/7170.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2810 by 2320 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13692/7170.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2810 by 2320 m centred at the model anchor, north up.",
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

const width = 2810, depth = 2320;
const samples = [
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 5 9 11 12 19 29 39 59 73 81 83 85 87 88 88 86 85 83 83 84 84 84 84 84 83 80 75 67 58 46 37 29 21 18 13 4 0 1 0 -1 -1 -1 0 1 1 1 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 5 9 10 12 20 28 36 56 73 83 86 87 90 90 89 89 87 85 84 83 84 84 84 83 82 79 73 66 56 46 38 29 17 14 10 5 0 1 0 -1 -1 -1 0 1 1 1 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 2 3 8 9 11 18 27 35 53 67 79 88 90 91 92 91 90 89 85 83 82 82 83 83 83 82 77 72 63 55 46 38 28 16 12 10 5 0 1 0 -1 -1 -1 0 1 1 1 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 7 8 10 16 24 33 47 59 75 88 91 91 92 93 91 89 85 84 82 81 81 82 83 81 76 72 60 54 44 35 25 16 11 9 4 0 1 0 -1 -1 -1 0 1 1 1 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 4 7 8 10 15 21 29 40 52 69 85 89 91 92 93 92 89 87 86 83 82 80 79 81 80 76 69 58 52 43 33 25 17 11 8 3 1 1 0 -1 -1 -1 0 0 1 1 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 1 2 6 8 8 9 14 21 27 39 51 66 83 88 91 92 93 93 90 88 86 85 82 80 79 80 79 73 64 56 49 42 34 28 18 10 7 3 3 1 0 -1 -1 -1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 1 6 8 9 9 13 19 29 40 49 63 81 88 90 92 92 93 91 88 86 85 84 82 79 80 77 71 63 54 49 42 34 28 17 9 5 3 4 1 0 -1 -1 -1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 3 1 4 7 9 10 11 14 25 39 46 60 75 82 87 91 93 92 92 89 86 84 83 82 79 78 76 70 64 54 48 43 33 25 15 9 3 1 3 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 2 5 8 9 10 10 14 24 39 46 57 73 80 86 92 93 92 91 89 85 83 82 81 77 76 73 69 64 54 47 42 31 23 15 9 3 2 2 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 1 1 3 7 9 10 11 16 27 41 46 55 72 79 85 90 92 91 89 87 85 83 82 80 76 73 70 66 62 53 45 37 28 22 15 8 3 2 1 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 0 -1 1 4 7 10 10 16 27 40 45 52 67 77 82 87 90 90 88 87 85 84 81 80 75 72 68 65 59 52 43 35 27 19 13 7 3 1 2 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 0 0 2 4 7 9 10 13 24 36 42 48 65 75 80 85 89 88 87 86 86 84 82 79 75 71 68 63 57 48 40 33 26 19 12 8 3 1 2 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 0 0 3 5 8 9 9 13 21 30 37 44 59 68 75 82 87 87 84 87 87 84 81 77 74 71 67 60 53 43 37 30 21 18 13 8 3 1 1 0 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 3 8 10 9 9 13 21 27 35 42 50 61 72 76 80 83 83 86 86 83 80 76 74 71 66 57 51 39 33 27 19 17 11 6 1 -1 2 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 3 8 10 9 8 12 20 26 33 40 46 56 69 72 75 79 83 85 84 83 80 77 74 71 66 56 49 39 33 27 19 16 10 4 0 0 1 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 8 10 9 9 11 17 24 29 35 42 50 62 68 73 79 82 83 83 82 81 78 73 70 65 57 49 40 33 26 20 16 11 4 2 2 1 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 6 9 9 10 10 15 23 27 31 38 46 58 65 72 78 81 83 82 82 81 77 73 70 65 59 50 43 35 28 23 17 13 7 4 3 2 0 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 6 9 9 9 10 15 21 26 30 35 43 54 62 70 75 79 83 81 81 79 76 73 70 65 59 51 43 36 29 23 18 14 9 5 3 1 1 0 -1 -1 -1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 6 9 11 11 11 14 18 22 27 34 39 48 55 63 72 76 78 80 80 78 74 71 68 64 60 53 43 37 31 24 21 15 12 8 4 -1 2 0 0 -1 -1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 2 6 10 11 11 12 13 15 19 23 31 36 41 48 57 68 73 76 77 77 75 73 71 68 64 60 54 46 39 33 26 22 18 14 9 5 0 1 1 0 0 -1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 1 3 5 10 9 10 12 13 14 17 18 23 28 34 42 49 59 67 72 72 72 72 72 70 66 63 60 55 48 43 36 28 25 21 15 11 8 3 0 2 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 5 8 9 10 12 13 15 17 17 19 21 26 36 42 49 57 66 69 70 70 70 69 65 63 61 57 52 46 42 36 29 22 17 12 9 4 0 3 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 3 7 10 12 12 13 15 17 17 18 20 23 31 37 43 50 59 66 69 70 69 67 65 62 60 57 53 50 49 45 35 23 18 14 9 5 0 1 2 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 -2026 1 2 6 10 12 13 13 15 16 16 19 21 23 26 33 39 45 53 61 65 66 65 63 61 61 59 57 53 52 51 49 42 29 22 18 12 7 2 2 2 1 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 5 8 11 13 13 15 16 17 19 22 22 24 28 36 40 48 56 60 62 62 60 59 58 58 57 52 49 49 48 45 38 29 25 19 12 5 1 3 2 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 4 7 10 12 13 16 16 18 20 22 23 24 27 33 37 45 52 56 60 61 60 60 58 57 54 51 48 47 47 47 43 34 30 23 16 9 2 4 2 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 3 6 9 11 14 15 16 18 19 21 22 24 26 29 34 42 48 53 57 58 57 57 56 54 51 48 47 46 47 47 45 39 34 27 21 11 4 1 3 2 1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 5 8 12 14 15 16 17 18 20 21 23 25 28 33 40 46 52 55 55 54 54 53 51 50 47 47 46 46 46 44 40 36 30 23 12 6 3 3 3 1 1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 0 1 1 3 6 8 13 15 15 15 16 18 20 20 23 27 31 35 39 43 49 52 51 50 50 50 49 48 46 45 44 43 44 42 39 38 31 26 15 10 6 2 2 2 1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 0 2 1 3 6 9 12 15 17 16 16 17 20 22 26 29 34 36 38 43 49 50 48 48 48 48 47 47 46 45 43 41 42 40 41 39 35 29 17 11 6 3 1 6 2 1 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 0 2 1 3 6 9 12 15 17 16 16 18 21 25 27 31 36 39 40 46 50 48 47 46 46 46 45 45 45 45 43 41 40 39 40 40 38 32 21 12 7 4 3 5 2 1 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 0 2 1 2 6 10 12 13 16 17 17 19 22 28 30 33 39 42 43 48 50 48 46 45 45 45 42 42 43 42 42 40 39 38 38 39 38 33 25 17 9 6 4 3 3 2 1 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 1 2 1 2 5 10 14 14 16 18 18 19 22 30 34 36 41 43 45 48 48 46 44 43 43 43 40 39 39 40 40 39 38 37 37 36 36 34 28 23 13 7 5 3 5 3 2 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 1 3 2 3 6 11 14 16 18 20 18 21 23 32 36 40 43 44 46 48 48 45 43 42 42 41 39 38 38 39 39 38 37 36 36 35 35 33 30 26 18 7 5 3 3 1 2 1 1 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 1 3 3 3 8 14 16 18 23 23 22 25 29 33 37 42 46 46 46 46 45 44 44 42 41 39 36 36 37 37 37 36 35 33 33 33 33 32 31 28 22 12 8 6 5 3 3 2 1 1 1 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 1 3 2 3 9 16 19 22 26 28 27 30 31 34 38 43 45 46 45 44 44 43 42 41 39 37 36 35 36 37 35 35 34 32 31 31 31 30 30 28 24 20 16 13 10 5 3 6 2 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 1 4 8 14 21 25 28 30 31 31 32 34 39 42 44 45 42 42 42 41 41 40 38 36 36 35 36 36 35 35 34 31 30 28 28 28 28 26 24 21 21 18 14 8 8 11 5 1 2 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 5 7 12 20 25 31 34 32 32 32 33 37 38 40 40 40 40 40 40 39 39 36 35 35 35 36 36 35 35 33 31 29 28 27 26 24 23 21 19 19 18 18 14 13 14 9 3 3 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 1 4 6 11 18 24 31 33 33 31 31 32 34 36 38 38 38 39 39 38 38 38 35 34 33 34 35 35 35 34 32 30 29 28 27 25 23 21 20 18 17 17 18 16 14 15 10 7 5 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 4 4 9 17 22 28 30 30 30 30 30 32 35 36 36 37 38 37 35 35 36 33 32 31 32 34 34 35 34 32 31 30 28 25 23 22 20 19 18 16 16 17 15 13 14 13 10 6 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 3 1 5 14 21 25 25 26 26 27 28 30 33 37 37 37 37 34 32 32 34 32 30 30 31 32 33 33 34 33 31 30 28 25 22 21 20 19 18 17 16 15 13 12 12 12 10 6 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 1 3 10 17 22 22 22 22 24 26 27 31 37 39 38 36 33 31 31 32 31 30 29 29 31 31 31 32 33 31 29 27 25 22 20 19 19 18 17 16 14 11 10 9 9 8 5 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 1 1 7 11 16 18 18 19 21 22 23 27 34 35 35 34 33 33 33 31 30 30 29 29 28 29 28 29 29 29 27 25 24 22 20 19 19 18 17 15 13 11 9 7 5 5 3 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 2 4 8 13 16 17 18 18 19 21 22 25 28 29 29 32 32 32 30 29 29 27 25 26 26 26 26 26 26 24 23 21 20 20 19 19 18 17 15 13 9 8 6 4 3 3 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 3 4 6 11 14 16 17 18 18 20 21 21 23 25 27 28 30 30 28 28 28 26 24 24 24 25 25 24 24 23 22 20 20 19 18 18 17 16 14 11 9 8 6 4 2 3 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 4 7 10 13 16 17 18 20 20 20 22 22 22 23 25 27 26 25 24 24 23 23 23 23 23 21 21 21 20 18 18 17 17 16 14 13 12 12 9 7 5 3 2 2 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 3 3 6 8 14 16 17 18 19 19 19 20 21 20 21 23 25 23 20 20 21 22 21 21 22 20 20 18 19 17 16 16 15 15 13 11 10 8 7 5 4 4 4 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 4 6 10 13 15 16 16 17 17 19 19 19 20 21 22 20 17 17 19 20 20 19 20 19 19 18 18 16 16 14 13 13 12 10 8 6 4 3 4 4 1 1 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 3 6 8 11 13 13 16 16 17 17 18 17 17 17 15 14 14 16 19 19 18 18 17 17 16 16 14 14 12 11 10 9 8 6 4 2 1 2 1 1 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 3 5 5 8 11 12 15 16 16 17 16 15 15 15 13 12 13 15 18 18 18 17 16 16 14 14 13 13 12 10 9 6 6 5 3 1 2 1 1 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 0 0 1 3 4 3 5 8 8 10 12 13 14 13 12 13 13 12 10 10 12 14 15 16 15 14 14 12 12 11 11 9 8 7 4 3 3 2 2 1 1 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 1 2 2 3 6 5 5 7 9 10 8 9 9 9 8 8 9 9 10 11 12 12 9 10 12 10 9 9 7 6 4 3 2 1 2 1 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 1 1 1 3 4 3 4 5 6 7 5 6 6 5 5 6 7 8 7 8 9 8 6 8 9 8 6 6 5 4 3 2 1 2 1 1 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 0 0 0 1 2 4 4 2 3 4 4 4 4 3 2 3 3 4 4 4 5 5 5 4 4 5 3 4 3 3 2 3 3 2 1 1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 2 3 3 2 3 3 2 2 3 4 4 3 3 3 3 3 2 3 2 1 2 2 2 2 2 1 1 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 2 2 2 1 2 2 2 2 4 4 4 3 2 2 2 2 1 2 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 1 1 1 1 1 1 2 2 2 2 2 2 1 2 2 2 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 0 0 0 0 0 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='dggg.ddggggggggggggggggggggg...............ggggggggggg.gggggggggggggggg...............ggdggggggggggdggggggsggggggg...............ggggggggggggggggggg.gggggggg................gggggggggggggggggggggggggg...................d...g.gggggggggggggggg.........................gssggdggggggggggg..........................gsg.g.dgggggggggg..........................sggdgddggdgggggg...........................gg.d.....ggggg............................gddd....dggggg...........................ggd..g.d.dggggg...........................gggggggd.dggggg...........................gggdgggddgggggg..........................dgggggggdggggggg..........................gggg.gggggdggggg...........................gggd.dgggggggggg..........................gggg..ggggggggggg..........................ggg.s.gggggggggg..........................gggg.gggggggggggg.........................ggggggggggggggggg.........................gggg..gggg.ggddgggdd......................gggggggggg..dd.ggg.........................gggggggg......dgg..........................gggggggggdd.gggg...........................gggggggggdgggg.............................dggggggggggg...................................dd.gg........................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/3822)*size-.5,v=clamp(.5+z/3822)*size-.5;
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
    const tone=mix('36542e','90886c',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[141,536,2241,10179][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  
  // Foundation breaks for eluanbi-lighthouse.
  // Estimated benches from placed footprints and Qualla terrain. Each level shares
  // perimeter samples with the parent grid. Pairs index that grid, triples are local
  // metre controls. Only the enclosed cells are retriangulated around these controls.
  const [border, benches] = [[[],[[[6,6,8,8],[[6,6],[7,6],[8,6],[6,7],[8,7],[6,8],[7,8],[8,8],[-35.3938,40.225,0.9533],[-11.2497,40.225,-11.1188],[-28.2027,40.225,15.3357],[-4.0585,40.225,3.2636]],[11,9,8,8,10,11,10,6,11,5,6,10,4,1,9,9,1,8,4,9,11,0,3,8,8,3,10,6,4,11,3,5,10,1,0,8,6,7,4,4,2,1]]]],[[],[[[16,16,18,18],[[16,16],[17,16],[18,16],[16,17],[18,17],[16,18],[17,18],[18,18],[-35.3938,40.225,0.9533],[-23.3218,40.225,-5.0828],[-11.2497,40.225,-11.1188],[-31.7983,40.225,8.1445],[-19.7262,40.225,2.1084],[-7.6541,40.225,-3.9276],[-28.2027,40.225,15.3357],[-16.1306,40.225,9.2996],[-4.0585,40.225,3.2636]],[16,13,15,13,12,15,13,10,12,10,9,12,11,14,15,11,15,12,15,6,16,8,11,12,9,8,12,14,6,15,0,8,9,0,3,8,8,3,11,11,3,14,14,5,6,13,1,10,10,1,9,4,1,13,4,13,16,6,4,16,3,5,14,1,0,9,6,7,4,4,2,1]]]],[[],[[[34,35,37,37],[[34,35],[35,35],[36,35],[37,35],[34,36],[37,36],[34,37],[35,37],[36,37],[37,37],[-35.3938,40.225,0.9533],[-23.3218,40.225,-5.0828],[-11.2497,40.225,-11.1188],[-31.7983,40.225,8.1445],[-19.7262,40.225,2.1084],[-7.6541,40.225,-3.9276],[-28.2027,40.225,15.3357],[-16.1306,40.225,9.2996],[-4.0585,40.225,3.2636]],[14,17,15,17,18,15,15,12,14,12,11,14,14,13,17,10,13,14,13,16,17,17,8,18,11,10,14,16,8,17,15,2,12,12,1,11,11,1,10,5,2,15,5,15,18,13,7,16,16,7,8,10,7,13,2,1,12,10,4,7,8,5,18,8,9,5,5,3,2,1,4,10,4,6,7,1,0,4]]]],[[],[[[69,70,73,74],[[69,70],[70,70],[71,70],[72,70],[73,70],[69,71],[70,71],[71,71],[72,71],[73,71],[69,72],[73,72],[69,73],[70,73],[72,73],[73,73],[69,74],[70,74],[71,74],[72,74],[73,74],[-35.3938,40.225,0.9533],[-23.3218,40.225,-5.0828],[-11.2497,40.225,-11.1188],[-31.7983,40.225,8.1445],[-19.7262,40.225,2.1084],[-7.6541,40.225,-3.9276],[-28.2027,40.225,15.3357],[-16.1306,40.225,9.2996],[-4.0585,40.225,3.2636]],[25,28,26,28,29,26,26,23,25,23,22,25,25,24,28,28,14,29,23,7,22,21,24,25,28,18,14,21,25,22,24,27,28,29,8,26,26,8,23,23,8,7,11,8,29,6,21,22,21,13,24,24,13,27,27,18,28,17,18,27,14,11,29,18,19,14,14,15,11,7,6,22,21,10,13,19,15,14,8,2,7,7,2,6,11,9,8,8,3,2,9,3,8,13,17,27,19,20,15,2,1,6,5,10,6,6,10,21,13,12,17,9,4,3,10,12,13,1,5,6,12,16,17,1,0,5]]]]][d];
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

const bedColor='574948';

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
  const furrows=cover(x+width*5.213,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*9.84;
  y=h<=1?0:Math.max(.36,h+furrows*Math.min(h*.078,6));
  
  return y;
}

export function build(out,d){
  relief(out,d,-6,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-2026))/2119-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('153f29','64913f',band);
    const cliff=mix('574948','b79f8a',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('114858','459896',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    
    return ['rock',col];
  });
  const x=6,z=37,h=ground(x,z,height(x,z))-site.elevation,H=22;
  const n=[6,8,12,20][d];
  pillar(out,'beacon',x,z,n,[[h-H*.83,H*.23],[h+.22*H,H*.22],[h+.39*H,H*.2],[h+.59*H,H*.17],[h+.72*H,H*.16],[h+.77*H,H*.24],[h+.81*H,H*.24],[h+.82*H,H*.14],[h+.93*H,H*.14],[h+H,.3]],(_i,j)=>rgb(j===7?'35535a':j===8||j===5?'a2301f':'eae6db'));
  block(out,'beacon',x-9,z-6,.37,[[h-11,7,5],[h+5,7,5]],'e8dfce');
  block(out,'beacon',x-9,z-6,.37,[[h+4.9,7.5,5.5],[h+7,5,.1]],'8a3b2a');
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

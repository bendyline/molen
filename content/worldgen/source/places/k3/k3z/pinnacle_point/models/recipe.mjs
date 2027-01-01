// Pinnacle Point. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.49,0.38],
  "id": "pinnacle_point",
  "title": "Pinnacle Point",
  "anchor": [
    22.089515,
    -34.207863
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -697.22,
        -643.21
      ],
      [
        697.22,
        -643.21
      ],
      [
        697.22,
        643.21
      ],
      [
        -697.22,
        643.21
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -697.22,
          -643.21
        ],
        [
          697.22,
          -643.21
        ],
        [
          697.22,
          643.21
        ],
        [
          -697.22,
          643.21
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Rocky cape near Mossel Bay with steep pale ledges, dark cliff recesses and the Indian Ocean.",
  "estimates": [
    "Recesses are shade cues at the foot of the cliff. The openings are not surveyed cave geometry. Tidal edge estimated between elevation controls."
  ],
  "terrain": "Replace the 1420 × 1310 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/-34.207863/22.089515","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Coastline polygons with element revisions unavailable.","facts":"Earth polygon 1 defines the shore on either side of Pinnacle Point cave marker 17595843303768. Coast smoothed between tile vertices to suppress offshore DEM artifacts.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/pinnacle-point/",
      "license": "CC BY-SA 4.0",
      "facts": "Pinnacle Point location and landscape context. Rocky cape near Mossel Bay with steep pale ledges, dark cliff recesses and the Indian Ocean.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/9196/9850.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1420 by 1310 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/9197/9850.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1420 by 1310 m centred at the model anchor, north up.",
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

const width = 1420, depth = 1310;
const samples = [
  '94 91 88 86 86 90 93 99 102 105 107 110 111 112 112 112 112 114 114 112 111 111 110 110 110 109 108 107 107 107 107 106 105 105 105 104 105 105 105 105 103 101 99 97 94 92 86 82 79 79 81 82 82 80 76 69 59 54 49 44 36 32 25 22 19 17 15 13 13 14 19 22 28',
  '92 89 87 85 85 89 93 98 101 104 106 108 109 110 110 111 111 113 112 110 109 109 109 108 108 107 105 104 105 105 105 104 103 103 103 102 103 103 103 102 101 100 98 95 93 90 85 81 77 77 77 77 76 75 70 64 55 50 43 39 30 26 20 18 15 13 12 11 10 10 14 18 23',
  '90 86 85 83 84 87 91 97 100 103 104 105 106 107 108 110 110 111 110 109 108 107 106 105 105 104 103 101 102 102 102 101 101 101 100 100 100 100 100 99 98 97 96 94 91 89 85 81 75 73 70 68 66 65 59 56 49 44 36 31 24 19 13 12 9 8 8 7 6 7 10 13 17',
  '87 84 83 82 83 86 89 96 99 102 103 104 105 106 107 109 109 109 109 108 107 106 105 105 104 103 102 101 100 100 100 100 99 99 99 98 98 98 98 97 95 94 93 92 89 87 84 81 74 70 66 63 59 56 51 50 44 39 32 27 20 15 10 9 7 6 5 5 5 5 7 9 14',
  '84 82 81 81 82 85 88 94 97 101 102 104 104 106 106 108 108 108 108 106 106 106 106 105 104 102 101 99 99 99 99 98 98 97 97 96 96 96 96 94 92 91 90 88 86 84 82 79 71 66 60 57 52 49 45 43 37 32 26 22 17 12 7 6 5 4 4 4 4 4 4 5 10',
  '79 79 80 80 82 85 88 93 96 100 101 103 104 106 105 105 105 105 105 105 105 106 105 104 102 101 100 98 98 97 97 96 95 94 94 93 93 93 91 90 88 86 85 84 81 80 78 74 64 57 49 46 42 39 36 33 27 22 17 15 11 8 4 3 2 3 4 4 3 2 2 2 6',
  '77 78 78 80 83 86 89 94 96 99 101 102 103 104 104 103 103 103 103 103 104 104 104 102 101 100 99 97 97 96 95 94 93 92 92 90 90 89 89 87 85 83 82 82 79 78 75 70 58 50 42 39 36 34 30 26 20 17 12 11 8 6 2 1 0 2 4 3 2 2 1 2 6',
  '75 76 78 81 84 88 90 94 96 99 100 101 101 102 102 102 102 102 102 102 102 102 102 101 101 100 99 96 95 95 94 92 91 91 90 88 87 86 86 85 82 81 80 80 78 76 71 65 52 43 35 32 29 28 24 20 15 12 9 7 5 4 2 0 1 2 3 3 2 1 1 3 5',
  '74 76 78 81 85 91 93 95 96 98 98 99 99 100 100 100 100 100 100 99 98 99 99 99 99 98 97 95 94 93 92 91 90 89 88 86 85 83 82 82 81 79 78 76 74 70 62 56 44 36 28 25 22 20 16 13 10 8 6 5 3 3 1 1 1 1 2 2 1 1 2 2 2',
  '75 78 80 84 87 92 94 95 96 96 96 98 98 99 99 99 99 99 98 97 96 96 97 97 97 97 95 94 93 92 91 90 89 88 87 86 84 82 81 80 79 76 74 72 69 64 54 49 40 33 26 23 19 16 12 9 7 6 4 3 2 2 1 1 0 -1 -1 -1 0 1 1 1 1',
  '77 81 84 87 89 93 94 95 95 95 95 96 97 98 98 97 98 97 97 96 94 94 95 95 95 94 94 92 92 92 91 89 88 87 86 85 83 82 79 78 76 73 69 67 62 57 48 43 36 31 24 21 16 13 8 7 5 5 2 2 2 2 1 1 -2 -2 -2 -2 -1 0 1 1 1',
  '81 85 86 88 90 93 94 94 95 94 94 95 95 96 96 96 96 96 95 94 93 92 92 93 93 92 91 91 92 91 89 87 87 86 85 84 83 81 78 77 73 70 65 61 55 50 43 38 33 28 22 18 13 10 6 5 4 3 2 2 2 1 1 -2 -3 -3 -3 -3 -2 -2 0 1 3',
  '85 87 88 89 91 92 93 94 94 93 93 94 94 93 93 94 94 94 94 91 90 90 90 89 89 90 90 90 90 88 87 86 85 84 83 82 82 80 77 74 68 64 59 54 48 42 35 31 27 23 16 13 9 6 4 4 3 2 2 2 1 -2203 -2 -3 -4 -4 -4 -4 -3 -3 -2 -1 1',
  '86 88 89 90 92 92 92 93 93 92 92 93 92 92 92 93 93 93 92 90 89 89 89 88 88 89 89 88 87 87 86 84 83 82 82 81 81 80 76 73 67 62 56 52 44 39 30 27 22 19 14 11 7 6 4 3 3 2 1 1 1 -2 -3 -3 -4 -4 -4 -4 -4 -3 -2 -1 0',
  '86 88 89 91 92 92 92 92 92 92 92 92 92 91 91 92 91 91 91 88 88 87 87 88 88 88 88 86 84 85 85 83 82 81 80 80 80 79 76 72 66 61 55 51 43 36 27 23 19 16 12 9 6 5 4 3 3 2 0 1 1 -2 -3 -4 -4 -4 -4 -4 -4 -3 -2 -2 0',
  '87 89 90 91 91 91 91 91 92 91 91 91 90 90 90 90 89 88 88 86 86 85 85 86 86 86 85 83 82 82 82 81 80 78 78 78 77 76 74 71 66 62 56 52 43 35 26 21 17 14 10 7 5 4 3 3 3 2 1 1 1 -2 -3 -3 -4 -4 -4 -4 -4 -3 -3 -2 -1',
  '88 90 90 90 91 90 90 91 91 91 90 90 89 89 88 88 88 87 86 85 84 84 84 84 84 84 83 81 80 80 80 79 78 77 77 76 75 74 72 70 65 61 57 52 43 36 26 21 15 12 8 6 3 3 2 2 2 2 1 1 -2 -2 -3 -3 -3 -4 -4 -3 -3 -3 -2 -2 -1',
  '88 90 90 90 90 90 90 91 91 90 89 89 88 87 87 87 87 86 85 83 83 83 83 82 82 82 81 80 79 79 79 78 76 76 75 74 73 73 71 68 64 61 57 52 44 38 27 21 14 10 7 5 3 2 2 2 2 2 1 1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -2 -2 -1 -1',
  '87 88 88 88 88 88 89 89 89 88 88 86 86 85 84 84 84 84 83 82 82 82 81 80 79 78 78 78 78 78 77 75 74 74 73 72 71 70 69 67 63 60 56 52 45 38 27 21 13 9 5 3 2 1 1 1 1 1 1 1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 0',
  '85 86 86 86 86 87 87 88 87 86 86 85 84 84 83 82 82 82 82 81 81 80 80 78 77 77 76 76 77 76 76 74 73 72 71 71 71 70 68 66 63 60 55 51 44 37 26 20 13 9 4 2 1 1 1 1 1 1 1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0',
  '83 83 83 85 85 85 86 86 85 85 85 84 83 82 81 80 80 81 81 80 79 79 78 76 76 75 75 75 75 75 75 73 72 70 70 70 70 69 67 66 63 60 54 49 41 34 23 18 12 8 4 1 1 1 1 0 0 1 1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '81 81 81 83 84 84 84 85 85 84 84 83 82 80 79 79 79 80 80 79 78 77 76 75 75 75 75 75 74 74 73 72 71 69 68 69 70 69 67 66 64 61 52 47 38 31 21 16 11 8 3 1 1 1 0 0 1 -2157 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1',
  '77 78 79 81 82 81 82 82 82 82 81 80 78 77 76 76 77 77 77 76 76 75 74 74 74 74 74 73 73 73 73 72 70 68 68 69 69 68 66 65 63 60 51 44 34 27 18 13 8 6 3 1 1 1 0 1 1 -1 -1 -1 0 0 1 1 1 1 1 1 1 1 1 1 1',
  '76 77 78 80 80 80 80 80 80 79 79 77 76 75 75 75 76 75 75 74 74 74 74 73 72 73 73 72 72 72 73 71 70 68 69 69 69 67 65 63 59 57 50 43 32 25 15 10 6 4 3 2 1 1 1 1 -2 -1 -1 -1 0 0 1 1 1 2 2 2 2 2 1 1 1',
  '74 76 78 78 78 78 78 77 77 77 76 75 75 74 74 75 75 74 73 74 74 74 73 72 72 71 71 70 71 72 72 71 69 68 69 69 68 66 63 60 56 54 48 41 30 22 13 8 4 3 3 2 1 1 1 1 -2 -1 -1 -1 0 0 1 1 2 2 2 2 2 2 1 1 1',
  '72 73 74 74 74 74 73 73 73 72 73 73 72 73 73 73 73 72 72 72 72 72 72 70 69 68 68 67 68 69 69 68 67 67 67 67 66 64 58 55 51 48 40 34 23 15 8 5 3 2 2 1 1 1 1 -2 -2 -1 -1 -1 0 0 1 1 2 2 2 2 2 1 1 1 1',
  '69 70 71 72 72 72 71 70 70 70 71 71 71 71 71 72 72 71 70 70 70 70 69 68 67 65 65 65 65 66 66 65 65 65 65 64 64 61 56 52 46 42 34 28 19 12 6 4 2 2 2 1 1 -2149 -2 -2 -2 -1 -1 -1 0 0 1 1 2 2 2 2 1 1 1 1 0',
  '65 67 68 69 69 69 68 67 66 66 67 68 69 69 69 70 70 70 68 67 67 67 65 64 63 62 62 62 61 63 63 63 63 63 63 62 60 57 52 48 41 36 29 23 15 10 5 3 1 1 2 1 1 -2 -2 -2 -2 -2 -1 -1 0 0 1 1 1 1 1 1 1 1 1 0 0',
  '61 63 64 66 65 64 63 60 59 56 57 62 63 65 66 67 67 67 66 64 61 59 57 55 55 56 56 55 55 57 58 60 61 61 60 57 55 52 45 41 33 27 21 18 12 8 4 2 1 1 1 1 -1 -2 -2 -2 -2 -1 -1 -1 0 0 1 1 1 1 1 1 1 1 0 0 0',
  '59 61 62 62 62 60 59 55 53 50 52 57 59 61 62 64 65 64 62 60 57 53 51 48 48 50 51 51 51 53 55 58 59 59 58 55 51 47 40 35 26 21 16 14 10 7 3 1 1 1 1 1 -1 -2 -2 -2 -2 -1 -1 -1 0 0 1 1 1 1 1 1 1 0 0 0 0',
  '55 57 57 57 57 56 54 49 47 46 48 51 54 56 57 59 60 58 56 54 51 47 45 41 40 43 45 46 46 49 53 57 58 58 56 52 47 41 33 27 18 13 11 9 7 5 2 1 1 1 1 -1 -1 -2 -2 -2 -1 -1 -1 -1 0 0 0 1 1 1 1 1 0 0 0 0 0',
  '51 52 52 53 52 51 49 45 43 43 44 46 49 51 53 55 54 51 49 47 46 42 39 34 33 35 38 41 43 46 50 55 57 56 54 49 43 36 26 19 11 8 6 6 4 3 1 0 0 1 1 -1 -1 -1 -2 -2 -1 -1 -1 0 0 0 0 0 1 1 1 0 0 0 0 0 0',
  '42 42 43 43 41 38 37 35 35 34 35 37 39 43 46 46 42 38 36 37 36 33 29 24 23 24 26 31 37 44 48 52 54 55 52 44 38 30 17 10 4 4 3 3 1 0 0 -1 0 1 1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '36 36 35 35 33 30 30 30 29 27 27 29 32 39 41 39 35 31 29 29 29 26 23 18 17 18 20 27 33 44 48 52 53 54 51 43 36 28 14 7 3 3 3 2 -1 -2 -2 -1 0 -2116 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '29 29 28 26 25 23 23 23 23 20 19 22 26 33 34 31 28 24 23 21 21 18 16 12 11 13 15 22 30 42 48 51 52 52 50 43 34 25 12 6 3 2 2 1 -2 -3 -3 0 1 0 0 0 0 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '19 18 18 16 15 14 14 13 13 12 13 18 21 24 23 21 18 16 15 12 10 8 6 4 5 7 11 17 23 35 43 48 50 49 47 39 31 23 9 4 3 1 0 -1 -3 -4 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '13 12 12 12 11 10 9 8 7 9 11 15 17 18 17 15 13 11 10 7 5 3 2 2 3 6 8 13 19 29 36 43 45 45 43 35 28 19 8 4 2 1 -1 -2 -3 -3 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '8 9 9 9 8 7 6 4 4 6 8 12 13 13 12 9 9 7 6 2 1 1 1 1 2 4 6 11 15 23 29 37 39 39 36 30 22 14 6 4 2 1 0 -1 -1 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '5 5 5 4 3 3 3 2 2 2 4 6 6 6 6 5 4 3 1 0 -1 -1 0 1 1 3 4 8 11 16 20 26 28 28 27 20 14 8 5 3 1 0 -1 0 3 -2099 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '3 3 3 2 1 2 2 0 0 0 1 2 2 3 4 3 2 1 0 0 0 0 1 1 1 2 4 6 9 13 15 19 21 22 21 14 9 6 4 3 1 -1 -1 2 6 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 0 1 1 -1 -2 -2 -2 0 0 2 3 3 2 1 1 2 2 2 2 2 1 2 3 6 7 10 12 14 15 16 15 10 7 4 3 2 0 -1 0 3 8 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 1 1 -1 -1 -2 -2 -1 0 1 2 1 2 1 1 2 3 2 2 1 1 2 3 5 5 6 8 8 8 8 7 6 4 3 1 0 -1 -1 2 6 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 0 0 0 1 1 1 1 1 1 1 1 2 2 1 0 0 1 1 2 3 4 4 5 5 5 4 4 4 3 2 1 0 0 0 2 7 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 4 4 4 4 4 4 4 4 4 4 4 4 4 3 3 1 1 1 1 1 1 0 0 1 1 1 1 2 3 4 3 2 2 2 3 3 2 1 1 1 1 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 3 3 3 2 2 2 3 3 2 2 2 2 3 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 3 3 1 3 4 4 3 3 2 2 2 2 2 3 4 5 5 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 2 2 2 2 2 4 4 3 3 2 2 2 2 3 4 5 -2053 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 5 4 3 2 1 1 2 3 4 5 6 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 3 5 7 8 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 1 2 6 9 9 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 0 0 0 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -2 -2 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 0 0 0 0 0 0 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
  const coverMap='ddgggdddggddddddggdddddddddggds.ggggggggggddgggdddgddddddddgdgdd.d.ggggdd.dgggdgggggdggggdddgddgggdddgggggdddggggdgddgggd.dgggdggggddggddggddddgggggddggggggg.gggggd.dd.gdgggggggddgg.....dd.ddggggggdddggggggs.s.dgggggggdddggddddddd..gggggg.ddgggddgg.sdgdgggggggdddggddddddd.dgddggg.dggggggggggdddddggggggddggdd.ddd..gggdddgddgg.sssdggdsdg.dggdggdddggd.....dgggdggdgggg.sssssddd.dggdgggggdgddgggggdddggggggggggdsgggg.dddgdgdggggddggg.dggggg.dgggggggggs.ggggggg.dd.ggdgggd.ggggggggggg.ggggggggs.gggggggg....gdddggggggggggggggggggggggg.s.ggggggggggggddgggggggggggggggggggggggddss...gddggggdggddggggg..gggggggggggdggg..ss.ggg..dg.d....ddgggggd.ggggggggggd.s...ssg.ggd..........ddddggggggggggggggd.d..g.ssg.....dd.......dggggg.gddgggggggggd.gdd.sg...............dggggggdd.dggggdggg.s.s..ggg..............dd.ddddd..dggd..dggd.ssg.g..................ss.s..s..d..sssddd.s.......................s.sss.gs...ggs....s.d........................g.gg.g...g.ssss...............................gd.....ggs.g...........................................d............................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/1931)*size-.5,v=clamp(.5+z/1931)*size-.5;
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
    const tone=mix('635539','9a7658',clamp((slope-.18)*1.7));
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

const bedColor='534637';

const coast=[[-742,84],[-660,79],[-628,98],[-586,78],[-533,70],[-498,85],[-452,99],[-400,79],[-357,100],[-304,70],[-270,75],[-198,61],[-180,100],[-145,89],[-109,129],[-46,164],[-12,158],[53,130],[64,88],[94,51],[134,18],[147,-10],[167,-58],[219,-90],[251,-99],[270,-142],[288,-193],[312,-220],[329,-264],[355,-302],[402,-334],[420,-410],[469,-464],[512,-475],[554,-501],[602,-523],[641,-559],[683,-541],[730,-518]];
function shore(x){
  for(let j=1;j<coast.length;j++){
    const [u,v]=coast[j-1],[a,b]=coast[j];
    if(x>=u&&x<=a)return v+(b-v)*(x-u)/(a-u);
  }
  return 0;
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*9.763,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*4.97;
  y=h<=1?0:Math.max(.36,h+furrows*Math.min(h*.078,3));
  const inland=shore(x)-z;
  if(inland<0)return 0;
  const low=Math.max(0,9+4*furrows+inland*.17);
  y=Math.max(y,Math.min(27,low)*clamp((184-inland)/96));
  if(y>0&&h<40)y+=f*4*clamp((40-h)/10);
  return y;
}

export function build(out,d){
  relief(out,d,-3,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-2203))/2317-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('40542f','b5aa62',band);
    const cliff=mix('534637','9b8f7f',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('193e57','379290',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    if(slope>.45&&y>5&&y<22&&z>-65&&fine>.16)col=mix('241e20','554139',band);
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

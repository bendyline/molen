// Lotus Hill. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [1.44,0.45],
  "id": "lotus_hill",
  "title": "Lotus Hill",
  "anchor": [
    113.5005,
    22.9913
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -765.96,
        -731.59
      ],
      [
        765.96,
        -731.59
      ],
      [
        765.96,
        731.59
      ],
      [
        -765.96,
        731.59
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -765.96,
          -731.59
        ],
        [
          765.96,
          -731.59
        ],
        [
          765.96,
          731.59
        ],
        [
          -765.96,
          731.59
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Panyu ridge with a gilded standing Guanyin above red sandstone quarry scars and a low estuary bank.",
  "estimates": [
    "The mapped artwork corrects the story location near the ferry pier. Stance and finish use the more specific sculpture article. Face, drapery, plinth and quarry cuts are stylised."
  ],
  "terrain": "Replace the 1560 × 1490 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/22.9913/113.5005","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Wanghai Guanyin artwork 17596645902506, locating the standing statue and the hill northwest of the story pin.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/lotus-hill/",
      "license": "CC BY-SA 4.0",
      "facts": "Lotus Hill location and landscape context. Panyu ridge with a gilded standing Guanyin above red sandstone quarry scars and a low estuary bank.",
      "date": "2026-12-27"
    },
    {
      "url": "https://zh.wikipedia.org/wiki/%E6%9C%9B%E6%B5%B7%E8%A7%82%E9%9F%B3",
      "license": "CC BY-SA 4.0",
      "facts": "Gilded bronze standing statue, 40.88 m overall height.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13357/7116.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1560 by 1490 m centred at the model anchor, north up.",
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

const width = 1560, depth = 1490;
const samples = [
  '1 1 -2 -1 2 4 3 2 1 1 3 9 14 15 12 12 13 11 7 5 5 7 11 13 16 18 20 23 28 38 43 45 43 41 34 16 8 0 -1 -1 -3 -5 -9 -9 -8 -7 -3 -1 -2 -4 -5 -5 -4 -4 -3 -3 -3 -4 -5 -5 -4 -5 -6 -6 -5 -4 -3 -3 -4 -3 -2 -2 -2',
  '-3 -3 -2 2 4 6 6 3 1 1 0 1 4 6 7 10 14 13 7 5 5 5 8 10 16 20 24 28 33 42 46 44 40 36 30 14 7 0 -1 1 0 -3 -7 -8 -10 -9 -6 -5 -3 -4 -5 -5 -4 -3 -3 -3 -4 -5 -5 -4 -4 -3 -3 -4 -5 -5 -4 -3 -3 -3 -2 -2 -3',
  '-6 -5 -2 4 6 8 7 4 2 2 1 1 2 5 6 9 14 14 8 6 5 5 6 10 17 21 26 31 35 43 46 43 39 35 28 13 5 -2 -2 2 3 1 -4 -7 -9 -9 -6 -5 -4 -5 -5 -4 -3 -3 -3 -3 -4 -5 -4 -3 -3 -2 -1 -2 -4 -5 -5 -4 -4 -3 -2 -3 -4',
  '-8 -6 -2 6 9 10 9 5 4 4 4 3 3 5 6 8 13 14 8 7 6 5 6 11 17 20 26 32 36 43 45 43 40 36 31 14 0 -8 -4 2 4 3 -1 -4 -6 -6 -6 -5 -5 -6 -6 -4 -2 -2 -2 -3 -4 -4 -3 -3 -2 -1 0 -1 -3 -5 -5 -5 -5 -4 -3 -3 -4',
  '-9 -6 1 10 13 12 12 10 9 7 6 4 3 4 6 10 13 14 13 10 7 7 8 10 14 17 24 30 36 41 43 44 45 44 41 23 -6 -13 -2 2 3 2 2 1 -2 -3 -4 -4 -5 -6 -6 -4 -1 0 -1 -2 -3 -3 -3 -3 -3 -2 -2 -1 -2 -5 -6 -6 -7 -6 -5 -4 -4',
  '-7 -4 4 11 13 14 14 14 11 8 7 4 3 4 8 13 17 17 16 14 10 8 9 10 14 16 23 31 36 40 42 47 52 48 45 36 10 0 5 2 2 1 2 3 0 -2 -3 -3 -5 -6 -6 -4 -1 0 -1 -2 -3 -2 -2 -2 -2 -3 -2 -1 -2 -5 -6 -7 -7 -8 -5 -4 -4',
  '-5 -1 5 11 13 15 17 16 12 8 7 4 3 7 11 16 21 22 20 18 12 10 10 12 15 17 24 31 35 37 41 50 57 50 46 48 32 24 19 1 1 1 1 2 0 -2 -2 -3 -4 -5 -6 -4 -1 0 -1 -2 -3 -2 -1 -1 -1 -2 -1 0 -1 -4 -5 -6 -7 -7 -5 -4 -4',
  '-1 3 6 11 14 16 17 14 11 8 7 6 6 14 20 23 25 24 20 17 13 12 15 18 22 24 29 33 35 37 41 54 59 53 50 56 56 56 42 9 3 3 3 1 -1 -2 -3 -3 -4 -6 -6 -5 -2 -1 -1 -2 -3 -2 -1 1 0 1 1 1 1 -2 -4 -5 -5 -4 -4 -4 -3',
  '1 3 6 11 14 15 14 12 11 9 8 7 10 19 25 28 26 23 17 13 12 14 18 22 28 30 32 34 36 41 46 56 58 56 54 58 61 60 49 20 9 6 6 4 0 -2 -4 -4 -5 -6 -5 -4 -2 -1 -1 -2 -2 -2 0 1 1 2 2 2 0 -2 -4 -4 -4 -4 -4 -3 -3',
  '2 6 7 10 12 13 11 10 11 11 10 11 15 26 31 32 28 22 10 7 10 14 21 26 34 38 42 44 48 52 53 56 58 59 57 57 59 55 50 38 23 15 13 7 -1 -4 -5 -5 -5 -6 -5 -4 -3 -2 1 1 0 -1 -1 -1 0 2 2 2 0 -2 -4 -4 -4 -4 -3 -3 -4',
  '5 12 10 10 12 12 10 10 11 13 13 15 20 28 32 32 30 23 10 8 11 14 21 27 35 40 50 56 61 59 56 56 59 60 59 57 57 54 52 47 37 27 16 9 -2 -5 -5 -5 -5 -5 -4 -4 -2 -1 2 3 2 -1 -2 -2 -1 1 2 2 1 -2 -4 -4 -4 -4 -3 -3 -3',
  '11 15 13 11 12 13 11 10 12 16 17 21 25 32 35 35 32 26 15 12 12 16 24 29 37 43 56 65 70 66 61 60 62 65 64 60 59 55 51 54 57 43 19 14 -1 -5 -4 -4 -4 -3 -3 -2 -2 -1 2 4 2 -1 -3 -3 -2 0 2 2 0 -3 -5 -5 -4 -3 -2 -1 -1',
  '15 16 15 13 14 15 13 10 13 23 27 32 36 42 42 40 35 32 24 22 23 27 33 35 42 49 62 72 76 74 71 69 71 74 72 65 61 57 53 59 73 64 34 21 1 -3 -2 -2 -3 -2 0 0 -1 -1 1 2 1 -3 -5 -4 -3 0 1 0 -2 -5 -5 -5 -3 -1 1 1 1',
  '12 13 13 14 16 18 16 12 15 27 34 39 44 49 47 43 38 36 32 32 37 40 43 43 49 55 67 74 78 80 79 78 78 78 75 67 62 58 56 61 71 71 47 24 3 -1 -1 -2 -5 -2 0 0 -1 -1 0 0 -1 -4 -6 -4 -2 1 1 -1 -3 -6 -6 -4 -2 0 2 3 2',
  '8 9 11 15 18 22 21 17 19 31 37 45 50 55 52 47 41 42 45 46 51 53 52 52 57 64 74 78 82 85 86 87 86 81 77 70 65 61 60 63 66 68 52 28 5 0 -2 -5 -7 -5 -1 -1 -1 -1 -1 -1 -2 -4 -5 -3 -1 1 0 -3 -4 -5 -5 -3 -1 2 4 4 2',
  '5 5 8 15 20 26 27 25 26 33 39 49 54 58 56 53 51 55 63 65 68 69 69 69 75 80 86 88 89 94 96 98 95 87 81 76 73 67 66 67 64 63 57 41 9 0 -4 -7 -7 -6 -4 -3 -2 -2 -2 -2 -3 -4 -4 -2 0 -1 -2 -3 -4 -5 -4 0 2 4 5 4 0',
  '6 6 10 18 22 27 29 31 31 35 40 48 54 59 59 57 59 62 68 71 73 75 78 79 85 89 92 94 95 98 101 101 98 91 85 81 78 72 69 69 67 64 59 47 9 -1 -3 -6 -6 -5 -4 -3 -2 -2 -2 -2 -3 -4 -3 -2 -1 -2 -3 -3 -4 -5 -4 0 2 3 4 2 -1',
  '7 8 12 20 25 29 32 35 36 39 42 48 54 61 61 61 64 68 69 70 74 77 81 84 90 93 96 99 99 100 102 101 99 93 88 85 83 76 73 71 70 66 56 40 6 -2 -2 -4 -4 -3 -3 -2 -1 -1 -1 -2 -2 -3 -3 -3 -3 -4 -5 -4 -4 -6 -5 -1 1 2 1 -1 -2',
  '9 11 14 23 27 32 37 41 41 42 44 49 56 64 65 65 71 76 74 70 72 77 82 86 93 96 99 101 99 100 101 99 96 91 89 87 86 80 74 71 71 68 56 40 8 -2 -4 -3 -2 -1 -1 -1 -2 -2 -1 -1 -1 -2 -4 -4 -5 -6 -6 -4 -4 -6 -6 -3 0 1 -2 -4 -3',
  '9 10 14 22 25 31 37 42 43 43 46 52 58 65 66 67 76 81 80 76 74 76 82 87 94 98 100 100 99 99 100 96 92 88 87 86 86 79 74 71 69 65 60 52 19 1 -5 -2 -2 -1 0 -1 -4 -4 -2 0 0 -2 -3 -4 -5 -6 -5 -4 -3 -6 -7 -3 -1 1 -2 -4 -3',
  '9 9 12 19 21 27 33 40 42 45 49 55 61 66 66 69 78 85 86 83 78 78 84 88 95 98 99 99 97 98 98 93 88 85 84 84 83 76 72 69 66 63 62 59 36 12 -3 -1 -2 -1 -1 -2 -6 -6 -3 -1 0 -1 -2 -4 -5 -5 -4 -3 -2 -5 -6 -4 0 2 -1 -3 -3',
  '9 7 9 13 16 21 27 35 43 54 58 64 66 68 70 73 82 88 92 91 86 85 88 90 96 99 99 97 95 94 94 88 83 81 82 82 79 72 69 68 67 64 63 64 59 31 1 2 -1 -3 -3 -3 -7 -6 -4 -2 -2 -1 -1 -2 -4 -6 -5 -2 -2 -5 -6 -4 0 3 1 -2 -3',
  '9 8 9 14 16 20 25 34 45 62 66 71 71 73 76 80 86 90 94 95 91 90 92 93 98 100 99 96 93 92 92 86 81 79 81 82 79 71 69 69 69 67 66 69 66 36 4 4 0 -3 -3 -3 -5 -4 -2 -2 -2 -1 -1 -2 -4 -6 -5 -3 -2 -4 -6 -4 -1 2 1 -2 -4',
  '9 9 11 16 18 22 28 39 50 68 76 78 77 78 80 85 91 93 96 98 97 96 97 98 99 100 99 96 92 91 90 84 79 78 81 81 78 70 68 70 70 69 68 69 66 38 6 5 1 0 -1 -2 -2 -2 -1 -1 -2 -2 0 -2 -5 -8 -7 -4 -3 -4 -5 -5 -2 1 0 -2 -4',
  '9 10 13 21 25 30 36 49 57 72 81 82 82 82 83 88 94 95 97 99 101 102 104 104 101 101 99 95 91 89 87 81 76 72 74 77 74 67 66 70 70 70 68 67 64 40 10 5 1 1 1 0 0 0 1 -1 -3 -2 0 -2 -6 -9 -7 -4 -3 -5 -6 -7 -5 -3 -2 -2 -3',
  '7 11 15 25 30 37 42 55 62 74 80 81 81 82 82 87 93 95 96 98 100 103 107 106 103 101 98 95 91 87 85 80 74 68 68 72 69 64 64 68 69 69 66 65 60 39 11 5 1 0 0 0 0 0 1 -1 -3 -1 0 -3 -5 -7 -5 -2 -3 -6 -7 -9 -8 -5 -2 -2 -2',
  '7 16 24 34 37 44 49 60 69 78 78 76 77 80 81 83 89 92 95 97 100 103 109 109 103 99 96 94 90 84 81 79 73 67 66 66 65 62 60 63 66 65 61 57 38 21 6 5 1 1 0 -1 -2 -2 -1 0 -1 -1 -1 -2 -4 -3 -1 0 -3 -7 -8 -9 -8 -5 -1 0 -1',
  '9 21 29 37 39 45 52 62 69 77 76 73 73 76 78 80 85 89 93 95 99 103 109 108 101 98 96 93 90 84 80 79 75 69 65 64 64 61 59 61 62 61 56 50 28 14 4 4 3 2 1 -1 -3 -3 -1 1 0 0 -1 -2 -4 -1 1 1 -2 -6 -8 -7 -4 -2 0 1 -1',
  '12 24 30 35 37 45 53 61 67 73 72 70 70 73 76 78 83 87 92 94 98 102 106 104 98 97 95 93 91 85 81 80 79 72 66 64 63 61 59 59 60 57 51 45 28 16 7 5 5 3 2 1 -3 -4 -1 1 1 0 -1 -3 -4 -1 1 1 -1 -5 -6 -5 -2 0 2 2 -1',
  '11 18 23 30 33 42 50 56 59 64 66 67 67 69 72 76 83 87 92 94 97 100 99 97 95 96 96 95 94 90 86 84 84 79 72 64 63 60 58 58 57 55 48 41 31 23 13 7 5 4 2 1 -3 -5 -3 0 1 0 -2 -4 -5 -3 -3 -1 -1 -3 -4 -2 -1 1 3 2 -1',
  '6 10 17 25 29 38 45 51 53 59 62 65 67 70 72 77 84 88 91 93 96 97 95 93 93 94 97 97 96 91 88 86 87 83 76 65 63 61 60 60 58 55 48 42 33 27 15 8 5 3 1 -1 -4 -6 -5 -2 0 0 -2 -4 -5 -5 -5 -3 -2 -3 -3 -2 -1 1 2 1 -2',
  '0 3 10 19 25 35 39 44 47 54 59 65 68 72 75 80 85 88 91 92 94 94 93 91 91 93 96 98 97 92 88 88 89 86 79 67 64 63 62 63 61 57 48 42 34 26 14 8 4 3 1 -1 -5 -7 -5 -3 -1 0 -1 -4 -5 -6 -6 -5 -3 -2 -2 -2 -2 -2 -1 -1 -2',
  '-7 -5 3 13 20 28 31 34 38 48 56 66 71 77 80 82 86 88 90 90 91 91 91 91 91 92 96 97 96 90 88 88 89 87 80 67 65 66 66 67 65 59 48 42 35 25 11 6 5 8 6 0 -7 -8 -6 -3 -1 0 -1 -3 -4 -5 -6 -6 -5 -2 -2 -4 -5 -6 -6 -5 -4',
  '-7 -6 2 12 18 24 25 28 33 44 53 66 73 81 82 84 86 87 88 88 89 89 91 91 90 91 95 97 95 90 88 87 89 88 82 68 66 68 68 69 67 60 50 46 38 26 11 7 6 12 11 1 -8 -9 -6 -3 -2 -1 -1 -3 -4 -5 -6 -7 -5 -3 -3 -5 -6 -7 -7 -7 -6',
  '-2 -2 3 12 17 21 21 25 31 42 50 65 75 82 83 85 85 85 85 86 87 88 90 90 89 90 93 96 96 90 87 87 88 89 85 73 70 71 72 71 68 61 55 53 43 30 15 10 7 16 12 0 -7 -9 -7 -5 -3 -3 -3 -4 -5 -5 -6 -6 -5 -5 -5 -6 -7 -7 -7 -6 -5',
  '5 6 7 12 15 18 20 27 32 41 50 65 74 81 82 80 80 80 79 82 87 89 90 89 88 87 90 94 97 92 86 85 86 88 87 83 80 79 79 77 72 68 65 65 57 44 29 19 6 15 13 1 -3 -4 -5 -6 -7 -6 -6 -5 -6 -6 -5 -5 -5 -6 -6 -7 -7 -5 -4 -1 2',
  '7 9 9 13 15 19 23 32 36 45 53 67 74 80 79 78 77 76 76 81 87 89 90 89 87 87 89 92 95 91 85 82 84 87 88 87 86 84 83 81 76 72 70 69 62 52 39 27 7 12 11 1 -1 0 -3 -6 -8 -8 -7 -6 -6 -6 -5 -4 -5 -7 -7 -7 -6 -4 0 6 10',
  '8 9 10 14 17 22 28 37 42 50 57 68 74 78 77 76 74 73 75 80 88 90 89 88 87 86 89 92 93 89 85 80 81 87 90 90 89 86 85 83 78 75 72 68 62 55 45 33 10 11 8 0 2 2 -2 -5 -7 -9 -8 -6 -6 -5 -4 -4 -4 -7 -8 -7 -6 -3 4 12 16',
  '10 11 13 16 19 27 34 44 50 56 61 68 72 74 74 73 72 72 76 81 86 87 87 86 85 85 89 91 90 86 83 80 82 88 91 93 90 88 86 82 76 72 68 64 57 52 44 33 16 10 2 -2 1 3 1 -2 -5 -6 -6 -5 -4 -5 -5 -5 -5 -6 -6 -5 -4 -3 4 11 16',
  '13 13 14 18 21 30 38 49 53 58 60 66 69 71 70 71 71 72 76 80 84 85 85 84 83 84 88 90 89 85 82 81 84 90 93 94 92 89 87 80 73 69 65 60 52 49 42 35 20 11 -1 -4 0 3 2 -1 -4 -5 -5 -4 -3 -5 -6 -5 -6 -6 -5 -4 -3 -2 2 6 10',
  '14 16 17 20 24 33 41 52 56 59 59 61 64 67 67 67 70 72 76 79 82 83 83 82 81 82 88 90 89 84 82 84 87 93 95 94 93 90 86 78 71 67 62 57 50 46 42 36 22 10 -2 -4 0 2 3 0 -2 -5 -5 -4 -4 -5 -6 -6 -6 -6 -5 -3 -1 0 2 2 2',
  '17 20 22 25 29 40 47 57 61 61 58 58 61 64 63 64 67 70 74 76 81 84 83 81 79 81 87 89 89 85 83 86 92 96 95 92 90 84 81 75 69 63 58 55 49 45 38 31 18 8 0 -3 -1 1 1 0 -2 -4 -5 -4 -5 -7 -6 -6 -6 -6 -5 -1 1 2 1 0 -3',
  '19 22 25 28 34 45 52 61 65 65 61 57 60 63 62 63 65 68 73 76 81 84 84 82 79 79 85 89 89 85 83 86 92 95 92 87 84 78 75 72 66 60 55 54 50 44 34 26 13 7 0 -2 -3 -1 0 -1 -2 -3 -4 -5 -6 -7 -6 -6 -6 -6 -5 -1 1 1 0 -1 -2',
  '21 25 28 32 38 50 58 65 71 74 68 62 61 63 63 62 62 64 70 74 79 81 82 81 77 77 82 86 88 86 84 85 89 88 83 78 77 72 69 67 62 56 52 51 50 43 30 21 10 5 -1 -4 -5 -5 -4 -4 -4 -2 -3 -5 -6 -6 -7 -6 -5 -5 -5 -3 -2 -1 0 0 -1',
  '21 27 30 33 36 48 58 68 75 80 77 69 64 62 63 62 61 63 68 73 77 77 76 76 74 75 80 84 87 86 84 85 86 82 77 75 75 72 70 66 61 55 51 49 49 44 31 20 9 3 -3 -5 -6 -5 -5 -5 -4 -3 -3 -4 -5 -6 -7 -7 -7 -7 -7 -5 -4 -3 -1 -1 0',
  '21 28 31 32 33 44 59 70 77 86 84 74 67 62 63 63 62 62 67 71 74 72 70 69 71 74 78 82 85 83 82 84 83 76 73 73 74 73 71 67 61 56 51 49 48 45 32 20 8 1 -6 -7 -6 -5 -5 -5 -5 -4 -4 -4 -5 -6 -7 -8 -7 -7 -7 -7 -5 -3 -1 0 0',
  '17 26 30 31 31 42 57 72 79 88 88 78 70 63 62 63 63 63 66 70 70 68 65 63 68 71 76 79 80 76 75 78 75 71 70 71 71 71 71 68 64 60 54 51 49 44 29 18 5 -3 -10 -10 -6 -4 -4 -4 -5 -5 -5 -5 -5 -5 -6 -8 -7 -7 -7 -7 -6 -5 -1 0 0',
  '14 24 28 31 33 44 55 69 77 86 87 80 71 63 62 63 64 65 68 70 70 68 65 64 67 70 75 76 75 71 70 70 68 68 69 69 70 70 70 67 66 63 57 53 50 42 26 15 3 -6 -11 -9 -5 -3 -3 -3 -4 -6 -6 -6 -6 -4 -5 -7 -6 -6 -6 -6 -6 -5 -3 -2 0',
  '12 21 25 31 36 46 54 66 73 83 85 81 73 65 64 65 66 68 70 70 69 68 66 66 68 69 73 73 72 66 65 64 65 66 67 69 69 70 70 67 66 65 59 55 50 41 24 14 1 -7 -11 -8 -4 -2 -1 -2 -2 -5 -6 -7 -6 -4 -5 -5 -4 -4 -5 -6 -6 -6 -5 -3 -1',
  '13 21 24 34 40 50 56 63 69 80 83 78 74 70 68 68 69 70 71 70 69 67 65 65 67 70 72 71 67 62 61 63 65 69 70 70 70 70 69 66 65 65 62 59 51 41 26 15 2 -5 -7 -5 -2 -1 0 1 -1 -3 -5 -5 -5 -5 -4 -2 -2 -2 -3 -5 -6 -6 -6 -5 -3',
  '17 26 30 38 45 53 56 62 69 80 82 76 73 71 70 69 69 70 70 69 68 65 63 63 66 71 74 70 66 61 61 64 67 72 74 71 70 70 67 64 64 64 62 59 53 44 28 17 3 -3 -5 -3 -2 -2 -1 0 0 -2 -4 -4 -5 -5 -4 -3 -2 -2 -3 -4 -5 -5 -6 -6 -4',
  '23 33 38 45 50 55 56 63 70 80 81 74 71 70 70 69 68 68 68 68 66 63 60 60 65 72 74 69 63 60 61 65 70 77 77 73 70 66 63 60 60 60 60 60 55 47 30 17 3 -2 -3 -2 -2 -2 -1 0 0 -2 -3 -4 -4 -5 -5 -3 -2 -2 -3 -3 -3 -4 -6 -7 -5',
  '33 44 49 54 57 59 61 66 71 78 78 73 71 69 69 68 66 65 65 64 62 59 57 60 66 71 70 62 57 57 60 64 71 78 78 72 68 61 58 55 53 54 56 57 52 43 25 13 2 -1 -2 -1 -1 -2 -2 -1 -1 -3 -3 -3 -3 -4 -5 -3 -2 -1 -1 -2 -2 -2 -5 -7 -7',
  '39 51 55 59 60 61 64 68 71 75 76 72 71 69 69 68 66 64 63 62 59 58 58 61 67 70 66 58 55 55 57 62 68 75 75 69 64 58 55 52 50 50 54 54 49 35 16 9 2 0 -1 0 -1 -2 -2 -1 -2 -3 -3 -2 -2 -4 -4 -2 -1 0 0 -1 -1 -1 -5 -7 -7',
  '44 55 60 63 62 62 64 68 71 75 75 73 71 70 69 68 65 63 61 60 57 57 60 64 69 70 63 57 56 56 56 60 64 69 70 65 61 56 55 52 49 49 51 51 43 27 9 5 1 0 0 0 -1 -2 -2 -3 -4 -4 -4 -3 -3 -4 -4 -2 0 1 1 1 0 -1 -5 -6 -7',
  '50 58 62 64 63 60 60 65 70 74 74 73 72 72 71 69 66 63 61 59 56 58 64 67 70 68 63 61 61 60 58 58 58 58 59 60 56 54 55 52 48 46 46 44 35 25 9 2 0 1 1 0 0 0 -2 -4 -6 -5 -5 -5 -5 -6 -6 -4 -3 -1 1 2 0 -2 -5 -5 -5',
  '51 57 60 63 62 58 56 61 65 71 73 73 72 73 73 72 68 65 62 58 56 57 63 67 69 67 63 61 61 60 58 57 55 53 54 55 53 53 54 51 46 43 42 38 30 24 12 4 1 1 1 0 0 1 -1 -3 -5 -6 -5 -5 -5 -6 -6 -6 -5 -3 -1 1 0 -2 -4 -5 -4',
  '50 53 55 59 59 55 53 56 60 67 70 71 72 74 75 76 71 67 62 58 56 57 62 65 67 65 61 59 57 57 57 55 52 50 50 51 50 51 51 48 43 41 38 33 26 23 15 8 4 2 0 -1 0 1 0 -3 -4 -6 -5 -4 -4 -5 -6 -6 -5 -4 -2 -1 -1 -1 -4 -5 -4',
  '46 46 48 53 54 50 48 49 53 61 64 67 68 71 74 79 74 67 60 56 55 55 58 60 62 61 56 53 51 52 53 52 50 49 49 48 47 47 47 41 38 37 33 27 21 20 19 15 10 6 0 -3 -2 0 1 -1 -3 -5 -5 -3 -2 -4 -5 -6 -5 -5 -4 -3 -2 -1 -3 -4 -5',
  '42 41 44 49 50 48 46 45 49 57 60 64 66 67 69 72 71 65 56 54 53 52 54 56 58 57 52 49 48 49 51 50 50 51 51 48 46 45 43 39 37 35 30 24 19 20 21 18 14 10 1 -4 -4 -1 0 -1 -3 -5 -4 -3 -2 -3 -4 -4 -4 -4 -5 -5 -4 -2 -3 -3 -5',
  '37 37 41 46 48 47 43 40 44 52 55 59 60 58 56 56 59 58 53 50 47 45 48 50 51 51 47 45 44 45 48 49 49 50 50 48 45 43 42 39 37 33 26 22 19 20 21 21 18 12 0 -4 -4 -3 -1 -2 -4 -5 -4 -3 -2 -2 -2 -2 -2 -3 -5 -7 -5 -3 -1 -1 -4',
  '37 36 40 45 48 47 41 37 40 47 50 54 56 53 50 50 53 54 53 50 45 43 45 47 46 46 45 43 42 44 48 49 48 48 48 46 44 43 43 40 37 33 26 22 21 21 21 20 18 11 0 -3 -4 -2 -2 -3 -4 -5 -4 -2 -2 -2 -1 -1 -1 -3 -5 -6 -5 -2 1 1 -3',
  '37 37 40 44 47 46 39 34 37 42 44 49 52 51 47 46 50 53 53 50 45 44 44 44 43 43 43 42 42 45 48 49 48 47 47 45 43 43 45 43 39 35 29 25 24 22 20 18 15 10 2 -2 -4 -3 -2 -3 -4 -6 -5 -2 -2 -2 -2 -1 -1 -2 -4 -5 -3 0 3 2 -2',
  '38 39 40 44 46 45 37 32 32 36 38 44 48 50 48 45 47 50 50 49 48 47 46 46 42 42 42 42 44 49 51 49 47 46 47 45 44 45 46 47 45 41 35 31 29 24 17 14 10 8 4 1 -3 -3 -3 -3 -4 -6 -6 -3 -3 -4 -4 -3 -2 -2 -2 -1 1 3 4 2 -3',
  '39 40 40 43 46 44 36 29 30 34 37 42 46 50 48 45 44 45 47 46 47 47 48 48 45 44 44 45 46 51 53 49 46 45 46 46 46 46 46 49 48 45 39 36 30 23 15 12 8 6 4 2 -2 -2 -2 -2 -4 -7 -7 -5 -5 -6 -6 -4 -4 -3 -1 2 2 3 3 0 -4',
  '38 39 39 41 44 41 32 25 28 34 38 43 47 50 49 46 41 41 43 43 45 47 49 49 48 48 48 47 48 51 51 48 45 45 46 48 48 47 48 50 49 47 44 41 30 21 13 10 7 5 4 2 -1 -1 -1 -2 -4 -7 -7 -7 -6 -8 -7 -6 -5 -3 0 3 3 2 1 -2 -5',
  '34 36 37 38 40 35 25 19 23 34 40 45 48 50 49 47 40 38 37 38 42 45 49 50 51 51 49 48 47 47 48 46 46 46 47 50 51 49 49 51 51 50 49 46 30 18 9 8 7 5 3 1 0 0 0 -2 -4 -5 -6 -7 -7 -8 -7 -6 -5 -3 -1 2 2 0 -3 -4 -5',
  '32 35 35 37 37 31 22 16 21 34 41 47 49 50 49 46 41 38 35 37 42 44 48 50 51 51 49 46 44 44 45 46 46 46 47 50 51 50 50 51 52 51 50 46 31 17 7 7 7 6 2 1 0 1 0 -2 -3 -4 -5 -6 -7 -7 -7 -5 -4 -3 -2 1 1 -1 -4 -5 -4',
  '33 35 35 35 35 28 19 15 20 33 41 47 49 50 48 45 41 38 35 37 41 43 47 49 49 49 48 45 40 39 43 46 46 46 47 49 51 52 52 52 53 52 49 45 30 17 7 6 6 5 2 0 1 1 -1 -3 -3 -3 -4 -5 -6 -6 -6 -5 -3 -3 -3 -1 0 -1 -4 -5 -3',
  '37 35 33 32 31 24 18 16 20 31 39 44 47 49 47 44 40 39 37 38 42 43 44 47 46 45 44 42 38 37 40 43 44 45 45 47 49 52 53 53 52 50 47 42 27 15 6 4 4 3 1 0 0 -1 -3 -4 -4 -2 -4 -6 -5 -4 -5 -4 -3 -3 -4 -3 -1 -2 -4 -5 -3',
  '40 34 30 31 29 21 18 16 18 28 35 40 44 46 45 42 40 40 38 38 41 42 42 44 41 40 41 41 39 38 39 42 43 43 43 45 49 52 53 53 51 48 45 40 25 16 6 3 2 2 2 1 -1 -2 -3 -4 -3 -2 -4 -7 -5 -4 -4 -3 -2 -2 -4 -4 -2 -2 -5 -5 -3',
  '42 33 28 29 28 20 17 15 17 24 30 36 39 42 41 39 39 40 39 37 38 39 39 39 37 36 37 38 39 38 39 41 42 42 42 44 48 52 53 52 50 47 43 39 29 21 9 3 3 3 2 1 -1 -2 -4 -4 -3 -3 -5 -8 -8 -6 -4 -3 -2 -2 -3 -4 -3 -2 -4 -5 -3',
  '43 35 31 29 29 22 16 14 15 19 23 28 31 34 34 35 37 39 39 35 31 31 31 31 32 33 33 36 38 40 40 40 40 38 38 42 46 52 52 49 48 45 42 39 36 32 20 12 10 9 5 2 -1 -1 -2 -2 -2 -3 -5 -9 -10 -6 -4 -4 -3 -2 -3 -4 -4 -3 -2 -3 -2',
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
  const n = [14,32,72,144][d];
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='ggggggg..ggggggg..gggggggggggggggsssg.gggggggggggggggggggggggggggggggggggggsss.gggggggggggggggggggggggggggggggggggggggs.sgggggggggggggggggggggggggggggggggggggggssggggggggggggggggg.gggggggggggggggggggggssggggggggggggggggggddggggggggggggggggggggssggggggggggggggggggd.gggggggggggggggggggggggggggggggggggggggggggsggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggdggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggdgggggggg.ggggggggsggggggggggggggggggggggggggggggggggggggggg.ggggggggggggggggggggggggggggggggggggggggg.gggggggggggggggsgggggggggggggg.sgggsggggggggggggggggggggg.ggggggggggggg.gsgggs.gggggggsggggggggggggsggggggggggggggggggg.gggggggssgs.ggggggggggggggggggggg.gggggggsggggggggggs.g.gggggggggg.gg.ggggggggggggggggggggggggggggggggggggggggg.dddggggggggggggggggggggggggggggggggggggggggggggsggggggggggggggggggsssggggggggggggggggggggggggggggggggggsggggsssggggggggg..gggggggggggggggggggggggsggggssggggggggggggggggggggdgggggggggggggg.gggggggggggsgggggggdgggggggggggggggggggggggggggggggggggggggggggggggggggggggdgggggggggggggggggggggggggggggggggdgg.gggd.ggggggggsgggggggggggggggggggggggd.g.ssggggggggggggsgggggggggggggg.gggggggggddgggggggggggggg.sgggggggggggggg.gggggggggddggggdggggggggg.sggssggggsggggg.ggggggggggg.g.gdgggggggggg.gggggggggggggg..gg.gggggsssgddggggggggggg...ggssgggsgggg..ggggggg..s.gdgggggggggggg..ssgsssgggggggg..gg.gg.s.gggggggggggggggg.sssggssggggggg..ssg.gg.gggdggddggggggggggssss..ggggggggg..g..g.g.gggggddggggggggggggsg.....ggggggg', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/2122)*size-.5,v=clamp(.5+z/2122)*size-.5;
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
    const tone=mix('67814b','946548',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[88,298,1628,9104][d];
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
  const furrows=cover(x+width*12.025,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*4.27;
  y=h<=0?0:Math.max(.36,h+furrows*Math.min(h*.078,3));
  const r=Math.hypot(x+19,z-20);y+=(88-y)*clamp((48-r)/24);
  if(x>360&&y<7)y=0;
  return y;
}

export function build(out,d){
  relief(out,d,-3,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-13))/122-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('153f29','64913f',band);
    const cliff=mix('574948','b79f8a',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('486c67','729085',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    if(y>12&&slope>.42)col=mix('803517','d88e50',index);
    return ['rock',col];
  });
  const x=-19,z=20,y=88-site.elevation;
  const sides=[6,9,14,24][d];
  const robe=(i,k)=>mix('d59226','ffdc69',.48+.31*grain(i,2)+.11*k);
  const stack=(profile,col,dx=0,dz=0,n=sides)=>pillar(out,'rock',x+dx,z+dz,n,profile.map(([h,...v])=>[y+h,...v]),col);
  stack([[-18,14],[1,14],[2,11],[3,9]],'a58c74');
  stack([[2.85,7.5],[4.77,10],[6,9.7],[6.7,7.9]],'a06519');
  if(d>0)for(let j=0;j<sides;j++){
    let a=j/sides*Math.PI*2;
    stack([[3.8,.6],[5,1.52],[6.9,.18]],'ffdc69',9.32*Math.cos(a),9.32*Math.sin(a),6);
  }
  stack([[6.4,7.4],[10,6.4],[16,5.1],[23,4.3],[27,5.4],[28.5,4.4],[30.5,2.7]],robe);
  stack([[29.9,2.4],[32.2,3.18],[35,3.08],[36.1,2.4]],'ebad42');
  stack([[35.4,3.62],[37.7,3.18],[40.88,.7]],'ecba4e');
  if(d>0)for(let s of [-1,1]){
    const k=9;
    stack([[12+k,1.91,2.2,0,3],[13.8+k,2.61,2.43,.8*s,2.7],[16.8+k,2,2.6,.4*s,1.51],[18+k,.84,1.25,-.84*s,.71]],robe,4.8*s);
    stack([[12.8+k,1.07],[14+k,1.24],[15+k,1.01]],'f3c556',s*3.5,4.53);
  }

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

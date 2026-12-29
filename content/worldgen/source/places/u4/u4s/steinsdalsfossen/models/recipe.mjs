// Steinsdalsfossen. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [1.33,0.55],
  "id": "steinsdalsfossen",
  "title": "Steinsdalsfossen",
  "anchor": [
    6.102778,
    60.370833
  ],
  "heading": 0,
  "elevation": 48,
  "groundCutout": {
    "outline": [
      [
        -197.382,
        -187.562
      ],
      [
        197.382,
        -187.562
      ],
      [
        197.382,
        187.562
      ],
      [
        -197.382,
        187.562
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -197.382,
          -187.562
        ],
        [
          197.382,
          -187.562
        ],
        [
          197.382,
          187.562
        ],
        [
          -197.382,
          187.562
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Steinsdalsfossen drops 46 m in stages with a rock ledge behind the first twenty-metre plunge.",
  "estimates": [
    "The channel, plunge pool, bank texture and flow are interpreted. The story drop is imposed on the coarse DEM. Stream width is enlarged where needed to maintain legibility at distance."
  ],
  "terrain": "Replace the 402 × 382 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/60.370833/6.102778","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Stream centreline feature 35184721271565 for approximate orientation of the main drop.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/steinsdalsfossen/",
      "license": "CC BY-SA 4.0",
      "facts": "Steinsdalsfossen location and landscape context. Steinsdalsfossen drops 46 m in stages with a rock ledge behind the first twenty-metre plunge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16939/9447.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 402 by 382 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16939/9448.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 402 by 382 m centred at the model anchor, north up.",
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
  "river": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.23,
    "metallic": 0
  }
};

const width = 402, depth = 382;
const samples = [
  '123 122 121 120 119 118 118 118 118 118 118 118 118 118 119 119 119 120 120 121 120 119 118 117 115 114 114 113 112 112 112 111 110 109 108 107 106 105 104 102 100 99 96 94 93 90 88 84 81 77 72 68 65 60 57 54 49 46 42 40 38 36 35 35 34 33 32 30 29 28 27 27 26',
  '122 120 119 118 118 117 116 116 116 116 116 116 116 116 117 117 117 118 118 118 117 116 115 113 112 111 111 110 110 110 109 109 108 108 107 106 105 104 102 100 99 97 95 93 92 89 87 82 79 76 71 67 64 59 56 53 48 45 41 39 38 36 35 34 33 32 31 29 28 27 26 26 25',
  '120 119 118 117 117 116 115 115 115 115 115 115 114 114 115 115 115 115 116 115 115 114 113 111 110 109 108 108 108 108 107 107 107 106 105 104 103 102 100 98 97 96 93 92 90 87 85 81 78 74 69 66 63 58 55 52 47 44 41 39 37 34 34 33 32 31 30 28 27 26 26 25 24',
  '120 118 117 116 116 115 114 114 114 114 114 113 113 113 113 113 113 113 113 113 112 112 111 109 108 107 106 106 106 106 105 105 105 104 103 103 101 100 98 97 95 94 92 91 89 86 83 79 76 73 68 64 61 57 54 51 46 43 40 38 36 33 32 32 31 30 29 27 26 25 25 24 24',
  '118 117 116 114 113 113 112 112 111 111 111 111 111 110 110 110 110 110 110 110 109 109 108 107 106 105 105 104 103 103 103 102 102 102 101 100 99 97 96 94 93 93 90 89 87 83 80 76 73 70 65 62 59 55 52 49 45 42 38 36 34 32 31 30 29 28 27 26 25 24 24 23 22',
  '117 115 114 113 112 111 110 110 109 109 109 109 109 109 108 108 108 108 108 108 107 107 107 106 106 104 104 103 102 101 101 101 101 101 100 99 97 96 95 93 92 91 89 87 85 81 78 74 71 68 64 61 58 54 51 48 44 41 38 35 34 32 31 30 28 27 26 24 24 23 23 22 22',
  '116 114 112 110 110 109 108 108 107 107 107 107 107 106 106 106 106 106 106 106 105 105 105 105 104 103 102 101 100 100 100 100 100 99 99 98 97 95 94 92 91 90 87 85 83 79 76 72 69 67 63 60 57 53 50 47 43 40 37 35 33 31 30 29 27 26 25 23 23 22 22 22 21',
  '115 112 110 109 108 107 106 106 106 105 105 105 105 104 104 104 104 104 104 104 103 103 103 102 102 101 100 100 99 99 98 98 98 98 98 97 96 95 93 91 89 88 85 83 80 77 74 70 68 65 61 58 56 51 49 46 42 39 36 34 32 30 29 28 26 24 23 22 22 22 21 21 20',
  '113 110 108 107 106 105 104 104 103 103 102 102 101 101 101 101 101 101 101 101 100 100 99 99 99 98 97 97 96 96 96 95 95 96 95 95 94 92 91 88 86 84 81 79 77 74 71 68 65 63 59 56 54 50 47 44 40 38 35 33 31 29 28 27 24 23 22 21 21 20 20 20 19',
  '112 109 107 106 105 104 103 102 102 101 100 100 99 99 99 99 99 99 99 99 99 98 98 97 97 96 96 95 94 94 94 94 94 94 94 93 92 90 88 86 84 82 79 77 75 72 69 66 64 61 58 55 53 48 46 43 39 37 34 32 31 28 27 25 23 22 21 20 20 20 19 19 19',
  '111 108 107 105 104 103 102 101 100 99 99 98 98 97 97 97 97 97 97 97 97 97 96 96 95 95 94 94 93 93 92 93 93 93 93 92 90 88 86 83 81 79 76 75 73 70 68 65 62 60 57 54 51 47 45 42 39 36 33 31 30 28 26 24 22 21 20 19 19 19 19 18 18',
  '110 107 106 104 103 102 101 100 99 98 97 96 96 96 95 95 95 96 96 96 96 96 95 94 94 93 93 92 92 92 92 92 92 92 91 90 87 86 84 81 79 77 74 73 71 68 66 63 61 59 55 53 50 46 44 41 38 36 32 31 29 26 25 23 21 20 19 19 18 18 18 18 17',
  '109 106 105 103 102 101 99 98 97 96 95 94 94 93 93 93 93 94 94 94 94 94 94 93 93 92 92 91 91 91 91 91 91 91 89 87 84 83 81 78 77 75 72 70 68 66 64 61 59 57 54 51 49 45 42 40 36 34 31 29 27 25 23 22 20 19 18 18 17 17 17 17 17',
  '108 105 104 102 101 100 98 97 96 94 94 93 93 92 92 92 92 93 93 94 94 94 93 93 92 92 91 91 91 91 91 91 90 90 87 86 83 81 79 77 75 73 71 69 67 64 63 60 58 56 52 50 48 44 41 39 35 33 30 28 26 24 22 21 19 18 17 17 17 16 16 16 16',
  '107 105 103 102 100 99 97 96 95 94 93 93 92 92 91 91 91 92 92 93 93 93 93 92 92 91 91 91 91 91 91 90 90 88 86 84 81 79 78 75 74 72 69 68 66 63 61 59 57 55 51 49 46 43 40 37 34 31 28 27 25 23 21 20 18 17 17 16 16 16 16 16 16',
  '107 104 103 101 100 99 97 95 94 93 93 92 92 91 91 91 91 91 92 92 92 92 92 92 92 91 91 90 90 91 90 90 89 87 84 83 80 78 77 74 73 71 68 66 65 62 60 57 55 53 50 48 45 41 39 36 32 30 27 25 24 21 20 19 17 17 16 16 16 16 15 15 15',
  '106 104 103 101 100 98 96 95 94 93 93 92 91 91 90 90 90 90 91 91 92 92 92 91 91 90 90 90 90 90 90 88 87 85 82 81 78 77 75 73 71 69 67 65 63 60 58 55 53 51 48 45 43 39 36 34 30 28 25 23 22 20 18 17 16 16 15 15 15 15 15 15 15',
  '106 104 103 101 100 98 96 95 94 93 93 92 91 91 90 90 90 90 90 91 91 91 91 91 91 90 89 89 89 89 88 86 85 83 81 79 77 76 74 72 70 68 65 64 62 59 57 54 52 49 46 44 41 37 34 32 28 26 24 22 21 19 17 16 15 15 15 15 15 15 15 15 15',
  '106 104 103 101 100 99 97 95 94 93 93 92 91 91 90 90 89 89 90 90 91 91 91 90 90 89 89 88 88 88 87 85 83 82 80 78 76 75 73 71 69 67 64 62 61 58 56 52 50 48 44 41 39 35 32 30 27 25 23 21 20 18 17 16 15 15 15 15 15 15 15 15 15',
  '106 104 103 101 100 99 97 96 95 94 93 92 92 91 90 90 89 89 89 89 90 90 90 90 89 88 88 87 86 86 85 83 81 80 78 77 75 74 72 70 68 66 63 61 59 56 54 51 48 46 42 39 36 33 30 28 26 24 22 20 19 17 16 15 15 15 15 15 15 15 15 15 15',
  '106 105 103 102 101 99 97 96 95 94 93 93 92 91 90 90 89 88 88 88 88 89 89 88 87 86 85 84 83 82 81 80 78 78 76 75 74 72 70 68 66 64 61 59 57 54 52 48 45 43 39 36 33 30 28 26 24 23 21 19 18 16 16 15 15 15 15 15 15 15 15 14 14',
  '107 105 104 102 101 99 97 96 95 94 93 92 92 91 90 89 88 87 87 87 87 87 87 86 86 84 83 82 81 80 79 78 77 76 75 74 72 71 69 66 65 63 60 58 56 53 50 46 44 41 37 34 31 28 26 25 23 22 20 19 18 16 15 15 15 15 15 15 15 14 14 14 14',
  '107 105 104 102 101 99 97 96 95 94 93 92 91 91 89 88 87 86 86 86 86 85 85 84 84 82 81 80 79 78 77 76 75 74 73 72 70 69 68 65 63 61 58 56 54 51 49 45 42 39 35 32 30 26 25 23 22 21 19 18 17 16 15 15 15 15 15 15 14 14 14 14 14',
  '106 105 103 102 100 99 97 96 95 94 93 92 91 90 88 87 86 85 84 84 84 84 83 82 81 80 79 78 77 76 75 74 73 72 71 70 69 67 66 63 61 60 57 55 53 49 47 43 40 37 33 30 28 25 24 22 21 20 19 18 17 16 15 15 15 15 15 14 14 14 14 14 13',
  '106 104 103 101 100 99 98 97 96 94 93 92 90 89 87 86 85 83 83 82 82 81 80 79 78 76 75 74 73 72 72 71 70 69 68 67 66 65 63 61 59 57 54 52 50 47 44 40 37 35 31 28 26 23 22 21 20 19 18 17 16 16 15 15 15 14 14 14 14 14 13 13 13',
  '105 103 102 100 100 99 98 97 97 94 93 92 90 88 86 85 84 83 82 82 80 79 78 77 75 74 73 72 71 70 69 69 68 67 66 65 64 63 62 59 57 55 52 50 48 45 42 38 36 33 29 27 25 23 21 21 19 19 17 17 16 15 15 15 14 14 14 14 14 13 13 13 13',
  '104 102 101 100 99 99 99 98 97 95 93 91 89 88 86 85 84 82 82 81 80 78 77 75 73 71 70 69 68 68 67 67 66 66 65 64 62 61 60 58 56 54 51 49 46 43 40 36 34 31 28 26 24 22 21 20 19 18 17 16 16 15 15 15 14 14 14 13 13 13 13 13 12',
  '103 102 101 100 100 99 99 99 98 95 93 91 89 88 86 85 84 82 82 81 79 78 76 73 71 69 68 67 66 66 66 65 64 64 63 62 61 60 58 56 54 52 49 47 45 41 38 35 32 30 27 25 23 21 21 20 19 18 17 16 16 15 15 14 14 14 13 13 13 13 12 12 12',
  '103 101 101 100 100 100 99 99 98 95 93 91 89 88 86 85 84 83 82 81 79 77 75 72 70 68 66 65 64 64 64 63 63 62 61 61 59 58 57 55 53 51 48 46 43 40 37 33 31 29 26 24 23 21 20 19 18 18 17 16 15 15 14 14 14 13 13 13 12 12 12 12 12',
  '102 101 101 101 100 100 99 98 97 95 93 91 89 88 86 85 84 83 82 81 79 78 75 72 69 67 65 64 63 62 62 61 61 60 59 59 58 57 56 53 51 49 45 43 41 37 35 32 30 28 26 24 23 21 20 19 18 17 16 16 15 14 14 14 13 13 12 12 12 12 11 11 11',
  '102 102 102 101 101 100 99 98 97 94 92 91 89 88 86 85 84 83 82 81 79 78 76 72 70 67 65 63 62 61 60 60 59 59 58 58 57 56 55 52 50 47 43 41 39 36 34 31 30 28 26 24 23 21 20 19 18 17 16 15 15 14 14 13 13 12 12 12 11 11 11 11 11',
  '103 103 102 102 101 100 99 98 96 94 92 91 88 87 86 85 84 83 82 81 79 78 76 72 70 67 65 63 61 60 59 59 58 58 57 57 56 55 54 51 49 46 41 38 36 34 32 30 29 27 25 24 23 21 20 19 17 17 16 15 15 14 13 13 12 12 12 11 11 11 11 10 10',
  '104 103 103 102 102 100 99 97 96 93 92 90 88 87 85 84 83 82 81 80 79 77 75 72 70 67 65 64 61 60 59 58 58 57 56 56 55 54 53 50 47 43 39 36 33 31 30 28 27 26 25 24 23 21 20 19 17 16 15 15 14 14 13 13 12 11 11 11 11 10 10 10 10',
  '105 105 105 104 103 101 99 97 96 93 91 89 86 85 83 82 81 80 79 78 77 76 75 72 70 67 66 64 62 60 59 58 57 56 55 54 53 52 50 46 43 39 34 31 29 26 25 25 24 24 23 23 22 20 19 18 17 16 15 14 14 13 13 12 11 11 10 10 10 10 10 9 9',
  '106 106 106 105 103 102 99 97 95 92 90 88 85 84 81 80 79 78 77 77 76 75 74 72 70 67 66 64 62 61 59 58 57 56 54 53 52 50 48 43 39 35 30 27 25 23 22 22 22 22 22 21 21 20 19 18 16 15 14 14 13 13 12 12 11 10 10 10 9 9 9 9 9',
  '107 107 107 105 104 102 99 97 95 92 89 87 84 82 79 78 77 76 75 75 74 74 73 71 69 67 66 64 62 61 60 58 57 56 54 52 50 48 45 39 35 31 26 24 22 20 19 19 19 19 20 20 19 18 18 17 15 15 14 14 13 12 12 11 10 10 10 9 9 9 9 8 8',
  '108 108 107 106 105 103 100 97 95 91 88 86 82 80 77 76 75 74 73 73 72 72 71 69 68 67 66 64 63 61 60 58 57 55 53 51 48 45 41 34 30 26 22 20 19 17 17 16 16 16 17 17 17 17 16 16 15 14 13 13 13 12 11 11 10 10 9 9 9 8 8 8 8',
  '110 109 109 107 105 103 100 97 94 90 87 84 80 78 74 73 71 70 69 69 68 68 68 67 66 66 65 64 63 62 60 58 57 55 51 48 43 39 34 27 23 20 17 16 15 14 13 13 13 13 14 14 14 15 14 14 14 13 13 12 12 11 10 10 9 9 9 8 8 7 7 7 7',
  '111 110 109 107 106 104 100 97 94 89 86 83 79 76 72 70 69 67 66 66 65 65 65 65 65 65 64 64 63 62 61 59 57 54 49 45 39 35 30 23 19 16 14 13 12 12 11 11 11 11 12 12 13 13 13 13 13 12 12 12 11 10 10 10 9 9 8 8 7 7 7 6 6',
  '113 111 110 108 106 104 100 97 94 89 85 82 77 74 70 68 66 64 63 62 62 62 62 62 63 63 63 63 62 61 60 58 56 53 47 42 35 31 26 19 16 13 11 11 10 10 10 9 9 9 10 11 11 12 12 12 12 12 11 11 11 10 10 9 9 8 8 7 7 6 6 6 5',
  '114 112 111 108 106 104 100 97 93 88 84 81 76 73 68 66 63 61 60 59 58 58 58 59 60 61 62 62 61 60 59 56 54 50 44 39 32 28 23 17 14 11 9 9 9 8 8 8 8 8 9 9 10 11 11 11 11 11 11 11 10 10 9 9 8 8 7 7 6 6 6 5 5',
  '116 113 111 108 105 103 98 95 91 85 82 78 73 70 65 62 59 56 54 53 52 52 53 54 55 57 58 59 58 57 56 53 50 46 40 35 28 24 20 15 12 10 8 7 7 7 6 6 6 6 7 7 8 9 9 10 10 10 10 10 10 9 9 9 8 7 7 6 6 5 4 4 4',
  '116 113 110 106 104 101 96 93 89 83 80 76 71 68 63 59 56 53 51 50 49 48 49 50 51 54 55 56 56 55 54 51 48 45 38 34 27 23 19 14 11 9 7 7 6 6 6 5 5 5 6 6 7 8 8 9 9 9 10 10 9 9 9 8 7 7 6 6 5 4 4 3 3',
  '116 111 108 104 102 99 94 90 86 80 77 73 69 66 61 57 54 50 48 47 45 45 45 46 47 50 52 53 54 53 52 50 47 44 37 33 26 22 18 13 10 8 7 6 6 5 5 5 5 5 5 5 6 7 8 8 9 9 9 9 9 9 8 8 7 6 6 5 4 4 3 3 3',
  '114 109 106 101 98 95 90 86 83 77 73 70 66 63 59 55 52 48 46 45 43 42 42 43 44 46 48 50 52 52 51 49 47 43 37 33 26 22 18 13 10 8 7 6 6 5 5 5 5 5 5 5 5 6 7 7 8 8 9 9 9 9 8 8 7 6 5 4 4 3 3 3 3',
  '109 103 100 95 92 89 83 80 76 70 67 64 61 59 56 53 50 46 44 42 39 38 38 38 38 40 42 45 48 49 49 48 46 43 38 33 27 23 20 15 12 10 8 7 6 6 5 5 5 5 4 4 5 5 6 7 7 7 8 8 8 8 8 7 6 5 4 3 3 3 3 3 3',
  '106 99 96 91 88 84 79 75 72 66 63 60 58 56 54 51 49 45 42 40 38 37 36 36 36 38 40 42 46 47 47 47 45 43 38 34 28 24 21 16 14 11 9 8 7 6 6 5 5 4 4 4 5 5 6 6 6 7 7 7 7 7 7 7 5 4 4 3 3 3 3 3 3',
  '101 95 92 87 84 80 75 71 68 62 59 57 55 54 52 49 47 43 41 39 36 35 34 34 34 36 38 40 44 46 46 46 44 42 38 34 29 26 23 18 16 13 11 9 8 7 6 5 5 4 4 5 5 5 5 5 6 6 6 6 6 6 6 6 4 4 3 3 3 3 3 3 3',
  '97 91 88 83 80 77 71 68 64 59 57 55 53 51 49 47 45 42 39 37 35 34 33 33 33 34 36 39 43 44 45 44 43 41 37 34 30 27 24 20 18 15 12 10 9 7 6 5 5 4 4 5 5 5 5 5 5 5 5 5 5 5 5 5 4 3 3 3 3 3 3 3 3',
  '91 85 82 78 75 72 66 63 59 55 53 51 49 48 46 44 42 39 37 35 33 32 32 32 32 34 35 37 41 42 42 41 40 38 35 33 30 28 26 22 20 17 14 11 10 8 7 6 5 5 5 5 5 4 4 4 4 4 4 4 4 4 3 3 3 3 3 3 3 3 4 4 4',
  '86 81 78 74 71 68 63 60 57 53 51 49 47 46 43 42 40 37 35 34 32 31 31 31 32 33 35 37 40 41 41 39 38 36 34 32 29 27 25 22 20 17 14 12 10 8 7 7 6 6 5 5 5 4 4 3 3 3 4 4 3 3 3 3 3 3 3 4 4 4 4 5 5',
  '82 78 75 71 68 65 60 57 55 51 49 47 45 43 41 39 37 35 33 32 31 31 31 31 32 34 35 37 39 40 39 37 36 34 31 30 27 26 24 22 19 17 14 12 10 8 8 7 6 6 5 5 4 4 3 3 3 3 3 3 3 3 3 3 4 4 4 5 5 5 5 5 6',
  '79 75 72 68 65 62 58 55 52 49 47 45 43 41 38 37 35 33 32 31 30 30 30 31 32 34 36 37 38 38 37 35 34 32 29 27 25 24 23 20 18 16 13 11 10 8 8 7 7 6 6 5 4 4 3 3 3 3 3 3 3 3 3 4 4 5 5 6 6 6 6 6 6',
  '74 70 68 64 62 59 55 52 49 46 44 42 39 37 35 33 32 31 30 30 30 30 30 31 33 35 36 36 36 35 34 32 30 28 26 24 22 21 20 18 17 15 12 11 10 9 8 7 7 6 6 5 4 3 3 3 3 3 3 3 3 4 4 5 6 6 7 7 7 7 7 7 7',
  '70 67 65 62 59 57 52 50 47 43 41 40 37 35 33 32 31 30 29 29 29 30 30 32 33 35 35 36 35 33 32 30 28 26 24 22 20 19 18 17 16 14 12 11 10 9 8 7 7 6 5 5 4 3 3 3 3 3 3 3 4 4 5 6 7 7 8 8 8 8 8 8 8',
  '67 64 62 59 57 54 50 47 45 41 39 37 35 33 31 30 30 29 29 29 29 30 30 32 33 34 35 35 33 31 30 27 26 24 22 20 19 18 17 16 15 14 12 11 10 9 8 7 6 6 5 4 4 3 3 3 3 3 3 4 4 5 6 6 7 8 8 8 8 8 8 8 8',
  '64 62 60 57 55 52 48 45 42 39 37 35 33 32 30 29 29 28 28 28 29 30 30 32 33 34 34 33 31 30 28 26 24 22 20 19 17 17 16 15 14 13 11 11 10 8 8 7 6 5 4 4 3 3 3 3 3 3 4 4 5 6 6 7 8 9 9 9 9 9 9 9 9',
  '61 58 56 54 51 49 44 41 39 35 34 32 31 30 29 28 28 28 28 28 29 29 30 32 32 32 31 30 28 27 25 23 22 20 18 17 16 15 15 14 13 12 11 10 9 8 7 6 5 4 3 3 3 3 3 3 4 4 5 5 6 7 8 9 10 10 11 11 11 11 11 11 11',
  '58 55 54 51 49 46 41 38 36 33 32 31 30 29 28 27 27 27 27 28 29 29 30 31 31 31 30 29 27 25 24 22 20 19 17 16 15 15 14 13 12 11 10 9 8 7 6 5 4 4 3 3 3 3 3 4 4 5 6 6 7 9 9 10 11 12 13 13 13 13 12 12 12',
  '56 53 51 48 46 43 39 36 34 31 30 30 29 28 27 27 27 27 27 27 28 29 30 30 30 29 28 27 25 24 22 21 19 18 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 3 3 3 3 3 4 4 5 6 7 8 9 11 12 12 13 14 14 15 15 14 14 14 13',
  '53 50 48 45 43 40 36 34 32 30 29 29 28 27 27 26 26 26 26 27 28 29 29 29 29 28 27 26 24 23 21 20 18 17 16 15 14 14 13 11 10 9 8 7 6 5 4 3 3 3 3 3 3 4 4 5 6 7 9 10 11 13 14 15 16 16 16 16 16 16 15 15 14',
  '49 46 44 40 38 35 32 31 29 28 28 27 27 27 26 25 25 25 26 26 27 28 28 28 28 26 25 24 23 21 20 18 17 16 15 14 13 12 11 10 9 8 6 5 5 4 3 3 3 3 3 4 4 5 6 7 8 9 12 14 16 17 18 18 19 19 18 18 18 17 17 17 16',
  '46 43 41 37 35 33 30 29 28 27 27 27 26 26 25 24 24 24 25 26 27 27 27 27 27 25 24 23 22 21 19 18 16 15 14 13 12 11 10 9 8 7 5 4 4 3 3 3 3 3 4 4 5 6 7 8 10 11 15 17 18 20 20 21 20 20 20 19 19 19 18 18 18',
  '44 40 38 35 33 31 29 28 27 26 26 26 25 25 24 23 23 23 24 25 26 27 27 26 26 24 24 23 21 20 19 17 15 14 13 12 11 10 9 7 6 5 4 4 3 3 3 3 3 4 5 5 6 7 8 10 12 14 18 20 21 22 23 22 22 21 21 20 20 20 19 19 19',
  '41 38 35 32 31 29 27 26 25 25 24 24 24 24 23 22 22 23 24 25 26 26 26 25 25 24 23 22 20 19 18 16 14 13 12 11 10 9 8 6 5 4 3 3 3 3 3 4 4 5 6 6 7 9 10 12 15 17 21 23 24 24 24 24 23 22 22 21 21 21 21 20 20',
  '37 34 32 29 28 27 25 24 23 22 22 21 21 21 20 20 20 21 22 23 25 25 25 24 23 22 21 20 19 17 16 14 13 12 10 9 8 7 6 4 4 3 3 3 3 4 4 5 5 6 7 8 9 11 14 16 20 23 26 28 28 28 27 26 25 24 24 23 23 22 22 22 21',
  '34 31 30 27 26 25 23 22 22 20 20 19 19 19 18 18 18 20 21 22 23 24 24 23 22 21 20 19 17 16 15 13 11 10 9 8 6 5 5 4 3 3 3 3 4 4 5 6 6 7 8 9 11 14 17 20 24 27 30 30 30 30 29 28 27 26 25 24 24 23 23 23 22',
  '32 29 27 25 24 23 22 21 20 19 18 17 17 17 17 16 17 18 19 20 22 22 22 22 21 20 18 17 15 14 13 11 10 9 7 6 5 4 4 3 3 3 3 4 4 5 6 7 7 8 10 11 13 17 20 24 28 31 33 33 33 32 31 30 29 27 26 25 25 24 24 24 23',
  '29 27 25 23 22 21 20 19 18 17 16 16 15 15 15 15 15 16 17 18 19 20 20 20 19 18 17 15 13 12 11 9 8 7 6 5 4 4 3 3 3 4 4 5 5 6 7 8 9 10 12 14 16 21 25 28 32 34 36 36 35 34 33 32 30 29 28 26 26 25 25 25 24',
  '26 23 22 20 20 19 18 17 17 15 15 14 14 13 13 12 12 12 13 14 16 16 16 16 16 15 14 12 11 10 9 7 6 5 4 4 3 3 3 4 4 5 6 6 7 8 8 9 10 12 16 20 24 29 32 35 37 38 39 39 38 37 36 35 33 32 30 28 27 27 26 26 26',
  '23 21 20 19 18 18 17 16 15 14 14 13 13 12 12 11 11 11 11 12 13 14 14 14 13 12 12 11 9 8 8 6 5 5 4 3 3 3 3 4 5 6 6 7 8 8 9 10 12 15 20 24 28 34 36 38 40 40 40 40 40 38 37 36 35 33 32 30 29 28 28 27 27',
  '21 19 18 17 17 17 16 15 14 13 13 12 12 11 11 10 10 10 10 10 11 11 12 12 11 10 10 9 8 8 7 6 5 4 4 4 3 3 4 4 5 6 7 8 8 9 10 12 14 18 23 28 32 37 39 40 41 42 42 41 41 40 39 38 36 35 33 31 30 29 29 28 28',
  '19 17 16 15 15 15 15 14 13 12 12 12 11 11 10 10 9 9 9 9 10 10 10 10 10 9 9 8 8 7 7 6 5 4 4 4 4 4 4 5 6 7 8 8 9 10 11 14 17 21 27 31 35 39 40 41 42 43 43 42 42 41 40 39 37 36 35 33 32 31 30 30 29',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
// Recover a continuous hillside between rounded DEM cells.
const field=samples.map((row,j)=>row.map((val,i)=>{
  let count=0,sum=0;
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
    const y=samples[j+b]?.[i+a];
    if(y===undefined)continue;
    const w=(3-Math.abs(a))*(3-Math.abs(b));
    sum+=w*y;count+=w;
  }
  return sum/count;
}));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(field[j])*(1-v+j) + lerp(field[j+1])*(v-j);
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
    const tone=mix('4f7537','5d574f',clamp((slope-.18)*1.7));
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

const bedColor='786a59';

// Cross-channel and downstream distances in the falls' local frame.
function channel(x,z) {
  const theta=35*Math.PI/180;
  const s=x*Math.cos(theta)+z*Math.sin(theta);
  const u=z*Math.cos(theta)-x*Math.sin(theta);
  const w=8,span=34;
  const wander=clamp(Math.abs(s)/width*7)*cover(s,29,width*.18)*width*.07;
  const bank=Math.abs(u-wander);
  const pool=bell(s-span-width*.052,bank,width*.078,width*.092);
  let across=bank;
  let fall=0;
  fall=.44*clamp(s/span*5)+.56*clamp((s/span-.38)*1.61);
  const slope=clamp(-s/width)*.7-clamp((s-span)/width)*.53;
  const y=59-fall*46+slope*16.482;
  const flow=w*(.91+.22*cover(x,z,w*2))+pool*width*(s>span?.071:0);
  return {bank,across,s,span,flow,pool,y};
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*9.698,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.41;
  
  const q=channel(x,z);
  const spread=width*0.081;
  const b=clamp(1-(q.bank-q.flow)/spread);
  const profile=clamp(1-(q.across-q.flow)/spread);
  const water=q.y+Math.min(1.2,.001*width)*cover(x,z,.012*width);
  const bank=Math.max(q.y+.8,y);
  const lip=clamp(1.2-Math.abs(q.s)/width*6);
  const abrupt=clamp(1.67-q.bank/width*3.6)*lip;
  const ledge=water+(46*.043+.7)*(1+furrows*.52);
  y=(bank*abrupt+y*(1-abrupt))*(1-b)+b*(ledge*(1-profile)+water*profile);
  
  return y;
}

export function build(out,d){
  relief(out,d,-14,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(3))/120-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    
    const q=channel(x,z);
    const water=q.across<Math.max(q.flow,width/[33,74,127,182][d]);
    const rapids=clamp((q.s+width*.013)/(width*.009))*clamp((q.span+width*.047-q.s)/(width*.034));
    if(water){
      const foam=clamp(rapids*(.89+.25*fine)+q.pool*.19+slope*.32);
      return ['river',mix(mix('235859','63acac',band),mix('95cad0','f7ffff',.65+.46*fine),foam)];
    }
    col=mix(col,mix('4c453e','a09180',band),clamp(1.6-q.across/width*15)*.8);
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

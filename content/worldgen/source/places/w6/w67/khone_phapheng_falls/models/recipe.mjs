// Khone Phapheng Falls. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.265,0.55],
  "id": "khone_phapheng_falls",
  "title": "Khone Phapheng Falls",
  "anchor": [
    105.98666666666666,
    13.959722222222222
  ],
  "heading": 0,
  "elevation": 64,
  "groundCutout": {
    "outline": [
      [
        -1040.92,
        -893.62
      ],
      [
        1040.92,
        -893.62
      ],
      [
        1040.92,
        893.62
      ],
      [
        -1040.92,
        893.62
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -1040.92,
          -893.62
        ],
        [
          1040.92,
          -893.62
        ],
        [
          1040.92,
          893.62
        ],
        [
          -1040.92,
          893.62
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "A main reach of the Mekong’s broad Khone Phapheng cataracts and rocky islets.",
  "estimates": [
    "The channel, plunge pool, bank texture and flow are interpreted. The story drop is imposed on the coarse DEM. Stream width is enlarged where needed to maintain legibility at distance."
  ],
  "terrain": "Replace the 2120 × 1820 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {
      "url": "https://qualla.com/khone-phapheng-falls/",
      "license": "CC BY-SA 4.0",
      "facts": "Khone Phapheng Falls location and landscape context. A main reach of the Mekong’s broad Khone Phapheng cataracts and rocky islets.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13015/7549.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 1820 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13016/7549.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 1820 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13015/7550.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 1820 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13016/7550.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 1820 m centred at the model anchor, north up.",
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

const width = 2120, depth = 1820;
const samples = [
  '81 80 80 80 78 79 82 84 83 82 81 79 78 77 76 76 75 75 74 73 73 72 72 72 72 72 72 73 73 73 74 74 74 75 75 76 79 79 78 78 78 79 80 80 80 80 81 82 80 81 82 82 81 80 81 83 83 81 81 80 80 81 83 84 87 88 87 85 85 86 85 85 85',
  '79 78 78 78 77 78 81 83 84 83 81 79 78 78 78 76 72 75 74 73 73 72 72 72 72 72 72 73 73 73 73 74 74 74 75 75 79 80 79 79 79 78 78 79 81 80 80 81 81 81 81 80 80 80 81 83 83 82 83 82 81 82 83 83 85 88 87 86 86 86 86 83 82',
  '80 78 78 77 76 78 81 83 83 82 80 78 79 79 78 76 74 75 74 73 73 72 72 72 72 72 72 73 73 73 73 73 73 74 74 75 76 79 79 79 79 78 78 80 81 80 80 80 81 81 81 81 81 81 82 82 82 84 83 82 82 82 83 83 86 88 88 85 85 86 86 83 81',
  '80 78 77 76 76 79 81 83 83 83 81 80 81 79 76 77 77 75 74 73 72 72 72 72 72 72 73 73 73 73 73 73 73 73 74 74 75 76 77 78 79 78 78 78 79 79 78 79 80 81 83 83 83 82 81 81 81 82 82 81 82 82 83 85 87 88 87 85 85 86 86 84 83',
  '79 78 78 78 79 80 82 83 83 83 83 82 83 80 76 77 76 75 74 73 72 72 72 72 72 72 73 73 73 73 73 73 73 73 74 74 75 75 76 78 78 78 78 77 78 79 79 80 81 81 82 83 83 82 81 81 81 81 81 81 82 82 84 85 86 87 85 84 84 85 85 85 85',
  '81 79 79 81 83 83 83 83 83 84 84 83 83 81 77 76 75 75 74 73 72 72 72 72 72 72 73 73 73 73 73 73 73 73 73 74 75 74 76 77 77 77 78 78 78 79 79 81 82 81 81 82 82 81 81 81 80 79 80 81 82 82 83 83 84 84 82 81 82 83 84 85 86',
  '84 81 81 83 84 84 83 81 83 84 83 82 81 81 79 77 75 75 74 73 72 72 72 72 72 73 73 73 73 73 73 73 73 73 73 74 75 74 76 76 76 76 78 80 80 80 80 81 82 82 81 80 79 79 80 81 80 79 80 80 81 81 81 81 82 81 80 79 81 82 84 85 86',
  '84 82 82 83 85 85 82 82 83 84 82 81 81 80 80 78 76 75 74 73 73 72 72 72 72 73 73 73 73 73 73 73 73 73 73 74 75 75 76 76 76 76 78 81 81 80 81 81 81 81 80 79 79 78 79 80 81 80 80 81 81 81 81 81 81 81 80 79 81 82 84 85 85',
  '84 82 82 83 86 85 83 83 83 84 82 80 80 80 80 80 79 76 74 73 73 72 72 72 72 73 73 73 73 73 73 73 73 73 73 74 75 75 76 77 77 77 79 81 81 81 81 80 79 79 79 79 79 78 78 80 81 81 81 81 81 81 81 81 81 81 81 81 82 83 84 84 85',
  '82 80 82 83 86 86 85 84 83 82 82 82 81 80 81 81 81 78 74 73 73 73 73 73 73 73 73 73 73 73 73 73 73 73 73 74 75 75 76 78 78 79 80 82 82 80 79 78 79 79 79 79 79 78 78 81 81 80 81 81 81 81 81 81 82 82 82 83 83 84 84 84 82',
  '80 79 82 83 85 84 84 84 82 81 82 82 81 81 81 80 81 78 74 74 73 73 73 73 73 73 73 73 73 73 73 73 73 73 73 74 75 75 76 78 79 80 81 83 82 80 79 78 79 79 78 78 78 78 79 80 80 79 80 80 80 80 81 83 83 83 83 83 84 84 84 83 81',
  '80 80 82 83 84 83 83 83 82 81 81 81 81 81 80 79 80 78 75 74 74 73 73 73 73 73 73 73 73 73 73 73 73 73 73 74 75 75 76 78 79 80 81 83 83 81 78 78 79 79 78 77 78 78 79 80 79 79 80 80 80 80 81 83 84 83 83 83 84 84 84 83 81',
  '80 80 82 81 82 83 83 82 81 81 81 82 82 82 79 78 78 77 75 75 74 74 73 73 73 73 73 73 73 73 73 73 73 73 73 74 75 75 76 78 79 81 82 84 83 80 77 77 79 80 78 77 77 80 80 79 79 79 80 81 80 80 82 84 84 83 83 83 84 83 82 82 82',
  '80 81 81 81 82 84 84 81 79 80 81 83 84 83 82 80 78 78 75 75 75 74 74 74 73 73 73 73 73 73 73 72 73 73 73 74 75 75 76 78 79 79 81 82 81 78 75 75 78 79 78 77 78 80 80 80 80 80 80 81 80 80 82 83 83 83 83 83 84 83 81 81 81',
  '81 81 81 82 84 85 83 80 78 79 81 84 85 85 83 82 82 80 75 76 75 75 74 74 74 74 73 73 73 73 72 72 72 73 73 74 75 75 76 77 79 78 78 78 78 77 75 75 77 78 78 79 80 80 80 81 80 80 80 80 80 80 82 81 81 82 82 83 83 83 81 81 80',
  '81 81 82 83 85 86 83 79 78 78 81 84 85 86 84 84 83 82 76 76 75 75 75 74 74 74 73 73 73 73 72 72 72 72 73 74 75 75 76 77 78 77 77 77 77 77 76 76 77 78 79 79 80 79 80 80 80 79 80 80 81 81 81 81 80 81 82 84 84 84 82 81 80',
  '80 81 83 86 88 87 85 80 78 79 80 82 85 86 85 85 84 83 80 75 76 76 75 75 74 74 74 73 73 73 72 72 72 72 73 73 74 75 76 76 78 78 77 77 77 77 77 76 76 77 79 80 80 79 79 80 79 79 80 80 81 82 82 81 81 81 83 84 84 85 83 81 81',
  '80 82 85 88 89 89 87 80 78 80 80 82 85 87 87 86 84 82 80 77 77 76 75 75 74 74 74 73 73 73 72 72 72 72 72 73 74 75 76 76 78 78 78 77 77 76 76 76 76 76 78 79 79 79 79 81 81 80 81 81 82 82 82 82 84 83 83 84 85 85 83 81 80',
  '80 83 86 88 89 89 87 80 78 80 80 82 84 86 88 87 84 81 79 77 75 74 76 75 75 74 74 73 73 72 72 72 72 72 72 73 74 75 76 76 78 78 78 77 77 76 76 76 76 77 78 78 79 79 80 81 81 81 81 82 82 82 82 82 84 85 84 85 85 84 82 80 80',
  '81 83 84 85 87 88 88 84 81 80 82 82 82 85 88 89 86 82 78 77 79 78 76 75 75 74 74 73 73 72 72 72 72 72 72 73 74 75 75 76 77 78 77 78 78 78 77 76 76 77 79 79 80 80 80 81 82 82 81 81 83 83 82 83 85 86 86 84 84 85 82 81 80',
  '80 82 83 83 84 86 88 87 84 82 82 82 82 83 87 90 88 84 78 78 80 81 77 73 75 74 74 73 73 72 72 72 72 72 72 73 74 74 75 76 76 77 77 78 79 79 79 77 76 77 80 80 81 81 81 82 83 83 81 81 83 83 82 83 86 86 84 83 84 85 84 84 83',
  '81 83 83 82 82 84 86 87 84 82 82 82 81 83 87 89 87 84 78 77 79 80 78 76 73 74 74 73 73 72 72 72 72 72 72 73 73 74 75 75 76 77 78 79 80 80 81 80 78 78 79 80 80 81 81 82 83 83 82 82 83 83 82 82 85 84 83 82 83 83 85 86 85',
  '81 82 83 82 82 84 86 86 83 81 81 81 81 84 86 86 84 82 78 77 79 79 78 76 75 74 74 73 73 72 72 72 72 72 72 73 73 74 74 75 76 77 79 81 81 82 82 81 79 79 79 79 80 81 81 82 82 83 82 83 83 82 82 82 84 83 82 82 82 82 84 86 85',
  '79 80 81 82 84 87 88 85 83 81 80 81 82 83 84 82 81 79 77 78 80 79 79 76 75 74 74 73 73 73 72 72 72 72 72 72 73 73 74 75 75 78 79 81 81 82 82 82 80 79 79 79 79 81 81 82 83 85 84 83 82 81 81 81 82 82 82 81 81 80 82 84 83',
  '77 78 81 84 86 90 90 87 84 83 82 82 83 83 82 79 79 79 77 78 79 79 77 74 75 74 74 74 73 73 72 72 72 72 72 72 73 73 74 74 75 75 78 79 81 81 81 81 79 79 79 79 80 81 81 82 84 85 84 82 80 80 82 81 82 83 83 82 82 80 81 81 81',
  '76 79 82 85 88 90 90 88 86 85 85 85 84 83 80 77 78 79 78 77 78 77 75 73 75 75 74 74 73 73 73 72 72 72 72 72 73 73 73 74 74 75 77 79 80 80 80 80 79 79 80 80 80 81 82 83 84 85 84 82 81 83 84 84 84 84 84 83 82 80 80 80 80',
  '77 79 83 85 87 88 88 88 88 86 86 86 84 82 79 75 77 78 78 77 77 77 76 74 75 75 74 74 74 73 73 72 72 72 72 72 72 73 73 74 74 75 77 79 79 79 79 79 78 78 80 80 80 81 82 83 83 85 84 83 83 83 84 84 85 84 83 82 82 80 80 80 80',
  '78 78 82 85 85 85 86 88 87 87 87 86 84 81 77 73 75 78 79 79 78 77 77 77 75 75 75 74 74 73 73 72 72 72 71 72 72 72 73 73 74 74 77 78 79 78 78 78 77 78 80 80 81 82 83 83 83 85 84 84 82 82 82 83 84 83 81 80 81 81 81 81 81',
  '79 77 81 83 83 84 84 86 87 87 86 84 83 79 75 73 75 77 80 81 80 79 79 77 77 75 73 74 74 73 73 72 71 71 71 71 71 72 72 73 73 75 76 76 76 76 76 77 77 77 79 81 83 83 83 83 83 84 84 83 81 80 80 80 81 81 79 78 80 82 81 81 82',
  '81 79 82 83 82 82 83 85 87 87 85 83 81 77 74 73 75 77 80 82 81 80 79 77 78 77 74 74 73 73 72 72 71 71 71 71 71 71 72 72 73 73 75 75 74 74 75 77 77 77 79 81 83 83 83 83 83 84 84 83 82 81 79 79 81 80 78 78 79 81 80 79 80',
  '85 83 83 82 80 78 80 84 86 86 83 81 80 76 73 74 76 77 80 83 82 80 78 77 80 79 76 74 74 74 74 73 73 73 74 73 73 73 73 73 73 72 74 73 73 74 76 78 78 78 80 82 84 83 83 83 83 84 83 83 84 83 81 81 81 80 78 78 78 78 77 77 79',
  '90 89 85 81 77 75 76 81 84 84 83 82 81 76 74 75 77 77 80 83 82 79 78 78 81 80 76 74 73 73 72 68 66 69 71 70 69 69 68 69 71 73 74 74 74 75 77 80 80 80 81 83 85 84 84 84 85 84 84 84 85 84 83 83 83 82 80 79 78 76 75 76 78',
  '89 89 84 81 77 74 76 80 82 84 84 85 84 78 75 76 76 76 80 83 82 80 78 78 80 78 75 75 74 73 72 69 67 68 68 67 65 65 67 70 71 73 74 75 76 76 78 81 83 84 84 85 86 85 85 86 86 85 84 84 84 85 84 84 83 83 82 82 80 78 75 76 79',
  '88 87 85 82 77 74 76 80 82 84 84 86 84 79 77 76 76 76 80 82 82 80 78 78 79 76 75 75 74 73 73 72 71 69 68 67 64 65 68 71 72 73 74 76 77 78 79 82 85 86 85 86 86 85 86 87 87 85 84 84 84 84 84 84 84 84 83 83 82 79 76 77 79',
  '87 87 86 84 78 74 76 80 82 84 84 84 84 79 77 75 76 76 79 81 80 79 78 77 76 75 75 75 74 74 75 76 73 70 68 66 64 65 68 72 73 73 74 76 79 81 83 85 88 88 86 87 87 85 85 86 87 86 85 83 82 83 85 86 86 84 84 83 83 80 78 78 79',
  '88 87 86 84 79 75 75 80 82 83 83 83 83 79 76 75 75 76 78 79 79 78 76 76 74 74 74 75 74 74 74 75 74 70 67 65 64 66 68 71 71 72 73 75 78 81 84 87 88 87 86 86 87 84 84 86 87 87 86 83 82 82 86 88 86 84 84 83 83 82 79 78 78',
  '89 89 89 87 82 79 76 79 82 82 82 83 83 79 76 76 76 76 77 77 77 76 75 74 73 74 75 75 74 73 71 72 72 68 64 61 64 65 66 68 68 69 72 74 76 80 84 86 85 85 84 84 85 84 84 86 86 87 86 84 82 83 86 88 85 83 83 83 83 81 80 79 79',
  '89 90 90 88 84 80 77 78 81 82 82 82 82 79 76 76 77 77 76 76 76 75 74 74 73 75 77 76 74 72 69 70 69 66 61 59 62 63 64 65 65 68 71 74 76 81 84 85 85 85 83 82 84 84 84 85 85 87 86 86 84 84 86 86 84 83 82 83 82 81 80 80 79',
  '89 91 90 88 85 82 79 79 80 81 80 80 80 77 76 78 79 77 75 76 77 76 75 74 74 77 79 77 75 72 67 67 65 63 59 58 60 62 63 64 65 68 72 76 81 85 87 86 87 86 83 81 83 84 85 85 85 87 87 87 87 86 86 86 83 82 82 82 81 79 79 80 79',
  '89 90 89 87 84 83 82 82 81 79 79 79 79 76 77 80 81 78 75 77 80 79 77 76 76 77 78 76 74 71 67 65 64 60 58 58 58 60 63 64 66 71 75 80 84 87 88 89 90 89 86 84 82 83 85 85 85 86 88 89 88 88 88 87 83 82 82 81 79 79 79 80 81',
  '89 89 88 86 83 82 83 83 81 79 79 80 78 76 77 81 82 79 76 78 81 79 77 76 77 77 76 76 74 70 67 65 63 59 57 58 57 59 62 65 69 74 79 82 86 88 89 90 91 90 88 85 82 82 84 85 85 86 89 88 88 88 87 86 83 82 82 81 80 79 80 81 81',
  '86 86 86 85 83 82 83 83 82 80 80 80 78 76 77 79 80 79 77 79 79 78 76 76 77 77 76 75 74 71 68 66 62 58 56 57 58 57 60 66 73 80 84 86 87 89 89 90 93 92 90 88 84 83 83 85 85 87 87 87 87 87 87 85 83 83 83 82 81 80 81 80 79',
  '83 83 85 85 84 83 82 83 82 81 81 79 78 77 77 77 77 77 77 77 76 75 75 77 78 77 76 75 74 71 69 67 64 60 57 58 59 59 61 67 75 84 87 88 89 89 88 90 92 92 92 90 87 86 85 86 88 88 87 86 86 86 85 85 85 83 83 82 81 81 80 79 77',
  '81 80 82 85 85 83 82 82 82 82 81 79 78 78 77 76 76 77 76 75 74 75 76 78 78 77 76 76 75 72 69 67 65 62 59 58 59 60 62 68 77 85 87 88 89 89 88 89 90 92 93 91 90 90 88 88 89 90 88 87 87 86 83 84 85 84 83 82 81 80 80 79 77',
  '80 79 81 84 84 83 81 81 82 83 82 80 78 78 77 76 77 77 76 74 75 76 78 79 78 77 76 76 75 72 69 67 64 62 59 58 58 60 62 68 77 84 87 88 89 89 89 89 89 91 92 92 92 92 91 90 90 90 88 88 89 86 83 83 85 84 83 81 81 80 79 79 78',
  '81 81 80 81 82 81 80 80 82 84 86 84 81 79 78 78 79 79 77 76 76 77 78 80 78 77 76 76 76 73 70 68 64 61 58 59 58 59 62 67 76 82 86 88 88 88 87 87 89 89 90 92 94 95 94 92 91 90 90 91 90 86 83 82 82 82 81 82 81 81 80 78 78',
  '81 82 81 80 81 80 79 80 81 85 87 86 84 81 79 80 81 81 78 77 78 77 78 79 79 77 76 76 76 74 72 69 64 60 57 58 59 60 62 66 75 81 85 87 88 87 86 87 89 89 90 92 95 94 94 93 93 93 93 93 92 88 84 82 81 81 82 83 82 81 81 79 78',
  '81 82 82 81 80 80 79 79 80 83 85 86 85 82 81 81 80 79 77 79 79 79 78 79 79 78 76 75 75 75 73 68 64 60 58 59 61 63 63 67 72 81 86 87 86 85 85 87 90 91 91 93 95 93 93 94 94 94 94 94 93 89 86 82 81 81 83 83 82 81 82 80 78',
  '81 84 83 82 81 79 79 79 79 81 83 85 83 80 81 81 80 77 77 78 78 79 79 78 78 78 76 76 76 74 71 66 63 61 59 60 63 65 65 67 72 80 86 88 86 84 85 88 91 92 92 93 94 93 93 94 94 94 94 94 92 90 86 83 82 82 83 83 83 82 82 80 78',
  '84 85 84 83 80 79 79 80 80 80 81 83 81 77 78 80 78 76 76 76 76 77 77 77 76 76 77 77 76 74 69 65 63 61 61 61 63 67 69 70 73 79 84 88 87 85 86 89 90 92 92 93 94 93 93 93 92 92 93 93 92 90 87 84 83 84 86 86 85 84 81 79 78',
  '85 85 83 83 82 81 81 81 81 81 82 82 78 75 77 77 76 74 75 76 75 75 76 76 74 74 75 76 76 73 69 66 63 60 59 61 63 66 69 71 74 80 84 88 89 88 90 90 89 90 90 91 92 92 92 91 91 91 93 93 92 90 88 87 85 86 88 88 87 85 81 78 78',
  '85 84 82 83 84 83 82 81 80 80 82 82 78 75 76 77 74 74 76 77 76 75 76 75 73 73 75 76 75 72 69 67 63 59 58 60 63 67 70 71 76 83 86 89 91 91 91 90 88 88 89 90 90 92 92 91 90 91 93 93 92 91 89 88 87 87 88 88 88 84 81 79 78',
  '84 82 81 83 85 85 83 81 79 80 80 80 78 76 77 76 74 75 78 77 77 75 74 73 71 72 74 76 74 71 67 66 60 57 59 61 66 71 75 75 79 86 89 91 92 92 91 88 87 87 88 89 89 90 92 91 89 89 91 92 92 92 90 90 88 88 88 88 87 85 83 81 80',
  '83 82 82 84 86 86 85 83 80 79 80 80 79 78 77 75 73 75 77 77 77 74 72 70 69 70 72 75 74 71 65 61 58 57 60 65 70 78 80 80 81 87 89 90 91 91 89 87 88 88 87 87 89 90 90 90 88 88 89 90 91 91 90 90 90 89 90 89 88 87 86 84 81',
  '83 83 85 85 86 86 86 86 83 82 82 82 82 81 79 76 73 72 73 75 75 73 71 68 68 67 68 70 71 69 63 59 57 60 64 69 76 82 83 81 80 85 87 88 89 90 89 88 89 88 87 87 88 89 90 88 87 88 89 89 90 90 89 89 91 92 91 90 89 88 87 85 83',
  '83 84 85 86 86 85 86 87 86 84 84 84 83 83 80 77 74 71 71 73 73 72 71 69 67 66 66 67 69 66 61 58 57 60 65 71 78 82 82 80 79 83 86 86 88 89 90 89 89 89 87 87 88 89 89 87 87 88 89 89 89 90 89 89 91 93 92 90 89 87 87 86 84',
  '83 84 85 86 85 84 85 88 87 85 85 85 84 82 81 80 78 75 74 72 71 72 71 69 67 65 63 65 65 61 59 57 56 61 67 73 79 82 81 79 79 82 83 86 87 88 89 90 90 90 87 86 86 87 87 87 87 88 88 88 88 89 90 90 91 92 92 90 88 87 87 87 85',
  '82 84 86 86 85 85 85 88 87 85 84 83 82 82 81 81 81 81 79 74 72 73 72 69 68 65 61 63 63 61 59 58 59 66 71 76 80 82 81 80 80 82 83 85 86 86 88 91 91 90 88 86 85 85 87 87 87 87 87 87 87 87 89 90 90 89 89 88 88 87 88 88 85',
  '82 85 86 86 85 85 84 87 87 85 83 82 81 82 82 82 82 83 81 77 75 75 75 71 70 67 62 62 62 62 60 61 63 69 74 77 80 81 82 82 82 83 83 84 85 85 87 91 92 91 87 85 84 84 85 86 86 87 86 86 85 85 87 89 88 87 87 87 87 87 87 87 85',
  '82 85 87 86 86 86 84 85 86 84 83 82 82 83 83 83 85 84 81 79 78 78 78 76 75 70 64 61 60 62 61 62 66 71 74 77 79 80 80 82 84 85 85 85 86 85 87 93 92 90 87 84 83 83 83 84 86 86 86 85 83 83 85 86 86 84 84 84 85 85 85 85 83',
  '82 85 87 87 87 87 85 83 83 82 82 82 82 83 84 84 86 84 81 81 80 79 79 78 75 72 67 63 63 62 60 62 66 70 73 76 78 80 79 81 82 85 86 87 87 87 90 93 90 86 84 82 81 82 82 84 86 86 86 85 83 84 86 87 86 85 83 82 82 82 83 83 82',
  '81 83 86 88 89 88 85 82 82 82 82 82 82 82 85 85 84 82 80 81 81 80 77 75 72 69 67 67 65 61 58 63 69 71 73 75 78 78 78 78 80 85 87 87 88 90 92 91 88 84 81 80 81 82 83 85 87 86 85 84 85 86 88 88 87 86 83 81 81 81 82 83 83',
  '80 82 85 87 88 86 85 84 83 84 84 83 82 83 85 85 83 80 80 81 81 80 76 74 71 68 67 68 66 63 59 66 72 74 73 74 77 78 78 78 80 84 86 86 88 91 91 90 88 83 80 79 81 83 85 86 88 86 84 84 86 87 89 88 87 86 85 83 82 82 81 83 82',
  '80 81 82 84 85 84 84 85 85 86 86 85 83 85 86 86 83 81 81 81 82 80 77 74 71 68 66 66 68 63 61 68 75 75 73 73 76 78 79 79 80 82 83 83 85 87 87 87 85 82 80 81 83 85 88 88 88 86 85 84 86 88 88 87 86 86 87 86 84 82 80 80 81',
  '81 80 81 82 83 84 83 84 85 86 86 84 84 85 87 86 84 83 83 83 83 82 79 76 72 67 64 65 65 61 59 66 71 72 72 74 75 77 80 80 79 79 79 81 81 82 82 84 83 82 82 83 84 88 89 88 87 87 86 86 87 87 87 85 87 87 88 86 85 82 79 79 80',
  '82 80 81 83 83 84 83 82 83 84 84 83 83 84 86 87 85 85 86 84 84 84 81 78 74 69 65 64 65 63 61 62 65 68 72 75 76 77 79 80 78 76 77 77 77 78 80 82 82 83 83 85 86 87 88 87 86 86 86 86 86 85 84 84 86 87 88 86 84 82 79 80 81',
  '81 80 82 84 85 85 83 82 82 83 83 83 83 84 85 86 85 85 86 85 85 85 83 80 75 71 67 65 65 63 62 61 61 65 71 75 77 77 78 78 77 75 74 74 75 76 78 81 82 83 84 85 86 86 86 85 84 84 85 85 85 84 83 84 85 86 87 86 84 82 79 81 81',
  '78 79 82 85 86 85 84 84 83 83 84 85 84 83 84 85 85 85 86 87 87 87 86 85 80 77 72 69 66 62 59 61 60 62 68 73 77 78 76 75 73 71 71 72 73 73 75 79 82 83 84 86 85 84 83 83 82 83 84 83 84 84 83 83 83 84 86 87 86 83 80 81 80',
  '78 78 80 84 85 85 85 85 85 85 86 86 84 83 84 85 85 86 86 88 88 88 88 89 87 83 78 74 71 63 57 61 61 61 65 72 76 79 75 71 68 67 68 70 73 73 74 78 81 83 84 85 83 83 82 82 82 83 83 83 83 84 83 83 83 84 87 89 88 85 82 80 77',
  '79 79 80 83 84 84 85 85 85 85 86 86 83 82 84 85 86 87 87 88 88 88 89 89 87 85 81 77 74 68 60 62 62 59 63 70 76 77 75 68 65 66 67 69 72 74 74 78 81 83 83 83 82 83 83 82 83 83 81 82 83 84 84 84 83 84 87 89 89 86 84 81 76',
  '82 81 81 83 85 85 86 85 84 84 83 83 82 82 84 85 87 88 88 88 88 89 89 87 85 85 82 79 77 75 70 71 69 63 62 65 73 74 73 68 65 67 69 70 71 73 73 76 80 82 82 81 82 83 84 85 85 85 84 83 83 83 84 83 82 84 87 89 89 87 85 80 75',
  '85 84 84 85 86 86 86 84 83 82 82 81 81 82 84 85 86 87 88 89 89 89 88 86 84 84 82 80 79 80 79 78 75 69 64 62 70 72 72 72 69 70 72 72 72 73 72 75 79 82 83 82 83 84 86 87 88 89 88 86 85 84 84 83 82 84 87 89 89 87 83 78 74',
  '85 84 85 87 88 88 86 83 82 82 83 83 83 83 84 85 84 85 86 88 89 89 87 85 84 83 81 80 81 84 85 81 76 72 67 63 66 70 71 73 71 71 73 72 73 73 73 75 79 82 84 84 85 85 88 90 92 93 90 89 88 86 85 85 84 85 88 90 90 88 82 78 76',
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
    const tone=mix('757348','89775d',clamp((slope-.18)*1.7));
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

const bedColor='574948';

// Cross-channel and downstream distances in the falls' local frame.
function channel(x,z) {
  const theta=96*Math.PI/180;
  const s=x*Math.cos(theta)+z*Math.sin(theta);
  const u=z*Math.cos(theta)-x*Math.sin(theta);
  const w=198,span=133;
  const wander=clamp(Math.abs(s)/width*7)*cover(s,29,width*.18)*width*.07;
  const bank=Math.abs(u-wander);
  const pool=bell(s-span-width*.052,bank,width*.078,width*.092);
  let across=bank;
  let fall=0;
  for(let i=0;i<3;i++)fall+=clamp((s/span-i*.41)/.18)/3;
  const slope=clamp(-s/width)*.7-clamp((s-span)/width)*.53;
  const y=80-fall*21+slope*8.61;
  const flow=w*(.91+.22*cover(x,z,w*2))+pool*width*.088;
  return {bank,across,s,span,flow,pool,y};
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*2.73,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.37;
  
  const q=channel(x,z);
  const spread=width*0.081;
  const b=clamp(1-(q.bank-q.flow)/spread);
  const profile=clamp(1-(q.across-q.flow)/spread);
  const water=q.y+Math.min(1.2,.001*width)*cover(x,z,.012*width);
  const bank=Math.max(q.y+.8,y);
  const lip=clamp(1.2-Math.abs(q.s)/width*6);
  const abrupt=clamp(1.67-q.bank/width*3.6)*lip;
  const ledge=water+(21*.043+.7)*(1+furrows*.52);
  y=(bank*abrupt+y*(1-abrupt))*(1-b)+b*(ledge*(1-profile)+water*profile);
  if(q.across<q.flow)y+=Math.max(0,cover(x*2,z,107)-.38)*11;
  return y;
}

export function build(out,d){
  relief(out,d,42,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(56))/39-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('153f29','64913f',band);
    const cliff=mix('574948','b79f8a',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    
    const q=channel(x,z);
    const water=q.across<Math.max(q.flow,width/[28,56,105,162][d]);
    const rapids=clamp((q.s+width*.013)/(width*.009))*clamp((q.span+width*.047-q.s)/(width*.034));
    if(water&&cover(x*2,z,107)<.39){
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

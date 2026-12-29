// Montmorency Falls. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.998,0.55],
  "id": "montmorency_falls",
  "title": "Montmorency Falls",
  "anchor": [
    -71.14750000000001,
    46.89083333333333
  ],
  "heading": 0,
  "elevation": 78,
  "groundCutout": {
    "outline": [
      [
        -333.88,
        -382.98
      ],
      [
        333.88,
        -382.98
      ],
      [
        333.88,
        382.98
      ],
      [
        -333.88,
        382.98
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -333.88,
          -382.98
        ],
        [
          333.88,
          -382.98
        ],
        [
          333.88,
          382.98
        ],
        [
          -333.88,
          382.98
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The 83 m Montmorency cataract drops over a limestone rim beneath a pedestrian bridge.",
  "estimates": [
    "Approaches are tapered to estimated ground levels on either bank. Footbridge profile and construction details are schematic.",
    "The channel, plunge pool, bank texture and flow are interpreted. The story drop is imposed on the coarse DEM. Stream width is enlarged where needed to maintain legibility at distance."
  ],
  "terrain": "Replace the 680 × 780 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/46.89083333333333/-71.14750000000001","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Stream centreline feature 35184398685357 for approximate orientation of the main drop. Crossing direction from footpath 35184397952430.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/montmorency-falls/",
      "license": "CC BY-SA 4.0",
      "facts": "Montmorency Falls location and landscape context. The 83 m Montmorency cataract drops over a limestone rim beneath a pedestrian bridge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9907/11539.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 680 by 780 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9908/11539.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 680 by 780 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9907/11540.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 680 by 780 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9908/11540.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 680 by 780 m centred at the model anchor, north up.",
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

const width = 680, depth = 780;
const samples = [
  '111 110 109 107 105 103 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 102 102 102 102 103 103 103 104 104 104 105 105 105 105 105 106 106 106 105 105 105 105 106 107 107 107 107 107 106 106 106 105 106 106 105 105 104 104 104 104 103 103 104 104 104 103 103 103 103',
  '111 111 109 107 105 104 102 101 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 102 102 102 102 103 103 103 104 104 105 105 105 105 105 105 106 106 105 105 105 105 105 106 107 107 107 107 106 106 106 105 105 106 105 105 104 104 104 104 103 103 104 104 103 103 103 103 103',
  '111 111 110 109 107 105 103 102 102 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 102 102 102 102 102 103 103 104 104 104 104 104 104 105 105 105 105 105 105 105 105 106 106 106 106 106 106 106 105 105 105 105 104 104 104 104 104 103 103 103 103 103 103 103 103 103',
  '111 111 111 109 108 106 105 104 104 103 101 101 101 101 101 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 102 102 102 103 103 103 103 103 103 104 105 104 104 104 105 105 105 105 105 105 105 106 105 105 105 104 104 105 104 104 104 103 103 103 103 103 103 103 103 102 102 102',
  '111 111 110 110 109 108 107 107 106 104 104 104 103 102 102 101 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 101 101 102 102 103 103 103 103 103 103 104 104 104 104 104 105 105 105 105 105 105 105 105 105 105 104 104 104 104 103 103 103 103 103 103 103 103 103 102 102 102 102',
  '111 111 111 110 110 109 109 108 107 106 106 105 104 104 103 101 101 100 100 101 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 102 102 102 102 102 103 103 103 103 104 104 104 104 105 105 104 104 104 104 104 104 104 103 103 103 103 103 103 103 102 102 102 102 102 102 102 102',
  '111 111 111 111 110 110 110 109 108 108 108 107 106 105 104 102 102 101 101 101 101 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 101 102 102 102 102 103 103 103 104 104 104 104 105 105 104 104 104 104 104 104 104 103 103 103 103 103 103 102 102 102 102 102 102 102 102 102',
  '111 111 111 111 110 110 110 110 109 109 109 109 108 107 106 105 104 103 103 103 102 101 100 100 100 100 100 100 100 100 100 100 100 101 101 100 100 101 102 102 102 102 103 103 103 103 103 104 104 105 104 104 104 104 104 104 104 103 103 103 103 103 103 103 102 102 102 102 102 102 102 102 102',
  '112 111 111 111 110 110 110 110 110 110 110 110 109 109 108 107 107 105 104 104 103 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 102 102 102 103 103 103 103 104 104 104 104 103 103 103 103 103 103 103 102 102 102 102 102 102 102 102 102 102 102 102 101 101',
  '112 111 111 111 110 110 110 110 110 110 110 110 110 109 109 109 108 107 106 106 105 103 103 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 102 101 101 102 103 103 103 104 104 104 104 103 103 103 102 103 103 103 102 102 102 102 102 102 102 102 102 102 102 101 101 101',
  '112 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 109 109 109 108 107 105 105 104 103 101 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 102 102 102 102 103 103 103 103 103 103 103 102 102 102 102 102 102 102 102 102 101 101 101 101 101 101 101 101 101',
  '112 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 108 107 106 105 104 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 102 102 102 102 102 102 102 103 103 102 102 102 102 101 101 101 102 102 101 101 101 101 101 101 101 101 101 101',
  '112 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 108 108 107 106 104 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 102 102 102 102 102 102 102 103 102 102 102 102 102 101 101 101 101 102 101 101 101 101 101 101 101 101 101 101',
  '112 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 109 109 108 105 102 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 102 102 102 102 102 102 102 102 102 102 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 100',
  '111 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 108 106 103 101 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 102 102 102 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 100 100 100',
  '111 111 111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 107 104 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 102 102 102 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 101 100 100 100 100',
  '111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 107 105 103 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 101 101 101 100 100 100 100 100 100 100 100 100 101 101 100 100 100 100 100 100 100',
  '111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 107 105 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 101 101 100 99 100 100 100 100 100 100 100 100 101 101 100 100 100 100 100 100 100',
  '111 111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 107 105 103 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 101 101 101 101 101 100 99 99 99 100 100 100 100 100 100 100 101 101 100 100 100 100 100 100 100',
  '111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 109 109 109 108 107 105 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 98 96 96 97 98 99 100 100 100 100 100 100 100 100 100 100 100 100 100 100 99',
  '111 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 109 109 109 108 108 108 106 104 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 99 99 99 98 96 94 94 95 97 99 100 100 100 100 100 100 100 100 100 100 100 100 100 99 98',
  '111 110 110 110 110 110 110 110 110 110 110 110 110 109 109 109 109 109 109 108 108 108 107 107 107 105 103 101 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 99 98 98 96 93 91 91 93 95 98 99 100 100 100 100 100 100 100 100 100 100 100 100 99 99',
  '110 110 110 110 110 110 110 110 110 110 110 109 110 110 109 108 108 108 108 107 107 107 106 105 105 104 102 101 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 99 99 98 97 95 92 87 84 85 89 92 97 99 100 100 100 100 100 100 100 100 100 100 100 99 99 98',
  '110 110 110 110 110 110 110 110 110 110 110 109 109 109 108 108 108 108 107 107 107 106 105 104 104 103 102 101 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 99 98 97 95 93 88 83 79 80 86 91 96 99 100 100 100 100 100 100 100 100 100 100 99 98 98 98',
  '110 110 110 110 110 110 110 110 110 110 110 109 109 108 108 108 108 107 107 107 106 105 105 104 103 102 102 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 98 97 96 93 89 83 77 73 76 84 89 96 99 100 100 100 100 100 100 100 100 100 100 99 98 98 98',
  '110 110 110 110 110 110 110 110 110 110 110 109 108 108 108 107 106 106 106 106 105 105 105 104 103 101 101 100 100 99 99 99 99 99 99 100 100 100 100 100 100 100 100 100 100 99 98 96 94 90 84 77 70 67 71 81 88 96 99 100 100 100 100 100 100 100 100 100 100 99 98 97 97',
  '110 110 110 110 110 110 110 110 110 110 110 109 108 107 107 106 106 106 106 105 105 105 104 103 102 100 100 100 100 99 99 99 99 99 99 99 100 100 100 100 100 100 100 100 98 97 96 94 90 84 77 68 61 60 67 79 86 95 99 100 100 100 100 100 100 100 100 99 99 98 97 96 95',
  '110 110 110 110 110 110 110 110 110 110 109 108 107 106 106 106 106 106 105 104 104 103 103 102 102 100 99 99 99 99 98 98 98 98 98 98 99 99 100 100 100 100 100 98 97 95 92 90 85 78 70 61 55 57 66 78 86 94 99 100 100 100 100 100 100 100 99 99 98 97 96 96 94',
  '110 110 110 110 110 110 110 110 110 109 108 108 107 106 106 106 106 105 104 104 103 103 102 102 101 100 99 98 98 98 97 97 97 97 98 97 98 98 99 100 100 100 99 98 96 93 89 85 79 71 62 54 51 55 66 78 86 94 99 100 100 100 100 100 100 100 99 99 98 96 95 95 94',
  '110 110 110 110 110 109 109 109 109 109 109 108 107 106 106 106 105 104 104 104 103 102 101 101 100 100 99 98 97 96 96 97 96 96 96 96 96 97 98 99 99 99 98 96 93 88 82 78 70 61 52 47 47 54 66 79 86 94 99 100 100 100 100 100 100 99 99 98 97 95 94 94 93',
  '110 110 110 110 110 109 109 109 109 109 108 108 107 107 106 106 105 104 104 103 102 101 101 101 101 100 99 97 97 96 96 96 95 94 94 94 94 95 97 98 98 98 96 93 89 83 76 71 62 52 45 43 46 54 66 79 86 94 98 100 100 100 100 100 99 98 98 97 96 94 94 93 92',
  '110 110 110 110 110 109 109 109 109 108 108 107 107 107 107 106 105 104 104 103 102 102 101 101 100 100 99 97 97 96 95 94 94 93 93 93 93 94 95 97 97 96 94 90 84 77 69 63 53 44 39 39 45 55 67 78 85 93 98 99 100 100 100 99 98 98 97 96 94 94 93 92 91',
  '109 109 109 109 109 109 108 108 108 108 108 107 107 106 106 105 105 104 104 103 102 102 101 101 101 99 98 96 96 95 94 93 93 92 92 92 92 93 94 94 95 93 90 83 75 67 57 51 41 35 33 36 44 55 67 78 84 92 97 99 99 99 99 99 98 98 96 95 93 93 92 91 89',
  '108 108 108 108 108 109 109 108 107 107 107 107 106 106 106 105 104 104 103 102 102 101 101 101 101 99 98 96 95 94 93 92 91 90 91 90 90 90 92 93 92 89 83 75 66 57 48 41 32 28 29 35 44 54 66 77 83 90 95 98 99 99 98 98 98 97 95 94 93 92 91 90 89',
  '108 108 108 108 108 109 108 107 107 107 107 107 106 105 105 105 104 103 103 102 101 101 101 101 101 99 98 96 95 94 92 91 90 89 89 88 88 88 90 90 88 83 75 66 56 47 38 33 26 24 27 34 43 54 64 75 81 89 94 97 99 98 97 97 96 96 95 93 92 91 91 89 89',
  '108 108 108 108 107 107 107 107 107 107 106 106 106 106 105 105 104 103 103 102 101 101 100 100 100 100 98 97 96 93 91 90 88 86 85 84 84 83 84 83 78 71 62 52 42 33 26 23 19 20 25 34 43 53 62 72 79 87 93 96 97 97 96 96 94 94 94 92 91 90 90 89 88',
  '108 108 108 108 107 107 107 107 107 106 106 106 106 106 106 105 104 103 103 102 101 101 100 100 100 100 99 98 96 93 90 88 86 84 81 79 78 77 76 73 68 60 50 41 32 25 19 17 16 18 24 33 43 51 61 71 77 87 93 94 95 96 96 95 93 92 92 91 90 90 89 88 87',
  '108 108 108 108 107 106 107 107 106 105 105 106 106 105 104 104 104 104 103 102 101 101 100 100 100 100 99 98 96 93 90 87 84 80 77 74 71 69 67 62 56 48 39 30 24 19 16 14 15 18 24 33 42 50 59 69 76 86 92 94 95 95 95 94 93 92 91 90 90 89 88 87 87',
  '107 107 107 107 106 106 106 106 106 105 105 105 105 104 104 104 104 103 103 102 101 101 100 100 100 100 99 97 96 93 89 85 81 75 69 63 57 54 51 46 40 32 25 19 15 13 12 12 14 18 25 33 41 50 59 69 76 84 90 93 93 93 93 93 92 91 90 89 89 88 87 86 86',
  '106 107 107 106 106 106 106 105 105 105 105 104 105 104 104 104 103 102 102 102 101 101 101 100 100 100 99 97 95 92 89 85 79 71 62 54 47 43 39 35 30 23 18 14 11 11 11 11 14 19 26 33 41 50 59 69 75 83 89 92 92 92 92 92 91 90 89 89 88 87 86 85 85',
  '106 107 106 106 106 106 105 105 105 105 105 104 104 104 104 104 103 102 102 102 102 101 100 100 100 99 98 97 95 92 88 85 78 67 55 45 37 33 29 26 22 17 14 11 10 10 11 12 15 20 27 35 42 50 60 70 76 84 89 91 92 91 92 91 91 90 89 88 87 86 86 86 84',
  '105 105 105 105 105 105 105 105 104 104 104 104 103 103 103 103 103 102 102 101 101 101 100 100 99 98 97 96 94 91 87 82 73 60 46 34 25 21 19 17 15 14 12 11 10 10 12 14 17 23 30 37 45 52 61 71 77 84 88 90 91 91 90 91 90 89 87 87 87 86 85 85 84',
  '105 105 105 105 105 105 105 104 104 104 104 104 103 103 103 103 103 103 102 101 101 100 100 99 98 97 96 94 92 89 85 79 68 55 40 27 19 15 14 14 13 13 11 11 11 11 13 15 19 25 32 40 47 55 63 71 77 83 88 90 91 90 90 89 89 88 87 87 87 85 84 84 83',
  '105 105 105 105 105 105 104 104 104 104 104 104 103 103 103 103 103 102 102 101 100 99 99 99 98 96 94 92 90 86 80 72 61 47 33 21 14 11 11 12 13 12 11 11 11 12 14 16 21 27 34 42 50 57 64 72 77 83 88 90 90 89 89 88 88 88 87 86 85 85 83 83 83',
  '104 104 104 104 104 104 104 104 103 103 103 103 103 102 102 102 102 101 101 101 101 100 99 97 96 94 91 88 85 79 71 61 49 36 23 15 11 10 10 11 11 11 10 10 11 12 15 17 21 27 34 42 49 56 64 71 76 81 85 88 89 89 88 87 87 87 86 85 84 84 83 82 81',
  '104 104 104 104 104 104 103 103 103 103 103 103 103 102 102 102 102 101 101 101 101 100 99 97 94 92 89 84 80 73 63 53 41 29 19 13 10 10 10 10 11 11 10 10 11 12 15 17 20 25 32 40 47 54 61 68 72 78 83 87 88 88 87 87 87 87 86 85 84 83 82 82 80',
  '104 104 104 103 103 103 103 103 103 103 102 102 102 102 101 101 101 101 101 100 100 99 97 95 93 89 85 78 73 65 54 43 31 21 15 11 10 10 10 10 10 10 10 10 11 12 14 15 18 22 29 36 42 49 56 63 67 74 80 84 86 86 86 86 86 86 85 84 83 83 82 81 79',
  '104 104 103 103 103 102 103 103 102 102 102 102 102 101 101 101 101 101 101 100 99 98 96 94 91 86 80 72 66 56 44 33 23 16 12 11 10 10 10 10 10 10 10 10 11 11 12 14 16 19 24 31 37 44 50 57 62 69 76 81 83 84 85 85 84 84 84 83 83 83 82 80 79',
  '104 104 103 103 103 102 102 103 102 102 102 102 102 101 101 101 101 100 100 100 98 95 93 90 85 79 71 62 55 44 33 24 17 13 11 10 10 10 10 10 10 10 10 10 10 11 11 12 12 15 18 23 30 36 42 49 54 62 70 76 81 83 83 83 83 84 84 83 82 81 80 79 78',
  '103 103 103 103 102 102 102 102 102 101 101 101 101 101 101 101 100 99 99 98 96 93 90 85 79 72 63 53 46 35 25 18 14 11 10 10 10 10 10 10 10 10 10 10 10 11 11 11 11 12 15 19 24 30 36 42 48 56 64 71 77 81 82 82 82 83 83 82 82 81 79 78 77',
  '102 102 103 103 102 102 101 101 101 100 100 100 101 100 100 100 99 98 98 97 94 92 88 81 73 65 56 45 38 28 19 14 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 13 16 20 24 30 37 43 51 59 67 74 78 80 81 82 82 82 82 81 80 78 76 74',
  '102 102 102 102 102 101 101 101 101 100 100 100 100 99 99 99 99 98 96 95 94 90 84 75 66 56 46 36 29 21 15 12 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 13 15 19 24 31 37 45 53 63 71 76 80 81 81 81 81 81 79 78 76 74 72',
  '101 101 101 101 101 101 101 100 100 100 99 99 99 99 98 98 98 97 96 95 93 88 81 72 61 50 40 30 24 17 12 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 13 16 21 27 32 40 50 59 68 74 78 80 81 80 80 79 78 76 74 72 69',
  '101 101 101 101 101 101 100 100 100 99 99 99 99 98 98 98 97 96 95 94 92 87 79 69 57 46 36 27 21 15 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 12 14 18 24 29 37 46 56 66 73 77 79 80 79 78 78 76 73 72 69 66',
  '101 101 101 101 101 100 99 100 100 99 98 98 97 97 97 97 96 94 93 93 90 84 76 65 53 42 32 23 19 14 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 13 16 21 25 33 42 52 62 71 76 78 78 77 76 74 72 69 67 65 62',
  '100 100 100 100 100 99 99 99 99 98 98 97 96 96 96 96 95 94 92 91 88 82 73 62 51 40 30 21 17 13 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 12 14 19 22 30 39 49 59 68 74 76 76 75 74 71 68 66 64 61 59',
  '100 100 100 100 100 99 99 99 99 98 98 97 96 95 95 95 94 93 91 90 86 79 70 60 49 39 29 21 17 13 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 14 17 20 27 36 46 57 67 72 74 74 73 71 68 65 63 61 58 56',
  '99 99 99 99 99 98 98 98 98 98 97 96 95 94 94 94 93 92 90 87 81 74 65 57 47 37 27 19 15 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 12 15 18 24 33 44 54 63 68 70 69 68 66 63 60 58 56 54 52',
  '98 99 99 99 98 98 98 97 97 97 96 96 95 94 94 93 93 91 87 84 77 70 62 53 45 36 26 18 15 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 13 16 22 31 42 53 60 65 67 66 64 62 59 56 54 52 51 49',
  '98 99 99 98 98 98 97 96 97 96 96 96 95 94 93 93 92 89 85 81 74 67 60 51 43 35 26 18 15 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 12 15 21 29 39 50 58 62 63 62 60 58 55 52 51 50 48 47',
  '98 97 98 97 96 97 96 96 96 96 95 94 94 93 92 92 90 87 82 78 71 63 56 48 40 33 25 17 14 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 13 18 26 36 46 54 59 58 56 54 52 49 47 46 45 44 43',
  '97 97 97 96 96 97 97 95 95 95 95 94 94 93 91 91 89 86 80 76 69 61 54 47 39 32 24 17 14 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 12 16 23 33 43 51 55 55 52 50 47 45 43 42 41 41 40',
  '97 97 96 96 96 96 96 95 95 95 95 94 93 93 91 90 89 85 80 76 68 61 54 46 38 31 23 17 14 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 15 22 31 41 48 51 51 48 46 44 42 40 38 37 37 37',
  '96 96 95 95 95 95 94 94 94 94 93 93 93 93 91 90 89 85 79 75 69 61 53 46 38 30 22 16 14 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 13 19 26 35 42 44 43 41 39 38 35 34 33 33 33 32',
  '96 95 95 95 95 94 94 94 94 93 93 92 93 92 91 90 88 85 80 76 69 62 54 45 37 30 22 16 13 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 12 16 24 31 36 39 38 37 35 34 32 31 30 30 29 28',
  '96 95 94 95 95 94 94 94 94 93 92 91 91 91 90 90 89 86 80 76 69 62 54 45 37 30 22 17 14 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 11 14 20 26 30 33 33 32 31 30 29 28 27 26 25 24',
  '94 94 94 94 93 93 93 93 93 92 92 91 90 90 89 89 88 85 80 76 69 61 52 44 36 29 22 17 14 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 12 15 19 23 25 25 25 24 24 23 23 22 21 20 19',
  '94 93 94 94 93 93 92 92 92 92 92 91 90 89 89 88 86 84 80 75 68 59 51 44 36 29 22 17 15 12 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 9 9 9 10 11 12 16 19 20 20 20 20 20 20 19 18 17 17 16',
  '94 93 93 93 92 92 92 92 91 91 91 90 89 89 87 86 85 82 78 74 67 59 50 43 35 28 22 18 15 13 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 9 9 9 9 9 9 9 10 11 13 14 16 16 16 17 17 16 15 15 15 14 13',
  '93 92 92 92 91 91 92 91 90 90 90 89 88 88 87 86 84 81 76 73 65 57 49 42 35 29 23 18 16 14 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 9 9 9 9 9 9 9 9 9 9 9 9 10 11 12 12 13 13 13 13 13 13 12 12 11',
  '93 92 92 92 91 91 91 90 90 90 89 88 87 87 86 85 83 80 76 72 65 57 50 42 36 30 24 19 16 14 12 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 9 9 9 9 9 9 9 9 9 9 9 9 9 9 10 10 10 11 11 11 11 11 10 10 10',
  '93 92 92 91 91 91 90 89 89 89 88 87 87 86 85 84 83 80 75 72 65 59 51 43 37 31 25 20 17 14 12 12 11 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 9 9 9 9 9 9 9 9 9 9 9 9 9 8 9 10 10 9 9 9 9 9 10 10 9',
  '92 91 91 91 91 90 89 88 88 88 88 87 87 86 84 84 82 79 75 72 67 60 53 45 39 33 27 21 18 15 12 11 11 10 10 10 10 10 10 10 10 10 9 9 9 9 9 9 9 9 9 8 8 8 8 8 8 8 8 8 8 8 8 9 9 9 9 9 9 9 9 9 9',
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
  const n = [16,33,70,144][d];
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='ggdggg.d.......ggg....dgggggggggggg.gggggggggdgddg.dd.....g...gggggggggggggggggggggggggdggggdd........gg.ggdggggggggggggdgggggggggg..d....dd....dg.dgdgggggggggg.s..gggggggggd.....d...ddd.dddd.dggggggggg.ss..gggggggggdgg......dddgddd..gggggggggggdd..gd.ggg.g..........d..dd.d.ddggggdggggdggg..ggggg...........d....d...dddggggdgggggggggggggg...gggddd........ddddd.dggggggggggggg.gg...gggggggd.......dddddddddgggggggggg...gd...gggggggggdddggdddddd..d.dgggdggg.gggg...ggggggggggggd..dddggdd.ggddddgggggggg.gggggggggggggggg.....dggddddd.dd...g.gg..gg.ggggggggggggdggd....ggddddgddgd...ggd.ggg.ggggggggggggggggd....gggdggdggggdgg.gggggggggggggggggggdgdgd...ggdddgggggdgddgg.s.ggggggggggggggggggggg...gdgdgggggggdgggs..gggggggggggggddggg..g..ggggggggggggggg.s.s.gggggggdgd.ddddg.s.g..gggg.ggggggdggg.ss...ggggggggggggggg...g..gggg.ggggg.dggggs.gd.gdgggggdddgggdgg.gg..gggg.gggggddgggg..ddggdgdggdgdgdggggggggg...gddggggdddddgg..gg.gdgdggggdggd.g.ggggg..d.ddggggddddgggg.gg.gggdggdggd..dggggggggd.dgdgggdggddgggg.gg.gggggdggggddggggggggd..dd..ggggggggggggggggggggdddggd.gggggggg...ddddgggg.dggggggggd....g...ggg.gggggggg....dd.ggggggggggdd...gg.ggg...gg.gggggggg.......gggggggggg.....gggggg..dgg.ggggggggd.......ggggggggg.....ggggggss.gggggg.ggggg....d..ggggd.dd......gggggg.sggd.gg..ggdggg....ddggg..gg.......gggggggggg.sgg.dggggggd....ggg...gg.......gggggggggg..ggggggdgggg.dd.d...sddg........gggggggd...gggggggggggdd......d.d........ggggggggg...ggdgggggg.gggd..d..d..........gg.gg...ggggggggggggggggg.d.d.d...........s....gggggggggggggggggg..s.d...............gd.gggg.gggggggggggggg..s...d..............gggg..ggggggggggggggd.....sd.............gdg....gggggggggggg.ggg.g..d.............g.dg.gggggggggggggggggggg..d..................d.gggggggggggggg..ggg.g...............', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/1680)*size-.5,v=clamp(.5+z/1680)*size-.5;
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
    const tone=mix('4d633c','6c6153',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[100,433,2208,9544][d];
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
  const theta=54*Math.PI/180;
  const s=x*Math.cos(theta)+z*Math.sin(theta);
  const u=z*Math.cos(theta)-x*Math.sin(theta);
  const w=24,span=10;
  const wander=clamp(Math.abs(s)/width*7)*cover(s,29,width*.18)*width*.07;
  const bank=Math.abs(u-wander);
  const pool=bell(s-span-width*.052,bank,width*.078,width*.092);
  let across=bank;
  let fall=0;
  fall=clamp(s/span);
  const slope=clamp(-s/width)*.7-clamp((s-span)/width)*.53;
  const y=94-fall*83+slope*27.880000000000003;
  const flow=w*(.91+.22*cover(x,z,w*2))+pool*width*(s>span?.071:0);
  return {bank,across,s,span,flow,pool,y};
}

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

// Footbridge in the local frame of a straight section of trail.
function crossing(out,d,x,z,angle,y,length,w,h) {
  const c=Math.cos(angle),s=Math.sin(angle),l=length/2;
  const P=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  block(out,'rock',x,z,angle,[[y-1.14,l,w],[y,l,w]],'78654c');
  for(const k of [-1,1]){
    const [a,b]=P(k*l*.86,0);
    block(out,'rock',a,b,angle,[[y-h*2,2,2*w],[y-.7,2,1.6*w]],'706152');
    // Short stone approaches meet both banks above the DEM-smoothed shoreline.
    const run=length>80?34:45;
    const near=k*(l-.46),far=k*(l+run);
    const [fx,fz]=P(far,0);
    const land=ground(fx,fz,height(fx,fz))-site.elevation;
    const start=[[0,y-.07],[.08,y-.16],[1,Math.min(y-1.1,land-.43)]];
    const path=(k<0?start.reverse():start).map(([t,level])=>{
      const u=near+(far-near)*t;
      return [[-1.64*w,y-2*h+.12],[1.64*w,y-2*h+.12],[w+.25,level],[-w-.25,level]].map(([v,cy])=>{
        const [px,pz]=P(u,v);
        return [px,cy,pz];
      });
    });
    solid(out,'rock',path,(i,j)=>rgb(i===2?'967c5f':'796959'));
    if(!d)continue;
    for(const sign of [-1,1]){
      const [u,v]=P(k*l*.86,w*.89*sign);
      block(out,'rock',u,v,angle,[[y-.8,.39,.39],[y+h,.35,.35]],'5c584a');
    }
  }
  if(!d)return;
  for(const side of [-1,1]){
    const [a,b]=P(0,w*.89*side);
    block(out,'rock',a,b,angle,[[y+1.07,l,.106],[y+1.24,l,.106]],'6c5949');
    const n=[0,8,16,32][d],rings=[];
    for(let i=0;i<=n;i++){
      const f=2*i/n-1,offset=f*.86*l;
      const level=y+1.53+(h-1.53)*f*f;
      const [u,v]=P(offset,w*.89*side);
      if(!(i===0||i===n))block(out,'rock',u,v,angle,[[y-.26,.067,.067],[level,.067,.067]],'4c4339');
      rings.push([[-.1,-.1],[.1,-.1],[.1,.1],[-.1,.1]].map(([z,y])=>[u-s*z,level+y,v+c*z]));
    }
    solid(out,'rock',rings,'49483f');
  }
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*9.672,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*2.38;
  
  const q=channel(x,z);
  const spread=width*0.081;
  const b=clamp(1-(q.bank-q.flow)/spread);
  const profile=clamp(1-(q.across-q.flow)/spread);
  const water=q.y+Math.min(1.2,.001*width)*cover(x,z,.012*width);
  const bank=Math.max(q.y+.8,y);
  const lip=clamp(1.2-Math.abs(q.s)/width*6);
  const abrupt=clamp(1.67-q.bank/width*3.6)*lip;
  const ledge=water+(83*.043+.7)*(1+furrows*.52);
  y=(bank*abrupt+y*(1-abrupt))*(1-b)+b*(ledge*(1-profile)+water*profile);
  
  if(q.s<0&&q.bank<61)y=Math.min(95,y);
  return y;
}

export function build(out,d){
  relief(out,d,-15,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(8))/104-.5);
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
  crossing(out,d,-10,-13,-.63,101-site.elevation,116,2,12);
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

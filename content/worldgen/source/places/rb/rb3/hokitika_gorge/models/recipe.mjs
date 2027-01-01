// Hokitika Gorge. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.45,0.7],
  "id": "hokitika_gorge",
  "title": "Hokitika Gorge",
  "anchor": [
    171.018891,
    -42.955527
  ],
  "heading": 0,
  "elevation": 81,
  "groundCutout": {
    "outline": [
      [
        -500.82,
        -456.63
      ],
      [
        500.82,
        -456.63
      ],
      [
        500.82,
        456.63
      ],
      [
        -500.82,
        456.63
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -500.82,
          -456.63
        ],
        [
          500.82,
          -456.63
        ],
        [
          500.82,
          456.63
        ],
        [
          -500.82,
          456.63
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The glacial blue Hokitika River cuts a granite gorge beneath a narrow suspension footbridge.",
  "estimates": [
    "Approaches are tapered to estimated ground levels on either bank. Footbridge profile and construction details are schematic.",
    "Channel and local slopes estimated between elevation controls. The watercourse follows the sampled stream segments with extensions into the terrain edge. Channel width enlarged for distant tiers."
  ],
  "terrain": "Replace the 1020 × 930 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/-42.955527/171.018891","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"River course adapted from feature 35184416502108. Footbridge endpoints from trail feature 35184416509404.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/hokitika-gorge/",
      "license": "CC BY-SA 4.0",
      "facts": "Hokitika Gorge location and landscape context. The glacial blue Hokitika River cuts a granite gorge beneath a narrow suspension footbridge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31949/20721.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31950/20721.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31951/20721.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31949/20722.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31950/20722.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/31951/20722.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1020 by 930 m centred at the model anchor, north up.",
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
  }
};

const width = 1020, depth = 930;
const samples = [
  '101 99 99 98 97 96 96 95 94 94 93 92 92 91 90 90 89 88 87 87 86 85 85 84 83 83 82 81 81 80 80 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 75 75 75 75 75 75 75 75 74 74 74 74',
  '102 100 99 98 98 97 96 96 95 94 94 93 92 91 91 90 89 89 88 87 87 86 85 85 84 83 82 82 81 81 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75 74 74 74',
  '103 101 100 99 98 98 97 96 95 95 94 93 93 92 91 90 90 89 88 88 87 86 86 85 84 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 75 75 75 75 75 75 75 75 74 74',
  '105 103 101 100 99 98 97 97 96 95 95 94 93 92 92 91 90 89 89 88 87 87 86 85 85 84 83 82 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 75 75 75 75 75 75 75 74 74',
  '106 104 102 101 100 99 98 97 97 96 95 94 94 93 92 91 91 90 89 89 88 87 87 86 85 84 84 83 82 81 81 80 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75 74',
  '107 105 103 102 100 99 99 98 97 96 95 95 94 93 93 92 91 90 90 89 88 88 87 86 85 85 84 83 82 82 81 81 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75 75',
  '108 106 104 103 101 100 99 98 97 97 96 95 94 94 93 92 92 91 90 89 89 88 87 86 86 85 84 83 83 82 81 81 80 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '109 107 105 104 102 101 100 99 98 97 96 96 95 94 93 93 92 91 90 90 89 88 87 87 86 85 84 84 83 82 82 81 80 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '110 108 106 105 103 102 100 99 98 98 97 96 95 95 94 93 92 91 91 90 89 89 88 87 86 86 85 84 83 83 82 81 81 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '111 109 107 105 104 102 101 100 99 98 97 96 96 95 94 93 93 92 91 90 89 89 88 87 87 86 85 84 84 83 82 81 81 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '111 110 108 106 104 103 101 100 99 98 97 97 96 95 94 94 93 92 91 90 90 89 88 88 87 86 85 85 84 83 82 82 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '112 110 108 107 105 103 102 101 100 99 98 97 96 95 95 94 93 92 91 91 90 89 89 88 87 86 86 85 84 83 83 82 81 81 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '112 110 109 107 105 104 102 101 100 99 98 97 96 96 95 94 93 92 92 91 90 89 89 88 87 87 86 85 84 83 83 82 81 81 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '112 111 109 108 106 104 103 102 100 99 98 98 97 96 95 94 94 93 92 91 90 90 89 88 87 87 86 85 84 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '113 111 110 108 106 105 103 102 101 100 99 98 97 96 95 94 94 93 92 91 90 90 89 88 88 87 86 85 85 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 75 75 75 75 75 75 75',
  '113 111 110 108 107 105 104 102 101 100 99 98 97 96 95 95 94 93 92 91 91 90 89 88 88 87 86 86 85 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 75 75 75 75 75 75',
  '113 112 110 109 107 106 104 103 102 100 99 98 97 96 96 95 94 93 92 91 91 90 89 88 88 87 86 86 85 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 75 75 75 75 75',
  '113 112 110 109 108 106 105 103 102 101 100 99 98 97 96 95 94 93 92 91 90 90 89 88 88 87 86 86 85 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76 75 75 75',
  '113 112 111 109 108 106 105 104 102 101 100 99 98 97 96 95 94 93 92 91 90 90 89 88 88 87 86 85 85 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76 76 75 75',
  '114 112 111 110 108 107 105 104 103 101 100 99 98 97 96 94 93 92 91 91 90 89 89 88 87 87 86 85 84 84 83 82 81 81 80 80 80 79 79 79 79 79 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76 76 76',
  '114 113 111 110 109 107 106 104 103 102 101 99 98 97 95 94 93 92 91 90 90 89 88 88 87 86 86 85 84 83 83 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76 76 76',
  '115 113 112 110 109 107 106 105 103 102 101 100 98 97 95 94 92 91 90 90 89 88 88 87 87 86 85 85 84 83 83 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76 76',
  '115 113 112 111 109 108 106 105 104 102 101 100 98 96 95 93 92 90 89 89 88 88 87 87 86 86 85 84 84 83 82 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76 76 76 76',
  '115 114 112 111 109 108 106 105 104 103 101 100 98 96 94 92 90 89 88 88 87 87 86 86 85 85 84 84 83 83 82 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 77 77 77 76 76 76 76 76 76 76 76 76 76',
  '116 114 113 111 109 108 107 105 104 103 101 99 97 95 93 90 89 87 86 86 86 86 85 85 84 84 84 83 83 83 82 82 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 76 76 76 76',
  '116 114 113 111 110 108 107 105 104 103 101 99 97 94 92 89 87 86 85 85 85 85 84 84 84 83 83 83 83 82 82 81 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77',
  '116 115 113 111 110 108 106 105 104 102 101 99 96 93 90 87 85 84 84 84 83 83 83 83 83 83 82 82 82 82 82 81 81 81 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77',
  '117 115 113 111 110 108 106 105 103 102 100 98 95 91 88 86 84 83 82 82 82 82 82 82 82 82 82 82 82 81 81 81 81 80 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77 77',
  '117 115 113 111 109 107 106 104 103 101 99 97 93 90 87 84 83 82 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 80 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 77 77 77 77 77 77 77 77 77 77 77',
  '118 116 114 111 109 107 105 103 102 100 98 95 91 87 85 83 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 80 80 80 80 80 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 77 77 77 77 78 78 78 78',
  '118 116 113 111 109 107 104 103 101 98 96 92 88 85 83 82 81 80 80 80 80 80 80 80 80 81 81 81 81 81 81 81 81 80 80 80 80 80 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78',
  '117 115 113 110 108 106 104 101 99 96 93 89 86 83 82 81 80 80 80 80 80 80 80 80 80 80 80 81 81 81 81 81 80 80 80 80 80 80 79 79 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78',
  '117 114 112 110 107 105 103 100 98 95 91 87 84 82 81 81 80 80 80 80 80 80 80 80 80 80 80 81 81 81 81 81 80 80 80 80 80 80 80 79 79 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78',
  '115 112 110 108 106 103 101 98 95 92 88 85 82 81 81 80 80 81 81 80 80 80 80 80 80 80 80 80 81 81 81 81 80 80 80 80 80 80 80 80 80 79 79 79 79 79 79 79 79 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 78 79 79 79',
  '112 110 108 106 103 101 99 96 93 89 86 83 81 81 81 81 81 81 81 81 81 81 80 80 80 80 80 80 81 81 81 80 80 80 80 80 80 80 80 80 80 80 80 79 79 79 79 79 79 79 79 79 78 78 78 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79',
  '110 108 106 104 102 99 97 94 91 87 84 82 81 81 81 82 82 83 83 82 82 81 80 80 80 80 80 80 81 81 81 81 81 80 80 80 80 80 80 80 80 80 80 80 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79',
  '108 105 103 101 99 97 94 91 88 85 83 81 81 81 82 84 85 86 86 85 83 82 81 80 80 80 80 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 80 80 80 80 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79',
  '108 104 101 98 96 94 92 89 86 84 82 81 81 82 84 88 90 91 90 88 85 83 81 81 80 80 81 81 81 81 81 82 82 82 83 83 83 83 83 83 82 82 81 81 80 80 80 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 80 80 80 80 80 80 80 80',
  '107 103 99 96 94 92 90 87 85 83 81 81 81 83 87 91 94 95 93 90 86 83 82 81 80 81 81 81 82 83 83 83 84 84 85 84 84 84 84 84 83 83 82 81 81 80 80 80 79 79 79 79 79 79 79 79 79 79 79 79 79 79 79 80 80 80 80 80 80 80 80 80 80',
  '106 102 98 95 92 90 87 85 83 82 81 81 82 86 91 96 98 98 96 92 88 85 82 81 81 81 82 84 86 88 89 89 90 90 89 88 87 87 87 86 85 84 83 82 82 81 80 80 80 79 79 79 79 79 79 79 79 79 79 79 79 80 80 80 80 80 80 80 80 80 81 81 81',
  '104 100 96 93 90 88 85 84 82 81 81 82 85 90 95 98 100 99 97 93 89 85 83 81 81 82 84 89 93 96 97 97 97 96 93 92 91 90 89 88 87 86 85 84 83 82 81 80 80 80 79 79 79 79 79 79 79 79 79 79 80 80 80 80 80 80 81 81 81 81 81 81 81',
  '102 98 94 91 89 86 84 83 81 81 81 83 87 93 98 100 100 99 97 94 90 86 83 81 82 84 88 93 98 101 102 102 101 99 96 94 93 92 91 90 89 88 86 85 83 82 81 81 80 80 80 79 79 79 79 79 79 79 79 79 80 80 80 80 80 81 81 81 81 81 81 81 82',
  '98 95 92 89 87 85 83 82 81 81 81 84 90 96 99 100 100 99 97 93 90 86 84 83 85 89 94 99 104 106 107 107 106 103 100 97 96 95 93 92 91 89 88 86 85 83 82 81 80 80 80 79 79 79 79 79 79 79 79 80 80 80 80 81 81 81 81 81 82 82 82 82 82',
  '95 92 90 87 85 83 82 81 81 81 82 86 92 98 100 101 100 98 96 93 90 87 85 86 90 95 101 105 108 110 111 111 109 106 103 101 99 97 95 94 92 90 89 87 86 84 83 82 81 80 80 80 79 79 79 79 79 79 80 80 80 80 80 81 81 81 82 82 82 82 82 83 83',
  '92 90 87 85 83 82 81 81 81 81 83 88 94 99 101 101 100 98 96 93 91 89 89 90 94 100 105 110 113 115 115 114 112 109 106 104 101 98 96 94 92 91 89 88 86 84 83 82 81 80 80 80 80 79 79 79 80 80 80 80 80 80 81 81 81 82 82 82 83 83 83 83 83',
  '90 88 86 84 82 81 81 80 81 82 84 89 95 99 101 101 100 98 96 94 92 91 92 93 97 102 108 113 116 118 118 117 114 111 108 105 101 98 96 94 92 91 89 87 86 84 83 82 81 80 80 80 80 80 80 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 83 83 84',
  '87 86 84 82 81 81 80 80 81 83 86 91 97 100 101 102 101 99 97 95 95 95 96 97 101 106 112 117 121 122 122 120 117 113 108 104 100 97 95 93 92 90 88 87 85 84 82 81 81 80 80 80 80 80 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 83 84 84 84',
  '85 84 82 81 81 80 80 81 82 84 88 93 98 101 102 102 101 100 99 98 98 98 100 102 105 111 116 121 125 126 125 122 119 114 109 104 100 97 95 93 91 89 88 86 84 83 82 81 80 80 80 80 80 80 80 80 80 80 80 80 81 81 81 81 82 82 83 83 83 84 84 84 85',
  '83 82 81 81 80 80 80 81 82 85 89 94 98 101 102 102 102 101 100 100 100 101 103 105 109 114 120 125 128 129 127 123 120 115 110 105 101 97 95 93 91 89 87 85 84 82 81 81 80 80 80 80 80 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 84 84 84 85 85',
  '81 81 81 80 80 80 81 82 84 87 91 95 99 101 103 103 103 102 103 103 104 105 107 109 113 118 123 128 132 131 128 124 121 116 111 106 102 98 95 93 91 89 87 85 83 82 81 80 80 80 80 80 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 84 84 84 85 85 85',
  '81 80 80 80 80 81 81 83 85 89 93 97 100 102 103 104 104 104 105 106 107 108 110 113 117 121 127 131 134 132 129 125 122 117 112 107 103 99 96 93 91 89 87 85 83 82 81 80 80 80 80 80 80 80 80 80 80 80 81 81 81 81 82 82 83 83 83 84 84 85 85 85 86',
  '80 80 80 80 80 81 82 84 86 90 94 98 100 102 103 104 104 105 106 108 109 111 113 116 119 123 128 132 134 132 129 126 122 118 113 108 104 99 96 93 91 89 87 85 83 82 81 80 80 80 80 80 80 80 80 80 80 81 81 81 81 82 82 82 83 83 84 84 85 85 85 86 86',
  '80 80 80 80 81 81 83 85 88 92 95 98 101 103 104 105 105 107 108 110 112 114 116 118 121 125 129 132 131 130 128 126 123 119 114 109 104 99 96 93 91 89 86 84 83 81 81 80 80 80 80 80 80 80 80 80 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 86',
  '80 80 80 80 81 82 84 87 90 93 96 99 101 103 104 105 107 108 110 112 114 116 118 120 123 126 128 130 129 128 126 124 121 117 113 108 103 99 96 93 90 88 86 84 82 81 81 80 80 80 80 80 80 80 80 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 86 87',
  '80 80 80 81 81 83 85 88 91 94 97 100 102 103 105 106 107 109 111 113 115 117 119 122 124 126 128 128 127 126 124 122 119 115 111 106 102 98 95 92 90 88 85 83 82 81 80 80 80 80 80 80 80 80 80 81 81 81 82 82 82 82 83 83 84 84 84 85 85 86 86 87 87',
  '80 80 80 81 82 84 86 89 92 95 98 100 102 104 105 107 108 111 113 115 117 119 121 122 124 126 126 125 124 123 121 118 115 112 108 104 101 97 94 92 89 87 85 83 82 81 80 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 83 84 84 84 85 85 86 86 87 87 87',
  '80 80 81 82 83 85 87 90 93 96 98 100 102 104 105 107 109 111 114 116 118 120 121 122 123 123 123 122 121 119 117 114 111 108 105 102 99 96 94 91 89 86 84 83 81 81 80 80 80 80 80 80 80 81 81 81 82 82 82 83 83 83 83 84 84 85 85 86 86 86 87 87 88',
  '80 81 81 82 84 86 88 91 93 96 98 101 102 104 106 107 109 112 114 116 118 120 120 121 121 120 119 118 116 114 112 109 106 104 102 100 98 95 93 90 88 86 84 82 81 81 80 80 80 80 80 80 81 81 81 81 82 82 83 83 83 83 84 84 85 85 85 86 86 87 87 88 88',
  '80 81 82 83 84 86 89 91 94 96 99 101 102 104 106 108 110 112 114 116 118 119 119 119 119 118 116 114 112 110 108 105 103 102 100 98 97 94 92 90 88 86 84 82 81 81 80 80 80 80 80 81 81 81 81 82 82 82 83 83 83 84 84 84 85 85 86 86 87 87 87 88 88',
  '80 81 82 83 85 87 90 92 94 97 99 101 102 104 106 108 110 112 114 116 117 117 117 116 115 114 112 109 107 105 103 102 101 99 98 97 95 93 91 89 87 85 84 82 81 81 80 80 80 80 81 81 81 81 82 82 82 83 83 83 84 84 84 85 85 86 86 86 87 87 88 88 89',
  '81 81 82 84 86 88 90 92 95 97 99 101 102 104 106 108 109 112 113 115 115 115 114 113 111 109 107 105 103 102 101 100 99 98 97 96 94 92 91 89 87 85 84 82 81 81 80 80 80 80 81 81 81 81 82 82 83 83 83 84 84 84 85 85 86 86 86 87 87 88 88 88 89',
  '81 82 83 84 86 88 90 93 95 97 99 101 102 104 106 107 109 111 113 114 114 113 112 110 109 106 104 102 101 100 99 98 98 97 96 95 94 92 90 88 87 85 84 82 81 81 80 80 80 81 81 81 81 82 82 82 83 83 84 84 84 85 85 85 86 86 87 87 87 88 88 89 89',
  '82 82 83 85 87 89 91 93 95 97 99 101 102 104 105 107 109 110 111 112 112 111 109 107 105 103 102 100 99 99 98 97 97 96 95 94 93 91 90 88 86 85 84 82 81 81 80 80 80 81 81 81 81 82 82 83 83 83 84 84 85 85 85 86 86 86 87 87 88 88 89 89 89',
  '82 83 84 85 87 89 91 93 95 97 99 100 102 103 105 106 107 109 110 110 110 109 107 105 103 101 100 99 98 98 97 96 96 95 94 93 92 90 89 88 86 85 84 82 81 81 80 80 81 81 81 81 82 82 82 83 83 84 84 84 85 85 86 86 86 87 87 88 88 88 89 89 90',
  '83 84 85 86 87 89 91 93 95 97 99 100 102 103 104 105 107 108 109 109 108 107 105 103 102 100 99 98 98 97 96 96 95 94 93 92 91 90 89 87 86 85 83 82 81 81 81 81 81 81 81 81 82 82 82 83 83 84 84 85 85 85 86 86 87 87 87 88 88 89 89 89 90',
  '83 84 85 86 88 89 91 93 95 96 98 99 101 102 103 104 105 107 107 107 106 105 103 102 100 99 98 98 97 96 96 95 94 94 93 92 91 89 88 87 86 84 83 82 81 81 81 81 81 81 81 82 82 82 83 83 84 84 84 85 85 86 86 86 87 87 88 88 88 89 89 90 90',
  '83 84 85 86 88 89 90 92 94 96 97 98 100 101 102 103 104 105 106 106 105 103 102 101 99 99 98 97 97 96 95 95 94 93 92 91 90 89 87 86 85 84 83 82 81 81 81 81 81 81 81 82 82 82 83 83 84 84 85 85 85 86 86 87 87 88 88 88 89 89 90 90 90',
  '83 84 85 86 87 88 90 91 93 94 96 97 98 99 100 101 102 103 104 104 103 102 101 100 99 98 97 97 96 95 95 94 93 92 92 91 90 88 87 86 85 84 83 82 81 81 81 81 81 81 81 82 82 82 83 83 84 84 85 85 86 86 87 87 87 88 88 89 89 89 90 90 91',
  '83 84 85 86 87 88 89 90 92 93 95 96 97 98 99 100 101 102 103 103 102 101 100 99 98 98 97 96 96 95 94 94 93 92 91 90 89 88 87 85 84 83 82 81 81 81 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 87 87 87 88 88 89 89 90 90 90 91',
  '83 84 84 85 86 86 88 89 91 92 93 94 96 97 98 99 100 101 101 101 101 100 99 99 98 97 97 96 95 95 94 93 92 92 91 90 89 87 86 85 84 83 82 81 81 81 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 87 87 88 88 88 89 89 90 90 91 91',
  '82 83 83 84 84 85 86 88 89 90 92 93 94 95 97 98 99 99 100 100 100 99 99 98 98 97 96 96 95 94 93 93 92 91 90 89 88 87 86 84 83 82 82 81 81 81 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 87 87 88 88 89 89 89 90 90 91 91',
  '82 82 82 83 83 84 85 87 88 89 91 92 93 95 96 97 98 99 99 99 99 99 98 98 97 97 96 95 95 94 93 92 92 91 90 89 88 86 85 84 83 82 81 81 81 81 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 87 87 88 88 89 89 89 90 90 91 91',
  '81 81 81 82 82 83 84 85 87 88 89 91 92 93 95 96 97 98 98 98 99 98 98 98 97 97 96 95 95 94 93 92 91 90 89 89 88 86 85 84 83 82 81 81 81 81 81 81 81 81 82 82 82 83 83 83 84 84 85 85 86 86 87 87 88 88 89 89 90 90 90 91 91',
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
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('385b36','827e76',clamp((slope-.18)*1.7));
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

const bedColor='665d57';

// Exact nearest segment in metres, retaining the fraction along the line.
function reach(x,z,route){
  let dist=1e20,along=0;
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,e]=route[i];
    const dx=c-a,dz=e-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
    const u=x-a-dx*t,v=z-b-dz*t,r=u*u+v*v;
    if(r<dist){dist=r;along=(i-1+t)/(route.length-1);}
  }
  return [Math.sqrt(dist),along];
}

const thread=[[-570,276],[-479,208],[-415,174],[-363,124],[-332,86],[-318,41],[-275,-20],[-249,-27],[-222,-27],[-140,22],[-112,30],[-96,26],[14,-41],[61,-154],[77,-344],[70,-510]];
function banks(x,z){
  const [dist,t]=reach(x,z,thread);
  const width=18*(1+cover(x,z,54)*.21);
  const level=73.4+t*(2);
  return {dist,width,level};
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
  const furrows=cover(x+width*13.312,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*2.1;
  
  const b=banks(x,z),edge=clamp(1-(b.dist-b.width)/24);
  const bankHeight=b.level+6*(1-edge);
  y+=(bankHeight-y)*edge;
  if(b.dist<=b.width)y=b.level;
  
  return y;
}

export function build(out,d){
  relief(out,d,28.400000000000006,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(74))/60-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('203c33','5d7950',band);
    const cliff=mix('665d57','b4a998',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    
    const q=banks(x,z);
    const span=Math.max(q.width,width/[32,67,129,223][d]);
    if(q.dist<span)return ['rock',mix('197b95','86e0df',.57+.37*fine+.2*broad)];
    if(q.dist<span*1.22)col=mix(col,'b7a582',.46);
    
    return ['rock',col];
  });
  crossing(out,d,-177,8,-1.049,89-site.elevation,59,1.1,8);
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

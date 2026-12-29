// Ilulissat Icefjord. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "ilulissat_icefjord",
  "title": "Ilulissat Icefjord",
  "anchor": [
    -50.323,
    69.148
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -4075.3,
        -6383
      ],
      [
        4075.3,
        -6383
      ],
      [
        4075.3,
        6383
      ],
      [
        -4075.3,
        6383
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -4075.3,
          -6383
        ],
        [
          4075.3,
          -6383
        ],
        [
          4075.3,
          6383
        ],
        [
          -4075.3,
          6383
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "A reach of the ice-filled fjord west of the glacier, with irregular ice rafts on blue leads between the rocky Greenland shores.",
  "estimates": [
    "The Qualla pin marks the ice source. This cross-section samples the fjord to its west. It shows one illustrative ice state rather than a surveyed ice front.",
    "The broad band of DEM readings near 26 metres and negative ocean readings are treated as marine. Ice coverage, freeboard, berg positions, sizes and colours are artistic estimates."
  ],
  "terrain": "Replace the 8300 × 13000 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/ilulissat-icefjord/",
      "license": "CC BY-SA 4.0",
      "facts": "The icefjord runs about 40 kilometres west to Disko Bay, crowded with icebergs shed by Sermeq Kujalleq.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/737/471.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/738/471.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/737/472.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/738/472.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/737/473.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/738/473.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 8300 by 13000 m centred at the model anchor, north up.",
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
  "ice": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.69,
    "metallic": 0
  },
  "sea": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.27,
    "metallic": 0
  }
};

const width = 8300, depth = 13000;
const samples = [
  '183 175 167 158 141 130 124 116 99 83 61 37 26 26 26 26 26 26 26 26 54 76 85 105 128 127 129 139 151 162 165 156 136 106 100 106 120 142 158 174 179 41 41 40 172 152 153 27 22 16 180 179 -9 -18 -34 -45 -56 134 126 113 89 52 31 27 27 26 27 26 26 27 30 27 27',
  '163 161 160 160 164 162 160 156 138 106 78 65 43 29 26 26 26 26 26 26 34 47 55 73 104 136 152 156 155 148 138 125 105 77 67 68 81 98 100 107 110 124 138 133 143 148 138 126 148 135 138 140 131 120 93 60 43 39 36 29 27 26 28 34 28 27 29 28 31 27 26 27 27',
  '-148 181 177 177 171 164 156 144 128 109 78 56 39 26 26 25 26 26 26 26 31 42 46 46 54 78 102 113 121 104 89 67 42 30 28 26 27 39 50 61 71 95 113 124 120 128 113 98 97 106 102 90 74 51 31 26 26 26 26 26 26 26 26 27 26 26 26 30 29 27 27 28 26',
  '154 159 157 153 141 134 135 130 119 108 97 87 59 33 26 25 25 25 26 26 28 36 51 54 45 31 36 47 49 31 27 26 26 26 26 26 26 31 45 53 60 73 81 82 72 93 75 43 31 34 30 26 26 26 26 27 26 26 26 26 26 26 26 27 30 26 26 26 26 27 26 26 27',
  '119 126 129 117 106 103 105 108 105 102 100 89 72 57 42 28 26 26 26 25 26 26 28 33 38 28 26 26 26 26 26 26 25 26 26 26 26 26 26 25 26 36 46 42 33 28 26 26 26 28 32 31 31 27 28 27 26 26 26 26 26 27 29 27 26 32 42 28 26 26 26 27 27',
  '95 94 97 95 87 71 67 58 58 69 77 76 80 80 69 48 27 26 26 26 25 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 28 26 26 26 26 27 27 28 27 28 27 26 26 30 32 28 27 26 26 26 26 27 26 26 26 26 26 30 28 27 27 26 26 26 27',
  '78 77 75 66 48 35 28 27 26 26 27 36 52 54 54 48 28 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 26 27 26 27 29 28 32 27 26 26 26 26 26 26 26 26 28 28 26 26 26 27 27 27 27 26 29 32 34 29 28 27 26 26 27 28 28 29 28 27 30',
  '39 38 35 28 26 25 26 26 26 26 26 26 26 25 25 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 27 28 28 26 26 26 26 26 28 26 26 26 27 26 26 26 27 27 26 27 27 26 26 27 31 40 28 26 27 33 32 26 28 35 27 26',
  '26 26 26 26 26 27 26 26 26 26 26 26 26 26 25 26 26 26 26 26 26 26 26 26 26 27 28 30 27 26 27 27 27 26 26 26 27 28 26 27 26 26 26 26 26 26 26 32 30 26 27 26 26 27 30 29 27 27 27 26 26 26 26 26 26 26 27 27 26 27 27 28 27',
  '26 26 26 27 26 26 26 26 26 26 26 28 28 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 29 27 26 26 26 26 28 28 27 29 27 26 27 27 26 26 26 26 27 26 27 27 27 27 27 27 26 26 26 27 27',
  '31 28 25 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 26 27 26 26 26 26 26 28 27 27 31 28 27 26 26 33 31 27 27 26 26 27 26 26 26 26 26 27 26 26 26 27 27 27 27 27 27 30 28 28 27 28 30 29 27 28 27 26 27 27',
  '27 26 26 26 26 27 26 26 26 26 27 27 26 26 26 26 28 26 26 26 27 26 26 26 27 27 26 26 26 26 26 26 26 28 27 27 27 27 26 28 27 26 26 27 27 27 26 26 26 27 27 27 26 26 26 27 28 26 26 27 27 27 27 27 29 28 27 27 26 26 26 26 26',
  '25 25 26 26 26 26 26 26 30 37 29 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 28 27 27 27 28 28 31 27 27 27 28 30 26 29 29 28 29 26 26 30 34 27 26 27 32 29 28 26 27 28 29 29 28 26 27 27 27 27 26 26 26 26 26',
  '26 26 26 26 26 26 26 25 26 27 26 26 26 26 26 26 26 26 26 28 26 26 26 26 26 26 26 26 26 27 26 26 27 27 27 27 27 27 27 27 27 27 27 29 34 27 27 27 26 26 31 34 28 29 27 27 28 30 28 28 32 32 28 27 27 26 27 26 26 26 26 26 26',
  '29 26 26 26 26 25 26 26 26 26 26 26 26 28 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 27 29 27 27 27 27 29 29 27 27 28 27 27 28 27 27 27 28 30 30 27 27 28 26 28 28 26 26 29 31 27 28 27 27 27 26 27 27 26 26 27 27',
  '25 25 26 25 25 26 26 25 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 27 26 26 26 26 26 26 26 26 26 27 28 29 31 28 27 28 28 28 27 26 27 28 27 27 27 27 26 26 27 27 28 27 27 26 27 27 26 27 27 27 27 27 29 27 27 28 26 30',
  '26 25 26 26 30 27 26 26 27 26 26 25 27 32 30 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 27 27 27 27 27 28 28 28 29 27 27 28 27 27 27 26 27 26 26 26 27 26 26 27 27 28 29 28 28 31 28 28 27 28 26 29',
  '27 27 28 26 26 26 26 26 26 26 26 26 26 27 26 25 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 27 27 27 27 27 27 27 27 27 27 27 26 26 27 28 26 27 26 26 26 26 27 27 26 26 27 29 29 29 28 28 28 28 28 28 28 27 27 27',
  '26 27 29 26 26 27 26 27 27 26 26 26 27 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 28 26 27 27 27 28 28 27 28 27 27 27 26 28 27 27 26 28 27 26 27 27 26 26 26 26 26 27 27 29 28 27 27 28 27 27 27 27 28',
  '25 26 27 26 26 26 26 26 26 27 27 26 27 27 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 27 26 27 26 27 26 27 27 27 38 38 32 27 26 28 26 26 26 26 27 26 26 26 26 26 26 27 27 27 27 26 30 31 27 27 27 29 33 31 28 28',
  '26 26 26 26 26 27 26 26 26 26 27 26 27 27 26 26 26 26 26 27 27 26 26 26 26 26 28 26 26 26 26 26 27 30 27 26 26 27 27 28 29 34 39 31 26 28 26 26 28 29 27 26 26 27 27 26 26 27 27 27 28 27 26 26 28 28 27 28 28 30 28 28 27',
  '26 26 26 26 26 27 26 26 26 26 26 28 26 26 27 26 26 27 26 26 26 26 26 27 30 26 26 26 26 26 26 26 26 26 26 26 27 28 27 27 28 27 28 27 26 30 33 30 27 27 27 27 27 28 27 26 28 27 28 28 27 26 27 26 26 27 28 27 27 28 26 28 35',
  '26 26 26 26 26 26 26 26 27 26 26 26 26 26 27 26 27 28 29 27 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 29 29 27 27 27 27 27 27 27 26 37 48 38 28 26 27 27 28 30 26 26 28 29 34 33 27 27 27 27 27 27 27 27 27 27 26 27 29',
  '30 25 26 26 26 26 26 26 26 26 30 29 27 27 27 27 26 27 27 26 26 28 29 27 26 26 26 26 26 26 26 28 29 28 27 27 29 28 27 27 27 28 27 27 27 35 36 27 26 26 27 27 26 26 26 28 28 28 27 27 27 29 28 27 27 27 26 27 28 27 27 27 28',
  '26 26 27 27 27 26 26 26 26 26 26 26 28 30 27 26 28 27 27 27 28 27 27 27 26 27 26 26 28 28 26 26 25 26 27 28 26 27 27 27 27 28 27 27 27 26 26 28 28 27 26 26 27 27 26 27 27 26 28 27 26 27 27 26 27 27 27 26 27 28 31 29 27',
  '43 31 29 26 26 27 26 26 26 26 26 27 26 27 27 27 27 27 27 30 27 27 27 27 26 26 26 26 27 26 26 26 27 26 27 26 26 26 27 27 27 27 27 27 27 26 27 29 27 27 26 26 26 26 26 26 27 26 27 27 26 26 26 26 27 27 27 27 27 34 42 35 27',
  '32 41 29 26 26 26 26 27 27 32 29 26 26 26 27 27 26 26 29 33 29 28 33 30 26 26 26 26 26 26 26 26 26 26 26 26 27 26 27 27 26 27 28 26 26 26 28 28 27 27 27 27 27 27 28 28 27 28 29 28 27 26 26 27 27 28 28 27 26 26 29 33 28',
  '30 26 26 26 26 28 27 26 27 27 26 26 26 26 27 28 27 27 27 33 33 30 31 31 27 28 31 28 26 26 26 26 26 27 27 26 28 29 26 26 27 27 28 27 27 29 27 28 27 27 27 26 27 27 29 28 29 30 37 29 27 26 26 26 27 28 28 35 32 26 27 27 27',
  '26 26 27 26 26 26 26 26 26 26 30 30 26 26 27 28 27 28 27 27 29 27 27 27 27 26 26 27 28 26 26 27 26 28 29 29 27 26 26 26 26 27 27 -201 26 29 27 27 27 28 29 28 27 26 26 26 27 27 29 28 27 26 28 32 27 26 27 29 27 27 28 26 27',
  '27 26 26 26 27 26 26 30 32 27 26 26 26 26 27 27 27 28 27 27 27 27 28 30 30 26 26 26 26 27 26 26 26 27 29 34 34 26 28 29 27 27 27 27 26 29 30 27 27 27 29 28 27 27 27 26 26 27 28 27 26 26 27 27 26 26 26 27 27 27 27 27 29',
  '26 26 27 26 29 28 26 26 26 26 26 25 26 27 27 27 28 28 27 27 27 27 27 27 27 26 26 27 27 27 26 26 26 27 26 26 27 27 28 28 27 29 27 28 26 27 27 27 28 27 27 26 27 27 27 26 26 27 27 28 30 27 27 26 27 26 27 27 27 26 27 28 27',
  '26 28 27 26 25 26 25 26 26 26 29 27 26 27 27 27 27 28 28 27 27 27 27 28 27 26 26 26 27 26 26 26 26 27 27 26 27 26 27 27 26 26 27 28 29 26 28 28 27 27 27 27 27 27 27 26 26 27 28 29 27 28 28 27 27 27 27 27 26 26 26 28 27',
  '26 26 26 26 25 26 25 26 26 27 27 27 27 27 26 26 27 28 27 26 27 26 27 27 26 26 26 26 26 26 25 26 26 26 27 27 26 26 27 26 26 27 27 27 26 27 27 27 27 27 26 26 26 29 29 26 26 26 27 26 27 27 27 27 27 26 26 26 26 26 26 26 27',
  '26 26 26 26 26 26 25 25 27 29 27 27 27 27 26 26 26 27 26 26 26 27 27 26 25 26 27 27 26 26 26 26 26 27 27 26 26 26 26 26 26 26 26 26 26 27 27 26 26 26 26 26 27 28 27 27 27 27 27 26 26 26 27 27 26 27 27 26 26 26 26 26 26',
  '26 26 26 26 26 26 26 26 30 27 27 27 26 26 27 27 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 27 26 26 28 31 28 26 26 26 26 27 26 26 26 26 26 26 27 27 26 26 27 26 30 28 27 26 26 26 26 26 26 26 26 26 26 26 26',
  '26 26 26 26 26 26 26 27 31 27 27 27 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 29 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 27 26 26',
  '26 26 26 26 26 26 26 26 26 26 28 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 27',
  '26 26 26 26 26 26 26 26 26 27 26 27 26 26 26 27 26 26 26 26 28 26 26 26 26 26 26 27 28 26 26 26 26 26 26 26 26 27 29 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 28 26 27',
  '26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 25 26 26 26 26 26 26 26 26 26',
  '26 26 26 26 26 26 26 26 26 27 27 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 29 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 25 26 26 26 28 26 26 26 28 26 26',
  '25 26 25 25 26 25 25 25 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 25 26 26 26 26 29 26 26 27 26 26 26 26 38 48 52 60 65',
  '25 26 26 26 25 25 26 26 27 26 26 26 26 26 26 26 26 26 25 25 26 26 26 26 26 26 26 26 28 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 27 26 26 26 26 27 26 26 26 26 26 26 61 122 152 162 171 184',
  '25 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 26 26 26 26 26 26 27 27 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 31 154 244 269 277 282 287',
  '26 28 31 26 27 26 25 25 26 26 26 26 25 26 26 25 26 26 26 26 26 26 26 25 26 27 26 27 33 34 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 29 97 243 333 349 350 340 334',
  '26 26 25 25 26 26 26 26 26 26 26 26 25 25 26 26 26 26 26 26 30 49 58 72 83 74 60 56 47 36 28 26 26 26 26 26 28 27 26 26 26 26 26 26 26 26 27 26 26 26 27 28 28 28 26 26 26 27 27 29 32 31 30 30 30 44 136 277 346 374 372 355 349',
  '25 25 25 25 26 26 26 26 25 26 26 27 26 26 27 26 26 26 26 33 125 167 174 163 146 126 106 90 66 38 28 28 26 26 26 26 26 28 26 26 26 26 26 26 26 28 61 91 112 127 143 144 149 158 154 160 155 138 128 126 123 122 121 124 123 126 158 255 343 374 369 358 351',
  '27 26 26 25 25 26 26 25 26 26 26 26 26 26 26 26 26 26 38 115 191 205 212 202 180 151 122 95 60 28 26 26 26 26 26 26 26 26 26 35 47 49 52 62 73 88 157 197 13 17 23 28 33 39 230 228 223 211 195 190 192 198 199 197 200 203 207 257 328 360 364 354 342',
  '26 26 25 25 25 26 26 26 26 26 26 26 26 26 26 28 81 143 178 212 -1 -1 0 0 204 168 136 98 64 30 26 26 26 26 26 26 26 29 66 125 145 160 168 177 184 191 202 18 21 25 31 35 40 45 273 270 263 256 239 230 228 228 235 248 253 255 256 235 241 249 242 224 200',
  '27 26 26 26 26 25 25 26 26 26 26 25 40 109 128 187 12 11 11 11 11 11 11 11 11 194 159 129 104 60 29 26 26 27 26 26 26 26 33 83 131 168 15 17 18 20 23 25 29 32 38 42 47 52 258 252 238 227 223 218 211 200 197 218 235 250 252 200 157 133 113 89 78',
  '27 26 27 26 25 25 26 26 26 26 26 26 44 184 24 23 23 22 21 21 20 20 20 20 20 20 211 194 177 88 33 26 26 26 26 26 26 26 26 27 44 101 174 23 25 195 154 124 115 137 194 48 52 57 235 225 214 203 190 185 180 175 175 172 177 188 189 142 105 79 63 54 53',
  '17 19 35 26 26 26 26 25 25 26 26 26 52 190 36 36 35 34 33 32 31 31 30 30 30 30 29 29 29 103 60 35 26 26 26 26 26 26 26 26 26 29 49 73 83 80 62 49 44 46 73 132 194 207 195 182 168 157 142 124 109 98 91 93 94 91 81 68 56 52 52 52 52',
  '205 156 123 88 61 44 34 28 25 26 26 35 104 197 48 47 46 45 44 43 41 41 40 40 40 39 39 38 193 109 82 56 32 26 26 26 26 26 26 26 26 26 26 26 27 28 27 26 26 26 48 96 148 157 134 125 120 118 117 114 109 100 88 67 55 52 52 52 52 52 52 52 52',
  '43 45 47 193 175 159 139 113 85 84 78 99 193 57 57 56 55 53 52 51 50 49 49 48 48 47 47 46 178 122 101 76 50 27 26 26 26 26 26 26 26 26 26 26 26 26 26 27 26 27 54 90 113 115 107 97 87 82 74 73 79 87 85 65 53 52 52 52 52 52 51 51 51',
  '55 57 59 61 63 65 66 67 176 181 194 191 68 67 67 66 64 63 62 61 60 59 58 58 57 56 56 55 161 117 95 71 45 26 26 26 28 27 26 26 26 26 26 26 26 26 26 26 26 32 49 56 64 69 64 60 55 52 52 62 69 69 67 55 52 52 52 52 52 52 51 51 52',
  '66 68 70 72 73 74 75 76 171 177 183 174 186 77 76 75 73 72 71 70 69 68 67 67 66 65 64 209 154 112 88 69 52 37 37 38 42 44 43 40 37 31 34 42 37 28 26 26 26 30 43 45 43 43 44 47 46 88 88 56 69 77 77 60 53 53 52 52 52 52 52 52 52',
  '74 76 78 79 81 82 211 181 154 144 137 137 150 168 191 82 81 80 79 78 76 75 75 74 73 72 71 180 140 107 90 75 63 59 59 56 53 56 58 56 53 52 62 72 63 51 38 34 35 35 36 40 47 48 48 51 48 46 48 53 63 70 70 64 56 52 59 60 55 53 52 52 52',
  '82 84 86 87 88 187 165 148 125 120 120 121 121 126 144 198 88 88 87 86 84 84 83 82 82 81 202 161 132 108 93 81 78 81 79 75 70 70 69 67 66 76 95 103 90 72 57 58 69 78 88 89 82 71 70 80 80 72 57 55 67 64 58 53 52 54 68 74 68 60 53 53 53',
  '88 90 91 93 174 152 136 126 120 120 116 114 123 121 123 156 94 93 93 92 91 90 90 89 89 187 172 148 125 106 94 87 89 95 95 97 97 99 96 87 79 93 114 113 97 80 73 87 110 123 126 125 120 118 109 105 91 78 64 54 59 57 53 52 53 53 78 64 69 60 53 53 53',
  '204 192 172 150 135 123 120 120 120 120 121 121 121 125 146 181 100 100 99 98 97 211 191 178 164 152 148 136 120 107 102 105 109 116 117 126 153 160 141 122 113 128 135 123 105 92 97 119 154 170 151 144 157 165 146 129 111 90 64 53 53 52 52 52 53 53 53 53 53 53 53 53 53',
  '155 143 130 121 120 120 120 120 120 121 121 120 123 139 173 178 173 177 179 175 168 158 146 141 136 136 137 129 124 124 126 129 129 128 129 158 207 93 186 154 143 140 135 129 119 110 119 149 189 185 149 143 156 178 192 184 163 136 99 72 56 52 53 53 53 53 53 53 53 53 53 53 53',
  '139 126 120 120 120 120 120 120 120 121 129 130 128 132 143 158 162 160 157 149 138 137 133 132 132 132 129 125 125 127 129 129 130 137 160 103 102 101 197 157 145 140 140 148 160 161 147 173 199 181 148 143 146 156 195 199 173 143 105 83 64 53 53 53 53 53 53 53 53 53 53 53 53',
  '122 120 120 120 120 120 120 120 120 113 113 169 159 148 135 132 138 144 142 135 140 140 134 132 134 132 125 125 127 133 135 135 146 203 112 111 111 110 196 165 151 152 185 115 117 118 209 204 203 183 151 145 145 150 193 206 185 159 121 89 61 52 52 53 54 64 58 53 53 53 53 57 56',
  '105 118 122 124 120 120 120 120 122 116 197 204 180 157 143 130 126 132 137 148 157 159 156 160 163 152 144 146 144 138 142 163 121 121 120 119 118 118 185 169 169 208 121 122 124 125 127 129 211 189 163 151 149 158 203 220 196 159 114 81 56 53 53 53 53 56 54 53 53 54 72 112 132',
  '114 121 135 132 130 134 128 118 118 118 118 118 189 168 148 126 121 137 155 169 180 201 120 121 201 176 174 164 150 146 161 207 127 126 125 125 124 123 192 180 197 125 126 128 129 131 132 133 134 191 166 157 163 175 218 237 216 169 114 84 60 53 53 53 53 53 53 53 53 54 89 150 191',
  '120 121 132 142 163 161 166 119 119 119 119 200 183 160 137 119 135 149 155 170 121 121 122 123 199 177 172 165 162 171 195 131 131 131 130 130 129 129 129 129 130 131 132 133 135 136 137 138 138 192 173 170 179 197 256 270 246 195 128 99 76 60 54 53 53 53 53 53 53 53 53 81 132',
  '122 132 144 171 119 119 119 119 119 119 119 202 169 139 113 109 129 130 142 207 122 123 211 190 175 166 165 167 173 192 134 135 135 135 134 134 133 133 133 134 134 135 136 137 138 139 140 140 210 196 189 189 203 129 302 298 275 216 147 118 97 79 71 71 66 58 54 54 55 55 56 56 56',
  '130 139 166 197 241 288 305 303 281 252 222 196 163 133 112 98 104 113 153 208 217 200 182 171 165 165 165 169 182 220 296 346 346 339 328 298 281 304 361 385 396 387 371 340 309 288 278 251 230 218 217 231 262 313 318 303 268 222 169 143 121 105 94 85 77 67 63 64 68 73 74 73 71',
  '129 129 170 220 281 322 317 306 275 244 214 184 153 127 107 92 89 111 134 169 190 186 179 167 165 165 166 173 206 301 343 344 337 332 305 288 306 364 394 402 403 395 370 344 308 296 297 298 303 320 345 346 344 337 316 282 255 230 178 151 129 116 106 97 89 78 73 77 83 91 99 105 109',
  '111 122 153 204 266 314 313 298 273 238 201 166 135 115 97 81 80 88 111 159 204 200 178 167 166 169 183 213 279 331 328 319 314 298 286 297 338 385 402 406 403 394 380 342 303 306 341 371 387 379 367 363 360 353 314 286 265 227 182 155 142 137 124 107 96 89 87 89 94 101 114 139 165',
  '123 136 145 169 229 276 280 273 259 228 176 139 121 103 76 70 86 92 129 226 236 214 197 186 182 213 266 321 347 337 327 307 285 275 294 337 367 389 406 406 400 388 344 310 300 332 374 389 389 382 365 360 351 341 319 305 275 237 196 176 163 158 152 138 137 149 155 155 140 132 153 200 211',
  '112 116 125 142 162 197 217 215 198 178 139 110 96 81 68 72 96 115 203 283 280 261 253 258 285 328 341 341 331 318 310 290 270 291 338 352 365 378 391 386 377 352 320 306 318 349 353 358 370 374 372 356 350 349 331 317 279 240 219 218 205 182 166 175 207 230 250 254 251 243 241 240 225',
  '117 115 117 125 133 145 147 137 120 109 93 80 69 65 67 79 116 140 198 269 311 319 315 317 332 330 318 308 297 279 288 283 257 266 291 310 330 359 358 354 339 323 311 303 317 339 336 330 334 336 332 338 347 339 312 284 245 239 223 220 223 217 210 234 257 272 288 293 282 267 256 236 219',
  '144 137 133 133 126 111 89 78 75 70 65 61 61 64 78 95 139 155 160 160 226 285 291 287 279 276 270 262 257 250 256 251 242 245 244 245 253 300 319 305 304 309 304 305 311 315 310 297 286 284 285 284 278 266 225 185 174 172 172 168 178 192 219 246 252 254 256 243 238 240 233 200 170',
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
  const n = [14,36,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('b8cbd2','849eac',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[94,56,656,3290][d];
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

const bedColor='514d44';
const pack=(x,z)=>cover(x+z*.35,z*1.65,791)+.43*cover(x,z,265);
export function build(out,d){
  relief(out,d,-15,(x,z,h)=>{
    if(h>43)return Math.max(0,h-35+fade(x,z)*24*cover(x,z,303));
    return 12*clamp((pack(x,z)+.21)*6)+6*clamp(pack(x,z)*1.52);
  },(x,y,z,slope)=>{
    const p=cover(x,z,693),h=height(x,z);
    if(h>43&&y>8){
      if(y>221+p*70&&slope<.51)return ['ice',mix('a2bbc7','e7eff7',.6+p*.53)];
      return ['rock',mix('383c42','887461',.57+p*.48+.25*cover(x,z,225))];
    }
    if(pack(x,z)<-.18)return ['sea',mix('11314b','3b8b98',.51+p*.35)];
    return ['ice',mix('7cbbd3','edf6f8',.68+p*.23+.55*pack(x,z))];
  });
  // A reproducible distribution of tabular bergs and tilted fragments.
  let seed=21753;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<[9,29,123,480][d];i++){
    const x=(random()-.5)*7660,z=(random()-.61)*8170;
    const size=(i<15?129:i<65?87:34)*(1+random()),h=22+size*(.13+.38*random());
    if(height(x,z)>33)continue;
    const angle=random()*6.28,slant=(random()-.5)*.84,ratio=.25+random()*.61;
    const side=Array.from({length:6},(_,k)=>{
      const t=angle+(k+random()*.49)*Math.PI/3;
      return [size*Math.cos(t),size*ratio*Math.sin(t),h*(1+slant*Math.cos(t))];
    });
    const rings=[[1,-6],[.91,.74],[.68,1]].map(([s,v])=>side.map(([u,w,t])=>[x+s*u,v<0?v:v*t,z+s*w]));
    solid(out,'ice',rings,(k,j)=>mix('569bb9','f5fbff',j===2?.97:.34+.18*j+.35*(.5+grain(i,k))));
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

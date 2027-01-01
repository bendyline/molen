// North Cape (Norway). Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [2.94,0.42],
  "id": "north_cape_norway",
  "title": "North Cape (Norway)",
  "anchor": [
    25.784444,
    71.1725
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -1040.92,
        -1011.46
      ],
      [
        1040.92,
        -1011.46
      ],
      [
        1040.92,
        1011.46
      ],
      [
        -1040.92,
        1011.46
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -1040.92,
          -1011.46
        ],
        [
          1040.92,
          -1011.46
        ],
        [
          1040.92,
          1011.46
        ],
        [
          -1040.92,
          1011.46
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The nearly level North Cape cliff top above the Barents Sea.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls."
  ],
  "terrain": "Replace the 2120 × 2060 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/north-cape-norway/",
      "license": "CC BY-SA 4.0",
      "facts": "North Cape (Norway) location and landscape context. The nearly level North Cape cliff top above the Barents Sea.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4682/1752.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 2060 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4683/1752.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 2060 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4682/1753.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 2060 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4683/1753.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 2120 by 2060 m centred at the model anchor, north up.",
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

const width = 2120, depth = 2060;
const samples = [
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
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 4 5 7 8 4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 9 17 21 29 33 34 40 35 19 5 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 6 7 10 24 44 53 64 69 69 72 70 60 40 25 18 11 6 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 8 19 27 41 69 96 114 127 130 129 130 128 116 103 84 66 49 38 25 10 2 1 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 7 15 30 52 84 122 152 178 216 234 216 200 189 177 158 139 129 110 88 66 42 19 4 13 5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 8 9 7 12 19 37 60 95 138 177 221 279 291 277 251 229 216 196 180 173 154 125 94 59 34 12 20 16 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 13 30 40 32 26 56 81 113 158 193 249 298 300 297 290 280 266 245 228 217 188 146 116 81 61 46 39 31 9 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 7 9 6 5 10 26 53 54 46 69 99 145 189 212 253 293 300 299 297 296 293 276 257 242 209 175 154 117 90 80 61 39 14 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 12 28 41 48 46 42 45 61 74 76 90 119 170 203 241 274 297 301 300 297 296 295 291 283 276 256 225 198 166 140 114 88 57 33 6 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 11 30 61 74 91 110 120 120 110 105 107 135 164 195 224 261 291 303 302 300 299 297 295 294 291 287 266 241 214 185 163 132 104 72 50 20 2 0 0 0 0 0 0 0 0 1 5 3 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 13 41 85 103 122 150 165 165 151 141 142 171 205 240 289 303 305 305 303 302 300 299 297 296 294 291 271 240 209 181 159 131 106 78 51 26 6 0 0 0 0 0 0 0 1 13 26 14 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 18 53 108 140 168 200 233 240 230 214 199 198 228 274 302 307 306 305 305 305 303 302 299 298 296 295 284 252 221 193 168 131 99 74 51 26 16 12 5 0 0 0 0 2 15 37 40 18 0 2 4 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 12 12 27 60 99 133 182 233 279 289 289 284 270 258 269 295 301 305 305 306 307 306 305 304 302 300 298 297 293 273 242 207 178 146 117 83 57 31 24 23 16 6 0 2 10 22 41 48 46 25 10 29 21 7 11 2 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 1 15 36 43 50 71 103 126 169 213 257 284 295 297 294 289 295 302 302 304 305 306 307 307 306 305 304 302 300 299 296 279 245 211 183 152 125 89 64 50 38 29 24 14 7 16 31 50 66 65 64 52 56 73 52 25 13 1 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 23 45 74 96 128 157 194 220 252 275 288 296 299 298 299 301 302 303 305 306 306 307 307 306 306 304 302 300 298 281 241 207 182 154 126 91 73 69 57 49 45 27 22 36 67 93 110 135 164 154 146 133 102 56 25 7 1 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 22 67 101 128 161 220 264 285 289 291 294 296 297 298 299 301 302 304 305 305 306 306 307 307 306 304 302 299 277 235 200 174 148 123 105 97 93 83 77 70 51 51 75 102 120 163 221 231 209 185 157 125 93 66 39 5 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 19 53 82 111 141 198 245 281 289 291 293 295 296 296 298 299 301 303 303 304 305 306 306 306 306 305 304 301 285 252 213 180 154 131 118 116 120 118 112 102 93 101 112 123 141 210 247 229 205 177 148 118 97 79 48 7 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 18 42 65 98 122 160 201 249 274 285 290 293 294 295 296 297 300 301 301 303 304 305 305 305 306 305 304 303 296 276 236 206 181 148 142 154 164 167 171 167 165 166 158 160 174 227 243 219 194 160 136 103 77 58 25 3 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 15 37 60 95 122 162 198 227 252 278 287 290 292 293 294 296 299 300 300 302 303 304 304 305 305 305 304 305 307 292 256 226 200 167 171 200 225 227 232 223 211 210 212 225 237 256 256 231 204 170 146 120 91 60 17 2 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 13 39 64 110 138 164 192 217 235 261 282 287 289 290 292 294 297 298 299 300 302 303 304 304 305 305 303 304 306 293 263 241 225 206 229 269 285 282 276 269 257 249 262 279 280 275 267 241 225 202 169 139 108 78 42 14 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 15 43 73 120 146 174 201 220 236 254 271 282 285 287 290 293 295 295 297 299 300 301 302 303 304 304 303 303 306 291 265 264 276 272 283 296 296 292 291 289 284 278 281 282 279 275 265 248 238 217 186 151 117 92 49 13 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 8 22 47 79 124 146 178 212 244 258 268 275 281 284 285 289 293 295 294 295 297 299 300 301 302 303 303 302 303 306 294 279 293 298 295 298 300 297 294 292 290 288 286 284 282 279 276 270 263 244 214 188 155 121 94 48 13 3',
  '0 0 0 3 11 11 3 0 0 0 0 0 0 0 2 12 25 50 82 131 157 182 216 256 270 275 279 281 283 285 288 291 292 293 294 296 297 299 300 301 302 302 302 303 305 300 303 308 305 302 300 300 298 295 293 292 290 288 285 283 280 277 275 263 239 208 178 148 117 89 49 16 7',
  '5 3 7 24 36 29 17 10 3 0 1 2 0 0 6 19 31 52 83 118 148 181 209 245 266 274 277 280 283 285 289 291 290 291 293 294 296 297 299 300 301 302 302 302 303 304 306 305 304 302 300 300 298 296 294 293 291 288 286 283 281 278 275 269 249 207 176 145 111 78 44 21 7',
  '25 26 34 46 49 43 37 34 22 11 12 12 6 5 11 24 38 59 82 106 136 176 202 234 257 271 275 279 282 284 289 291 290 291 292 293 295 297 298 300 301 301 301 301 301 301 301 301 301 301 300 300 298 296 294 293 291 289 286 284 282 279 277 276 268 225 178 141 107 76 54 31 8',
  '62 72 78 79 70 72 71 65 51 40 39 39 31 22 23 34 47 65 87 109 130 167 199 224 244 265 274 277 280 283 287 289 289 290 291 293 294 296 297 299 300 301 301 301 300 300 300 300 300 300 300 299 298 296 294 293 291 289 287 284 282 280 278 276 275 260 222 180 141 115 102 46 8',
  '98 110 116 114 99 105 107 96 77 66 67 70 68 59 47 52 68 80 102 127 142 174 201 223 240 263 272 276 280 283 286 287 288 289 290 292 294 295 296 297 299 300 300 300 300 300 300 300 300 300 300 299 298 296 294 293 291 289 287 285 283 281 279 278 276 271 248 218 181 149 123 39 4',
  '126 137 142 141 129 133 136 123 102 97 96 98 96 91 79 72 85 97 115 144 159 186 211 227 240 260 269 275 280 284 285 286 288 289 291 292 294 295 295 297 298 299 300 300 300 300 300 300 300 300 299 299 298 296 294 293 291 289 288 285 284 282 280 278 277 272 251 221 188 156 118 48 7',
  '159 173 176 177 176 180 179 170 169 165 150 141 132 124 115 93 91 117 129 154 177 210 234 249 256 263 269 275 280 284 285 286 288 290 291 293 294 295 295 296 298 299 300 300 300 300 300 300 300 299 299 298 297 296 294 293 292 290 288 286 285 283 281 279 277 271 245 212 179 151 115 85 27',
  '182 208 207 199 200 205 210 209 213 206 190 179 163 148 129 105 101 126 143 156 185 223 248 258 263 267 271 276 281 285 286 287 289 291 292 294 295 295 296 297 298 299 299 300 300 300 300 300 300 299 298 298 296 295 294 293 291 290 288 286 285 283 281 279 278 271 244 214 180 151 119 97 42',
  '220 249 246 236 233 233 240 244 242 233 223 214 193 176 153 135 131 136 171 174 188 222 250 259 265 269 272 276 282 285 286 288 290 292 294 294 295 296 296 297 298 299 299 300 300 300 300 300 299 299 298 297 296 295 293 292 291 290 288 286 285 283 282 280 279 275 248 215 185 159 124 91 48',
  '257 271 272 270 267 265 263 262 259 252 244 237 225 212 194 179 167 152 196 200 202 231 252 259 265 270 273 277 283 285 287 290 292 293 295 295 296 297 297 298 299 299 300 300 300 300 300 300 299 299 298 297 295 294 292 291 290 288 287 285 284 282 281 279 279 276 255 216 178 154 119 82 56',
  '268 278 279 278 275 273 270 269 267 262 257 252 245 234 219 209 200 178 204 218 217 234 252 259 265 270 274 278 283 285 288 290 292 294 295 296 296 297 297 298 299 299 300 300 300 300 300 300 299 299 298 297 295 293 292 290 289 287 286 284 283 281 280 278 277 273 253 214 177 154 118 89 68',
  '272 280 281 280 279 278 276 275 274 272 269 265 260 252 241 233 226 207 206 229 232 239 250 258 264 270 274 279 282 284 288 290 292 294 295 296 296 297 298 298 299 300 300 301 301 301 300 300 300 300 299 297 295 293 291 290 288 286 284 282 281 280 278 277 276 272 256 224 183 154 125 100 71',
  '281 284 285 284 283 282 281 281 280 279 277 274 271 265 257 247 239 228 220 231 237 242 248 256 262 268 273 278 281 283 286 289 291 293 294 295 296 297 297 298 300 301 301 302 302 302 302 301 301 301 300 298 296 294 291 289 287 285 282 281 279 277 276 275 275 272 254 221 179 155 132 105 73',
  '287 289 290 289 288 286 286 285 285 283 282 280 277 273 266 255 246 236 230 231 237 242 247 254 259 266 271 277 279 281 285 288 290 291 293 295 295 296 296 298 300 301 302 303 303 303 303 303 302 301 301 299 297 294 292 290 287 284 281 279 277 275 274 273 271 262 243 207 173 156 133 112 77',
  '293 294 295 295 294 292 291 291 290 289 287 286 282 280 273 262 253 242 237 236 237 241 246 252 257 262 268 274 277 279 282 285 288 289 291 293 294 295 295 297 300 301 302 303 303 304 304 303 303 302 301 300 298 295 293 290 287 284 281 277 275 272 268 262 254 238 223 190 166 154 131 118 84',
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
  const coverMap='......................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................d.........................................dd..................................dd.....d................................dd.......d.................................d........d.................................dddd..d.d...d.dd.........................dddddddd..d...dddd........................dddddddd.dd....ddd.........................dddddddd.dd...dddd.......................ddddddddddddddd...d..............d........dd.....dddddddddd.d............dddddd...dddd.....d..ddddddd..d.......dddddddddddd.dddd..........d.ddddd.d......ddddddddddddd.ddd...d......d...dggdgg.....dddddddddddddddddd.............dggggd.........ddddddddddddddd....ggggg...dgggd.......dd..dddddddddddddd.gggggggggg.gggg.......ddd.....dddddddddddd.ggggggggg.ggg........', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/2883)*size-.5,v=clamp(.5+z/2883)*size-.5;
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
    const tone=mix('887951','60584e',clamp((slope-.18)*1.7));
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

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*3.315,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*7.42;
  y=h<=1?0:Math.max(.36,h+furrows*Math.min(h*.078,4));
  if(y>0)y+=.72*(clamp((y-89)/132)*300-y);
  return y;
}

export function build(out,d){
  relief(out,d,-4,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(0))/308-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('40542f','b5aa62',band);
    const cliff=mix('534637','9b8f7f',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('1a4350','537a87',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    col=mix(col,'86715b',clamp(slope*.56));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

// Harvey Point Defense Testing Activity. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "harvey_point_defense_testing_activity",
  "title": "Harvey Point Defense Testing Activity",
  "anchor": [
    -76.33,
    36.1
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -2234.05,
        -2130.94
      ],
      [
        2234.05,
        -2130.94
      ],
      [
        2234.05,
        2130.94
      ],
      [
        -2234.05,
        2130.94
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -2234.05,
          -2130.94
        ],
        [
          2234.05,
          -2130.94
        ],
        [
          2234.05,
          2130.94
        ],
        [
          -2234.05,
          2130.94
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Low coastal peninsula and clearing of Harvey Point on Albemarle Sound.",
  "estimates": [
    "Locational landscape only. Generalized land cover and shore. No internal installations inferred."
  ],
  "terrain": "Replace the 4550 × 4340 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/harvey-point-defense-testing-activity/",
      "license": "CC BY-SA 4.0",
      "facts": "Harvey Point Defense Testing Activity location and landscape context. Low coastal peninsula and clearing of Harvey Point on Albemarle Sound.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2358/3213.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4550 by 4340 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2359/3213.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4550 by 4340 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2358/3214.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4550 by 4340 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2359/3214.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4550 by 4340 m centred at the model anchor, north up.",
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

const width = 4550, depth = 4340;
const samples = [
  '1 0 3 2 3 2 3 2 3 2 2 0 3 5 1 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '0 2 2 3 2 2 2 3 2 1 1 0 0 0 1 1 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '2 2 3 3 3 3 2 3 2 1 1 0 2 1 4 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '2 2 2 2 2 2 2 1 1 2 2 2 2 1 6 2 1 1 1 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '1 1 2 2 3 3 2 2 2 2 2 2 1 1 10 2 2 2 1 1 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '0 2 2 2 3 3 2 2 2 2 2 3 2 2 7 3 3 2 2 1 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1',
  '0 2 2 2 3 2 2 2 2 2 2 0 0 0 0 3 4 3 3 2 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1',
  '1 1 2 2 2 2 2 1 1 0 0 2 1 1 0 4 4 4 3 3 2 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1',
  '2 2 2 3 2 2 2 1 1 2 2 1 1 0 0 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 3 3 2 2 2 2 2 3 2 2 0 2 6 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '3 2 2 3 2 2 2 2 2 2 2 1 2 2 2 9 7 6 6 5 4 3 3 2 2 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 3 2 3 3 2 2 2 2 8 6 4 2 1 4 3 3 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 3 3 3 2 2 2 2 2 1 5 4 3 5 4 3 3 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 3 3 2 2 2 2 2 2 1 2 2 1 6 5 4 3 3 2 1 1 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 3 2 2 2 2 1 1 2 1 0 0 0 2 6 5 4 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 0 2 1 2 0 6 5 5 4 3 2 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 2 2 2 1 0 12 6 5 5 4 3 3 2 2 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 0 2 2 2 2 0 17 7 6 5 4 4 3 3 2 2 2 2 2 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0',
  '2 2 2 1 2 2 2 2 2 2 2 2 2 1 1 1 2 2 2 2 1 0 7 7 7 6 5 4 4 3 3 3 2 2 2 2 2 2 1 1 1 1 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0',
  '2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 0 2 2 2 2 2 0 5 1 5 3 3 3 3 2 1 4 3 3 3 3 3 2 2 2 1 1 0 0 0 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 0 0',
  '2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 0 7 6 6 3 13 11 4 4 4 4 4 3 3 3 2 2 2 1 1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 0 0',
  '2 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 1 1 2 1 8 7 5 5 5 4 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0',
  '2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 2 1 1 1 14 6 6 5 5 5 4 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0',
  '2 1 1 1 1 2 2 2 2 2 1 2 2 2 1 2 2 2 2 2 2 2 2 2 1 2 1 1 2 2 1 1 8 6 6 5 5 4 4 3 3 2 1 0 0 -1 -1 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0',
  '1 2 2 1 1 1 1 1 2 1 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 1 1 1 2 1 2 2 2 6 6 6 5 5 4 4 3 2 1 1 0 -1 -1 -2 -2 -3 -3 -3 -3 -4 -4 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0',
  '1 2 1 1 1 2 2 1 0 0 1 2 2 2 2 1 2 2 2 2 2 2 1 2 1 2 2 2 2 2 2 1 2 2 13 7 6 5 5 4 3 3 2 1 0 0 -1 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0 0',
  '2 1 1 1 2 2 2 2 2 2 0 1 2 2 2 1 2 2 1 2 2 1 2 2 1 1 2 2 2 2 1 2 2 3 2 0 7 6 5 5 4 3 2 1 1 0 -1 -1 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0 0 0',
  '2 1 1 2 2 2 2 2 2 2 0 0 1 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 0 6 4 5 4 3 2 2 1 0 0 -1 -2 -2 -2 -3 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0',
  '1 1 2 2 2 2 2 2 2 2 2 2 0 1 2 1 1 1 2 2 2 2 2 2 1 1 2 2 2 2 2 1 1 2 1 1 2 0 13 2 5 4 3 2 2 1 0 0 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 0 2 2 0 2 2 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 3 3 2 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 1 1 1 1 1 1 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 1 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 4 2 2 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 1 1 1 1 1 1 1 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 3 2 0 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 5 2 1 2 2 2 2 2 3 3 3 3 3 3 3 3 2 2 2 2 1 1 1 1 0',
  '2 2 2 2 2 2 2 3 2 0 2 2 1 2 1 0 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 5 5 5 5 5 5 5 5 5 5 5 4 4 4 3 3 2 2 1 1 0',
  '2 2 2 2 2 2 2 3 3 2 1 2 1 0 0 0 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 3 2 2 3 2 2 2 2 0 13 11 8 7 5 5 5 6 7 8 9 9 9 8 8 7 7 5 3',
  '1 2 2 2 2 2 3 1 1 0 0 0 0 1 1 0 0 0 1 1 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 3 3 3 3 3 2 3 2 2 2 2 1 0 1 4 7 8 9 9 10 10 10 10 9 9 8 5 5',
  '1 2 2 2 2 1 2 1 0 1 2 2 1 2 2 2 1 0 0 0 1 2 2 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 3 3 3 2 3 2 2 3 3 3 2 0 9 15 10 15 2 2 1 2 2 2 2 1 1 1',
  '2 2 2 1 2 2 0 1 2 1 2 2 1 2 2 2 2 2 0 0 2 2 2 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 3 2 3 3 3 2 3 3 3 2 2 2 2 3 3 2 2 2 2 2 2 1 0 0 2 3',
  '2 2 1 2 2 2 2 2 1 2 2 2 2 2 2 2 1 0 0 1 2 2 2 1 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 3 2 2 3 3 3 3 2 2 2 2 2 2 2 3 2 2 2 2 1 2 0 1 2',
  '2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 1 0 0 2 1 1 1 2 2 2 0 2 2 2 2 3 3 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 3 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2',
  '2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 1 0 1 0 0 0 1 2 1 2 2 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2',
  '2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 0 0 0 0 0 0 0 0 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 0 2 1 2 0 0 0 0 0 0 1 2 3 3 3 2 2 1 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 3 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 0 0 1 1 1 1 0 2 2 2 3 3 3 2 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 3 2 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 2 2 2 0 1 0 2 1 1 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 3 3 2 2 2 2 2 2 2 2 2 2 2 2 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 1 1 2 2 1 1 1 1 1 2 2 2 2 2 2 3 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 3',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 2 2 2 2 1 1 1 1 1 1 1 1 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 2 2 2 2 2 1 2 1 2 1 1 1 1 1 2 1 3 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 1 1 2 2 1 2 1 1 2 1 2 2 2 2 1 1 2 2 3 2 2 2 2 2 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 -133',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 0 2 2 2 2 2 1 1 2 2 2 2 2 2 1 1 2 3 3 3 2 2 2 2 2 2 2 2 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 0 1',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 1 2 2 2 2 2 2 2 1 2 2 1 1 1 1 2 2 2 2 2 2 2 2 2 1 0 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 4 4 1',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 1 1 2 2 2 2 1 2 2 2 2 1 1 2 1 2 1 1 1 2 2 2 2 2 2 2 2 2 2 0 1 2 2 2 2 2 2 2 2 2 2 2 2 2 -1 0 6 3 2 1',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 1 3 2 2 2 1 2 2 2 2 2 2 2 1 2 2 2 1 1 2 2 2 2 2 2 2 2 2 0 1 2 2 2 2 2 2 2 2 2 3 2 1 5 10 8 5 2 0 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 1 2 2 1 1 1 1 2 2 2 2 2 2 2 0 1 1 1 1 1 1 1 1 1 1 5 0 7 6 5 4 3 2 1 0',
  '2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 1 1 1 1 2 2 2 2 0 0 12 9 4 4 4 4 4 3 4 7 7 6 5 4 3 3 2 1 0',
  '1 1 1 2 2 2 2 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 2 2 2 2 2 1 2 2 2 2 2 2 1 1 1 1 1 1 1 2 3 0 7 3 2 2 2 2 1 1 1 0 6 6 5 4 4 3 2 2 1 0',
  '2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 3 2 3 2 2 2 2 2 2 1 2 2 2 2 2 2 1 1 1 1 1 1 1 0 8 5 1 0 -1 -1 -1 -1 -2 -2 -3 5 5 4 4 3 2 2 1 1 0',
  '2 2 2 2 2 2 2 2 1 2 2 2 1 1 1 1 2 2 2 2 2 2 1 2 2 3 2 2 3 2 2 2 2 2 2 2 2 2 3 3 3 3 3 2 1 2 2 2 1 7 3 3 3 3 3 4 4 4 4 4 4 4 4 4 3 3 3 2 2 1 1 1 0',
  '2 3 2 2 2 2 2 1 2 2 2 4 2 1 1 1 1 4 14 2 2 2 2 0 2 2 2 1 2 1 1 1 1 0 0 1 0 0 0 0 0 0 1 1 1 1 1 0 5 2 2 2 2 2 2 2 2 2 3 3 3 3 3 3 2 2 2 2 1 1 1 0 0',
  '2 2 2 2 2 2 2 1 1 0 0 2 1 1 1 1 1 2 2 2 2 2 1 1 1 2 3 4 10 0 0 1 0 0 0 0 0 0 0 0 0 1 0 1 1 1 0 5 3 1 1 0 0 0 0 1 1 1 1 1 1 2 2 2 1 1 1 1 1 1 1 0 0',
  '2 2 2 1 2 1 1 4 4 4 3 1 1 0 1 1 1 1 2 2 2 1 1 0 1 1 3 4 5 6 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 4 1 0 0 -1 -1 -1 -1 0 0 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0',
  '2 2 2 1 2 1 6 3 1 1 1 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 3 4 4 1 1 1 1 0 0 0 0 1 1 0 0 1 0 0 0 1 0 0 -1 -1 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 4 5 6 0 0 1 2 1 1 0 0 0 0 0 0 -1 -1 -1 0 0 0 0 1 1 2 2 3 4 3 3 1 1 1 1 1 1 1 1 1 1 0 1 1 1 1 0 0 -1 -2 -2 -2 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0',
  '5 5 4 3 3 2 2 1 1 1 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 0 0 1 1 2 2 3 4 4 0 1 1 1 0 1 1 1 1 1 1 0 0 0 0 0 -1 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0 0 0',
  '5 4 4 3 3 2 2 1 1 1 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 1 1 2 2 3 3 4 5 1 0 0 0 0 0 0 0 0 1 1 1 1 0 -1 -1 -2 -3 -3 -3 -4 -4 -4 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0 0',
  '4 4 3 3 2 2 1 1 1 1 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 2 2 3 3 4 0 0 0 0 0 0 0 0 0 3 2 1 0 0 -1 -2 -2 -3 -3 -4 -4 -4 -4 -4 -3 -3 -3 -3 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0',
  '4 3 3 2 2 2 1 1 1 1 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 2 2 3 4 4 5 5 1 1 1 1 4 3 2 2 1 0 -1 -1 -2 -3 -3 -3 -4 -4 -4 -4 -4 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0',
  '3 3 2 2 2 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 2 2 3 3 4 4 4 4 4 4 4 3 3 2 1 1 0 -1 -1 -2 -3 -3 -3 -4 -4 -4 -4 -4 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0',
  '3 2 2 2 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 2 2 3 3 4 4 4 4 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 0 0',
  '2 2 2 1 1 1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 1 2 2 3 3 3 3 3 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 0 0',
  '2 2 1 1 1 1 1 1 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 1 2 2 2 3 3 3 3 3 2 2 2 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0',
  '1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 1 1 1 2 2 2 2 2 2 2 2 2 1 1 0 0 0 -1 -1 -2 -2 -2 -2 -2 -3 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0',
  '1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 1 1 1 1 2 2 2 2 2 2 2 1 1 1 0 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0',
  '1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0',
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
  const coverMap='.................d....d......d..dgggggdggg...................d.............ggggggggg.......dd.........................ggdgggdg..................................dd.................d................................dgggdgd.gd..............................gggggggggggd.............................dgggggggggggg..............................gggggggggggg..............................gggggggggggg..............................gdgggggggggggd............................ggggggggggggggg...........................gg..ggggggggggg...........................gggggggggggggggd..........................ggggg.ggggggggggdd........................ggggggggggggggggggg.......................gggggggggggggggggggg......................gggggggggggggggggggggg....................ggggggggggggggggsgggggggdd................ggggggggggggggggggggggg.gs.g..............ggggggggggggggggggggggg.gsggggd.ddgd......ggggggggggggggggggggggggggggggggggggg.....ggggggggggggggggggg.gggggggggggggggggd....gggggggggggggggggggggggggggggggggggggd....gggggggggggggggggggggggggggggggggggggd....gggggggggggggggggggggggggggggggggggggd....ggggggggggggggggsggggggggggggggggggd.d....ggggggggggggggggggggggggggggggggggd.......gggggggggggggggggggggggggggg..............ggggggggggddggdggdggggggg.g...............ggggggggd.....ddddgggggggg................d.................ggggggd.....................................gggg............................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/6188)*size-.5,v=clamp(.5+z/6188)*size-.5;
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
    const tone=mix('49653b','7f785f',clamp((slope-.18)*1.7));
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

const bedColor='786a59';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*5.746,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*5.25;
  y=h<=0?0:Math.max(.36,h+furrows*Math.min(h*.078,9));
  if(h>0)y=1+.32*h;
  return y;
}

export function build(out,d){
  relief(out,d,-9,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-133))/150-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('284951','5b7771',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<0.6)col=mix(col,'d4c598',.62);
    col=mix(col,'8c9560',clamp(1.23*bell(x+72,z+11,910,685)));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

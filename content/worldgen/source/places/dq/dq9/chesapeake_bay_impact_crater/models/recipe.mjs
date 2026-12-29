// Chesapeake Bay Impact Crater. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.36,0.52],
  "id": "chesapeake_bay_impact_crater",
  "title": "Chesapeake Bay Impact Crater",
  "anchor": [
    -76.01666666666667,
    37.28333333333333
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -3883.81,
        -3545.02
      ],
      [
        3883.81,
        -3545.02
      ],
      [
        3883.81,
        3545.02
      ],
      [
        -3883.81,
        3545.02
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -3883.81,
          -3545.02
        ],
        [
          3883.81,
          -3545.02
        ],
        [
          3883.81,
          3545.02
        ],
        [
          -3883.81,
          3545.02
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Interpretive cutaway of a small part of the inner basin under Chesapeake Bay. Section exposes the shattered impact deposits below younger sediments.",
  "estimates": [
    "The southern half of this local section is opened artificially. In reality the entire crater lies buried below the bay. Approximate 1.3 km impact depth. Layer thicknesses, fracturing and breccia colours are illustrative."
  ],
  "terrain": "Replace the 7910 × 7220 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {
      "url": "https://qualla.com/chesapeake-bay-impact-crater/",
      "license": "CC BY-SA 4.0",
      "facts": "Chesapeake Bay Impact Crater location and landscape context. Interpretive cutaway of a small part of the inner basin under Chesapeake Bay. Section exposes the shattered impact deposits below younger sediments.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1182/1589.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 7910 by 7220 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1183/1589.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 7910 by 7220 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1182/1590.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 7910 by 7220 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1183/1590.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 7910 by 7220 m centred at the model anchor, north up.",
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
    "roughness": 0.31,
    "metallic": 0
  }
};

const width = 7910, depth = 7220;
const samples = [
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 2 2 2 2 2 2 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 3 0 2 2 2 3 3 3 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 3 2 1 1 2 2 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 3 0 3 2 3 3 3 3 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 0 1 2 2 1 2 2 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 3 2 2 3 3 3 3 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 1 3 1 0 1 1 1 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 3 2 3 3 4 4 4 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 1 0 1 1 2 1 1 1 0 6 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 3 3 3 3 4 4 4 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 1 1 1 1 1 0 0 0 0 1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 4 3 4 4 4 4 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 1 1 1 1 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 2 2 0 0 0 0 0 0 0 0 0 0 4 4 4 4 4 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 5 1 1 1 1 1 -1 -1 -1 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 1 1 2 1 0 0 0 0 0 3 0 1 3 4 4 4 4 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 1 1 1 0 -1 -1 -1 -1 -2 -2 -1 -1 -1 0 0 1 0 0 0 0 0 0 1 1 1 0 0 0 1 1 3 0 0 3 4 4 4 2 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 1 1 1 -1 -1 -1 0 0 0 -1 -1 -1 0 0 1 0 1 1 0 0 1 1 1 2 0 2 2 2 1 3 1 0 0 4 4 1 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 1 1 2 -1 -1 -1 0 0 0 -1 -1 0 1 1 2 1 0 2 1 0 1 1 1 1 1 0 2 3 3 3 4 4 0 0 1 5 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 2 2 0 -1 0 0 0 0 0 -1 0 1 2 1 1 0 2 2 1 0 1 1 2 1 1 1 3 3 3 4 4 0 4 1 4 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 1 1 1 1 0 0 0 0 0 0 0 -1 0 0 2 1 1 1 1 2 2 0 1 1 2 1 2 2 3 3 3 4 4 1 4 5 4 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 2 2 0 1 1 2 2 3 3 4 4 4 4 4 3 2 5 4 4 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 8 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 2 2 1 1 2 2 2 3 4 4 4 4 4 4 5 0 5 4 4 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 2 2 1 0 2 2 3 3 4 3 3 4 4 4 4 0 4 4 4 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 1 2 2 2 2 2 2 3 1 3 3 3 4 4 4 4 5 4 3 1 0 1 1 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 1 1 1 2 2 2 2 3 3 3 3 4 4 4 4 4 4 4 2 4 2 0 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 2 2 3 3 3 3 4 4 4 4 4 5 3 4 5 5 3 3 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 2 2 2 2 2 2 2 3 4 4 4 4 4 4 4 5 3 5 5 5 1 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 1 1 1 2 2 2 1 0 2 2 2 2 1 2 3 3 4 4 4 4 4 4 4 4 2 5 5 5 2 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 2 2 0 0 1 0 0 2 2 3 3 4 4 4 4 4 4 4 2 4 5 5 5 4 3 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 2 1 0 0 2 2 1 1 3 4 4 4 4 4 4 4 4 5 3 5 5 5 4 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 2 2 2 2 1 2 2 2 3 2 1 2 4 4 4 4 4 4 3 4 4 5 5 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 2 2 2 1 1 2 2 3 3 3 4 4 4 4 4 4 5 4 5 5 5 5 5 5 5 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 2 2 1 1 2 4 4 3 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 0 1 2 2 2 2 2 2 2 2 0 3 4 4 4 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 0 1 1 1 2 2 2 2 2 2 3 1 3 4 3 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 3 3 3 4 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 2 2 2 2 2 3 3 4 3 3 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 2 1 2 2 2 3 3 4 4 4 3 4 4 4 4 4 4 5 5 4 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 2 1 2 1 2 2 3 3 3 4 4 4 4 4 4 4 4 4 5 5 5 5 4 4 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 2 1 2 2 2 3 3 3 4 4 4 4 4 4 4 4 4 4 4 5 4 3 5 4 4 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 1 1 1 1 1 1 2 3 3 4 3 4 4 4 4 4 4 4 5 5 3 2 4 5 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 1 1 1 1 1 2 3 3 2 4 4 4 4 4 4 4 4 4 5 4 1 5 5 5 5 5 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 0 0 1 1 1 2 3 3 3 1 4 4 4 4 4 4 5 4 5 4 1 3 5 5 5 5 5 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 2 2 1 3 3 3 3 0 4 4 4 4 4 4 4 1 0 2 0 5 5 5 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 1 3 2 0 4 4 4 4 4 3 0 0 3 0 2 5 5 5 4 2 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 2 2 3 0 2 3 2 1 4 4 4 4 4 0 0 5 5 5 1 0 1 0 3 4 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 2 1 0 0 0 0 3 4 0 3 4 4 4 5 5 0 5 6 5 3 4 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 0 2 5 4 3 5 5 5 5 4 5 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 4 0 0 0 0 0 0 1 0 0 1 0 4 4 -1 0 0 4 5 5 5 3 4 5 5 5 5 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 3 3 0 0 0 1 0 2 1 0 3 4 1 3 4 4 2 0 0 0 0 5 5 5 4 5 5 5 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 3 3 2 0 0 1 3 4 4 2 4 3 4 1 2 1 4 4 4 4 0 4 2 4 5 5 4 5 5 5 6 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 3 3 3 1 3 0 1 4 4 3 4 4 4 4 2 3 4 1 2 4 4 1 4 1 0 2 3 5 5 5 5 6 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 3 3 3 3 3 2 2 3 3 3 3 3 4 4 3 4 4 3 3 3 4 3 5 5 2 5 4 2 3 4 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 2 1 2 1 3 3 3 4 1 2 3 4 4 4 4 2 3 4 3 4 4 5 2 5 5 5 5 5 5 5 5 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 1 1 1 2 1 2 2 2 1 3 4 4 4 4 4 1 4 3 4 4 4 4 4 5 5 5 5 5 6 5 5 5 6 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 2 2 2 4 3 2 3 3 4 4 4 4 3 2 4 4 4 4 4 4 4 3 5 5 5 5 5 5 5 5 6 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 2 2 2 4 3 2 4 3 4 4 4 4 3 3 4 4 4 4 4 4 4 5 5 5 5 5 6 5 5 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 1 2 2 2 2 2 2 3 3 4 2 4 2 4 4 4 4 4 3 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 1 1 2 2 2 2 2 2 3 4 3 4 4 4 4 4 4 4 4 3 4 4 4 4 4 4 4 5 4 5 5 5 5 5 5 5 5 5 6 7 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 2 2 2 2 3 4 4 4 4 4 3 3 4 4 4 4 4 5 4 4 4 4 4 5 4 5 5 5 5 5 5 5 5 6 6 6 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 2 2 3 3 4 4 4 3 4 5 5 5 4 5 5 5 4 4 4 4 4 4 4 4 5 5 5 5 5 5 5 5 5 6 6 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 2 2 2 3 5 3 3 4 4 4 5 4 5 4 4 4 4 4 4 4 4 4 4 4 5 5 5 5 4 5 5 5 6 5 5 5 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 2 2 3 3 5 4 3 5 4 4 3 3 4 4 4 4 4 4 4 5 4 4 5 4 5 5 5 4 5 4 3 4 4 5 6 5',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 1 2 3 4 4 4 4 4 4 3 3 3 3 4 4 4 4 4 4 4 4 5 5 4 4 5 5 4 5 3 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 3 3 4 4 4 4 4 4 4 4 4 4 4 4 4 4 5 5 5 5 3 5 5 2 3 3 4 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 1 1 2 0 2 4 3 4 4 4 4 4 4 4 4 4 4 4 4 4 3 4 4 5 5 2 1 3 1 2 4 5 5 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 3 3 3 4 3 2 3 2 2 3 3 3 4 4 4 4 3 3 3 4 4 4 4 3 4 4 5 5 1 1 1 4 5 5 5 5 5 5 5 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 3 3 3 2 2 2 3 3 3 3 4 4 4 2 3 4 3 2 2 3 4 4 4 2 4 4 5 5 0 4 5 5 5 5 5 5 5 5 5 5 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 3 3 3 3 1 3 3 3 4 4 4 4 4 3 4 4 2 2 3 3 4 3 4 4 1 5 5 5 0 1 2 2 3 3 5 5 5 5 6 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 5 3 3 2 3 2 2 3 3 3 4 4 4 4 4 3 5 2 2 4 4 4 4 4 4 2 5 5 5 0 4 2 4 2 2 2 5 5 6 4 6 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 4 3 3 2 3 3 3 3 3 3 4 4 4 4 3 2 4 2 3 3 4 4 4 4 4 3 4 5 4 0 4 4 4 4 4 4 3 2 5 5 5 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 1 5 7 2 3 2 3 2 3 3 4 4 3 4 4 2 4 4 4 2 3 4 4 4 4 4 1 2 0 0 1 4 4 4 4 4 5 5 4 5 5 5 6 7',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 5 7 4 3 2 3 2 3 3 4 4 4 3 4 1 4 4 4 3 4 4 4 4 4 4 0 0 0 1 2 3 4 4 4 4 5 5 5 4 4 5 6 7',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 5 5 5 2 2 3 3 3 3 4 4 4 5 4 2 4 4 4 4 4 3 4 2 2 4 0 0 2 5 4 4 4 4 4 5 5 5 5 5 5 5 6 7',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 3 6 3 3 3 2 2 3 3 2 3 4 5 5 5 4 4 4 3 4 3 3 4 3 4 0 0 4 4 4 4 5 5 5 5 5 5 5 5 5 5 6 8',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 4 2 3 3 3 3 4 3 3 2 4 4 5 4 4 3 3 3 3 3 2 4 2 4 1 0 3 4 4 5 5 3 3 5 5 5 5 5 5 5 6 9',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 3 3 3 3 3 3 3 3 4 4 4 4 4 5 3 3 3 3 2 1 4 2 4 1 0 0 0 1 3 1 4 3 5 5 5 5 5 5 5 6 9',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 3 2 2 2 3 4 5 4 4 4 4 4 4 3 3 3 3 4 2 0 3 2 4 3 0 0 4 4 5 4 5 5 5 5 5 5 5 5 6 7 9',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 3 3 1 2 3 3 4 4 3 4 4 5 4 4 3 4 4 3 3 0 3 1 4 -1 0 0 4 4 4 4 5 5 5 5 5 5 5 5 6 9 9',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 1 4 2 2 4 3 4 6 5 4 3 4 1 1 3 3 2 0 0 0 0 0 2 3 4 4 4 4 5 5 5 5 5 5 5 6 10 10',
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
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)*n*n/(width*depth);
    const [slot,color]=surface(x,y,z,slope);
    tri(out,slot,a,b,c,typeof color==='string'?rgb(color):color);
  };
  const rows = Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const x=width*(i/n-.5), z=depth*(j/n-.5);
    return [x,ground(x,z,height(x,z))-site.elevation,z];
  }));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=rows[j][i], b=rows[j+1][i], c=rows[j+1][i+1], e=rows[j][i+1];
    if(Math.abs(a[1]-c[1])<Math.abs(e[1]-b[1])){face(a,b,c);face(c,e,a);}
    else {face(a,b,e);face(b,c,e);}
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

const bedColor='393534';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*8.84,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*0.42;
  const r=Math.hypot(x,z)/4500,surface=-1620+139*r*r+95*furrows;
  const t=clamp((z+635+160*cover(x,0,1410))/878);
  y=surface*t+(1-t)*Math.max(0,h);
  y=Math.max(-1756,y);
  return y;
}

export function build(out,d){
  relief(out,d,-1780,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-2))/12-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('45342d','926b59',band);
    const cliff=mix('393534','867771',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y===0)return ['water',mix('264a5b','508080',.49+.25*broad)];
    if(y<0){
      const k=y+53*broad;
      if(slope>1&&z<470)col=k>-184?rgb('b59976'):k>-370?rgb('997959'):k>-498?rgb('d5ae7c'):k>-637?rgb('60483c'):mix('573928','bc8563',band);
      else col=mix(mix('403633','956241',band),mix('573828','ae826d',index),clamp(.51+fine*.81));
    }
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

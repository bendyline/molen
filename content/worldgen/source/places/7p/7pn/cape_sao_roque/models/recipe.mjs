// Cape Sao Roque. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [1.9,0.53],
  "id": "cape_sao_roque",
  "title": "Cape Sao Roque",
  "anchor": [
    -35.26666667,
    -5.48333333
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -2759.42,
        -2396.08
      ],
      [
        2759.42,
        -2396.08
      ],
      [
        2759.42,
        2396.08
      ],
      [
        -2759.42,
        2396.08
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -2759.42,
          -2396.08
        ],
        [
          2759.42,
          -2396.08
        ],
        [
          2759.42,
          2396.08
        ],
        [
          -2759.42,
          2396.08
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Low bluffs and sandy Atlantic shore at Brazil’s Cape São Roque.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls."
  ],
  "terrain": "Replace the 5620 × 4880 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/cape-sao-roque/",
      "license": "CC BY-SA 4.0",
      "facts": "Cape Sao Roque location and landscape context. Low bluffs and sandy Atlantic shore at Brazil’s Cape São Roque.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3292/4220.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3293/4220.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3294/4220.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3292/4221.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3293/4221.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/3294/4221.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5620 by 4880 m centred at the model anchor, north up.",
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

const width = 5620, depth = 4880;
const samples = [
  '29 30 30 27 24 21 14 6 1 10 9 8 6 5 4 3 2 1 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '24 25 25 29 32 26 20 0 5 11 9 8 7 6 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '19 23 21 26 31 32 26 19 18 11 10 9 8 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '21 22 22 22 28 31 27 22 26 17 11 9 8 7 6 5 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '20 17 17 19 24 27 27 25 23 24 13 10 9 8 6 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '14 16 18 17 20 21 26 28 26 26 26 15 9 8 7 6 5 4 3 2 1 1 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '13 17 18 13 16 20 23 25 26 28 23 21 15 10 8 7 5 4 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '10 13 18 16 16 15 17 20 25 29 23 23 23 18 14 7 6 5 4 3 3 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '13 14 15 17 18 17 17 18 23 28 27 22 28 19 15 8 7 6 5 4 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '11 13 14 14 17 16 16 17 19 24 25 24 25 24 15 9 8 7 6 5 4 3 3 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '13 10 14 12 15 15 16 16 15 20 21 24 23 25 20 22 9 8 7 6 5 4 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '12 11 11 14 14 12 16 15 15 14 18 20 24 20 19 17 9 9 8 7 6 5 4 3 2 2 1 1 0 0 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '9 12 12 15 14 15 25 17 12 12 15 15 21 24 21 20 24 10 9 8 7 6 5 4 3 2 1 1 0 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '9 6 8 10 12 10 18 26 15 14 15 18 24 25 21 18 24 14 10 9 8 7 6 4 3 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '12 12 12 11 9 8 16 20 24 20 18 15 17 20 23 20 20 24 11 10 9 8 6 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '12 11 14 10 10 11 11 12 19 16 14 13 19 14 20 18 18 27 22 10 9 8 7 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '9 14 12 7 10 8 14 13 20 20 13 15 15 13 14 14 18 21 20 11 10 9 8 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '18 19 12 11 11 9 10 13 26 25 16 16 14 14 17 16 15 17 20 23 11 9 8 7 6 4 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 12 10 10 13 9 12 14 16 28 19 17 17 20 19 19 20 18 24 33 36 18 3 7 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 22 16 11 11 13 9 10 10 23 18 17 20 21 16 16 12 17 19 34 38 29 4 8 7 5 4 3 2 1 1 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '19 21 23 16 13 10 9 10 12 18 20 16 17 18 16 16 13 18 23 26 32 30 5 8 7 6 5 4 3 2 1 0 0 -1 -1 -1 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '20 20 21 24 16 10 11 8 13 17 22 18 13 14 20 15 19 23 25 24 28 29 8 9 7 6 5 4 3 2 1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 22 20 22 20 18 10 13 12 15 16 18 15 14 18 17 21 22 26 25 24 27 11 9 8 7 6 5 4 2 2 1 0 0 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 21 20 20 24 20 9 11 11 12 12 15 20 20 24 21 23 24 25 23 24 27 25 22 8 7 6 5 4 3 2 1 1 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '20 22 19 16 23 27 18 5 8 13 15 15 18 18 27 23 24 23 24 24 22 24 23 15 9 8 7 5 5 3 2 2 1 0 0 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '15 21 18 22 21 26 22 16 15 17 20 18 16 16 23 22 20 23 23 22 21 21 22 21 9 8 7 6 5 4 3 2 2 1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '17 18 20 22 22 25 26 20 17 17 18 16 16 14 18 19 17 20 21 22 19 18 16 18 9 8 7 7 6 5 4 3 2 1 1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '18 20 20 19 19 24 29 24 19 18 15 16 17 14 16 16 13 13 19 19 16 19 20 18 18 8 4 7 6 5 4 4 3 2 2 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '19 17 22 22 21 21 25 23 22 18 17 17 21 17 15 12 10 4 14 11 10 18 20 17 18 14 5 8 7 6 5 5 4 3 3 2 1 1 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '18 20 21 22 20 18 24 22 22 21 20 18 18 17 15 9 11 8 9 13 9 17 17 17 17 17 10 8 8 7 6 5 5 4 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '26 23 19 21 18 18 19 20 20 23 21 18 22 14 13 12 11 9 9 12 12 15 15 21 18 18 18 11 9 8 7 6 6 5 5 4 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '25 25 21 20 20 20 19 21 20 22 20 21 21 14 10 12 11 7 7 10 11 14 12 18 22 21 17 16 15 8 5 3 7 6 5 5 4 4 3 3 2 2 2 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '21 23 20 18 19 20 20 21 22 23 21 22 21 12 8 12 13 8 7 9 6 6 11 13 21 21 21 18 21 19 15 6 8 7 7 6 6 5 5 4 4 3 3 2 2 2 2 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '20 23 19 18 19 21 21 21 24 25 20 21 21 13 10 9 10 9 6 9 9 7 8 14 20 22 25 19 19 20 19 15 7 8 8 7 7 6 6 5 5 4 4 3 3 3 2 2 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 21 19 14 16 20 21 22 24 23 23 19 21 13 10 8 4 8 6 9 9 11 15 17 15 16 21 27 23 23 23 19 18 12 4 9 8 8 7 7 6 6 5 4 3 4 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '23 21 19 11 14 16 21 20 20 20 23 19 18 17 12 7 8 9 7 10 9 14 14 19 17 11 11 19 31 27 27 24 19 16 13 8 4 3 2 2 2 3 4 5 1 5 4 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '18 19 18 13 12 11 15 17 18 17 25 20 19 21 15 10 11 16 11 9 7 13 12 16 13 11 8 16 23 26 30 26 23 16 19 14 11 5 6 8 1 6 9 8 5 6 5 4 3 3 2 1 1 1 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '22 18 17 17 17 13 15 15 16 17 19 20 21 17 18 17 15 16 13 13 15 14 10 11 10 16 14 11 19 25 30 31 30 22 22 19 15 13 11 18 18 11 11 11 1 7 6 5 4 3 2 2 1 0 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '26 20 16 19 17 13 13 13 11 17 19 20 17 16 15 19 13 16 13 16 16 14 13 12 13 15 19 16 19 24 32 30 35 27 25 19 20 17 15 25 30 18 11 13 9 8 7 6 4 3 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '28 25 20 20 18 19 14 11 13 14 23 21 18 22 20 18 16 15 10 18 13 20 14 13 10 6 15 18 20 24 22 29 32 29 29 29 23 22 24 35 40 28 11 13 10 9 8 7 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '27 29 22 18 17 18 18 16 10 16 26 24 22 21 18 16 17 15 12 19 15 20 15 15 8 6 11 18 18 25 20 24 29 28 30 32 29 28 27 34 40 34 14 15 11 10 9 7 6 4 3 2 1 0 0 -1 -1 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '26 30 23 23 18 20 18 14 12 8 21 19 24 22 18 17 15 19 17 15 18 15 18 20 17 9 10 16 21 19 21 20 30 29 31 32 31 32 34 34 36 37 26 9 12 11 9 8 6 5 3 2 1 0 -1 -1 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '25 29 25 22 24 23 19 16 13 13 11 15 18 19 20 16 16 20 17 18 19 17 16 19 20 18 9 12 16 18 22 20 22 25 27 28 27 29 30 35 35 34 32 11 10 11 10 8 6 5 4 2 1 0 -1 -1 -2 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '24 24 26 23 26 22 26 21 15 12 7 13 7 17 17 19 16 19 17 16 20 21 19 21 22 21 18 12 16 19 21 22 20 23 23 23 24 23 26 34 37 34 28 15 8 12 10 9 7 5 4 2 1 0 -1 -1 -2 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '21 21 21 25 25 23 25 30 19 18 9 10 6 11 16 20 20 20 16 22 21 21 24 23 24 21 19 18 16 17 20 22 22 21 19 24 22 21 23 32 36 33 30 18 8 13 11 9 7 5 4 3 1 0 -1 -1 -2 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '23 17 23 27 24 24 25 26 21 19 8 6 5 7 17 19 19 22 24 25 30 30 26 22 25 27 19 20 21 15 21 20 25 21 19 25 24 20 22 27 31 26 28 26 12 13 11 9 7 6 4 3 1 0 -1 -1 -2 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '22 22 25 26 26 22 22 25 26 17 13 7 11 12 13 19 20 27 29 31 35 31 29 23 25 24 23 22 23 17 17 24 27 22 21 18 24 21 21 24 26 26 26 29 15 13 11 9 7 6 4 3 2 0 0 -1 -2 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '22 25 26 27 25 23 23 22 28 20 12 14 15 15 18 21 21 25 26 24 31 29 26 26 25 25 24 25 23 13 14 28 26 26 22 20 23 27 23 24 26 25 25 25 19 13 11 9 7 6 4 3 2 1 0 -1 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '23 25 27 26 23 23 22 21 21 21 14 14 22 21 24 20 18 22 23 25 24 24 24 26 28 30 27 24 22 12 12 26 27 28 19 13 17 27 32 32 27 25 26 24 10 13 11 9 7 6 4 3 2 1 0 -1 -1 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '19 19 23 24 25 25 22 19 18 19 20 18 23 22 21 18 18 20 25 26 21 24 25 27 32 29 29 22 21 17 14 22 25 30 28 12 12 22 26 33 33 29 26 24 20 9 3 0 7 6 4 3 2 1 0 -1 -1 -1 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '9 13 16 14 22 18 15 7 11 15 11 13 18 17 19 18 17 19 25 25 22 23 24 26 31 31 31 28 21 24 27 24 22 25 31 23 18 18 15 24 28 29 27 23 20 11 4 1 7 5 4 3 2 1 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '6 6 7 12 13 10 8 4 7 9 8 5 9 15 16 18 17 14 21 24 25 25 26 30 32 31 33 26 23 23 29 35 24 19 23 29 28 18 12 13 21 29 24 26 21 11 4 1 7 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '6 7 6 7 5 8 7 7 5 9 6 6 5 7 22 24 28 24 21 24 24 24 26 29 30 31 34 30 25 27 24 31 30 22 25 26 30 27 18 11 16 24 22 21 20 12 4 1 7 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '4 3 6 7 4 4 6 5 6 9 8 8 6 4 19 18 21 29 32 27 22 24 28 29 29 31 34 31 28 28 27 28 29 25 30 28 28 29 26 14 11 17 18 18 16 15 6 2 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '5 6 6 6 7 6 2 4 6 12 8 12 7 8 10 12 20 27 31 26 24 26 32 30 30 32 33 27 29 26 27 25 26 25 33 27 29 31 31 16 11 16 16 16 14 12 2 1 6 5 4 2 2 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '6 10 5 5 5 6 3 6 9 14 22 17 13 9 6 7 16 20 29 27 26 32 38 37 42 38 36 33 31 31 26 21 24 22 38 34 28 31 26 24 16 12 15 17 15 11 3 1 6 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '10 12 6 4 6 8 4 6 10 16 22 21 18 7 8 6 8 14 23 28 29 30 39 43 44 45 40 36 42 44 28 22 22 30 36 38 33 34 26 25 17 13 15 19 15 5 9 7 6 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '21 19 5 3 3 7 4 7 13 18 23 23 19 22 17 13 10 11 10 24 27 36 38 42 40 40 41 43 43 44 34 27 25 29 40 43 33 33 24 27 26 10 10 10 9 10 9 7 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '24 24 14 10 9 12 10 8 12 21 27 22 22 22 24 17 13 13 10 19 28 35 34 40 44 39 37 36 42 43 44 36 32 29 39 46 34 38 31 25 21 13 9 4 6 10 8 7 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '25 25 21 20 16 17 17 15 11 16 25 26 23 21 23 23 21 12 15 21 25 30 29 25 40 41 40 32 39 42 39 39 27 37 43 46 37 40 42 31 20 14 11 7 6 10 8 6 5 4 3 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '22 26 28 23 23 23 22 20 18 20 21 23 24 27 24 26 22 11 12 20 23 26 23 22 37 38 31 29 39 35 37 28 32 33 40 50 24 33 35 34 30 15 13 8 6 9 8 6 5 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '21 22 28 25 26 25 23 20 22 20 19 23 24 26 22 22 20 11 12 17 23 26 21 22 28 35 33 34 40 33 39 31 35 34 34 34 25 38 35 33 28 20 16 10 4 9 8 6 5 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '22 18 22 28 26 26 25 21 23 23 20 20 23 24 22 21 19 13 7 15 26 30 25 21 22 25 36 41 19 46 40 38 38 38 34 36 32 32 36 30 26 22 20 12 8 9 7 6 4 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '23 24 23 24 29 29 24 21 21 19 21 21 23 22 23 21 18 12 6 16 21 19 23 23 23 25 30 39 23 53 37 34 38 41 39 33 30 28 28 30 25 26 21 14 10 9 7 6 5 3 2 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '25 26 27 25 26 32 28 22 20 20 18 22 26 21 22 21 24 13 6 9 6 7 14 25 25 20 30 41 34 54 34 35 37 41 41 34 32 27 25 31 25 24 20 20 2 9 7 6 5 3 3 2 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '27 25 28 27 28 26 22 19 17 19 16 23 25 24 23 22 25 19 6 5 4 6 9 22 29 27 25 38 40 51 30 42 34 36 38 36 32 26 24 28 29 24 23 17 7 9 7 6 5 4 3 2 1 0 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '27 28 29 27 28 25 25 22 17 18 19 21 21 22 21 22 23 17 4 7 6 7 7 10 19 24 23 34 38 38 30 34 38 37 36 36 32 23 18 26 25 24 23 14 5 9 8 6 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '27 25 28 28 28 28 21 20 18 19 24 22 22 24 22 21 22 17 6 5 4 5 6 4 6 12 19 27 32 39 32 31 37 41 30 27 28 27 21 26 27 26 21 15 10 9 8 7 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '27 25 26 27 27 23 15 11 15 22 21 20 20 24 24 24 22 11 8 2 1 3 7 6 8 7 15 26 27 34 37 37 33 36 24 24 21 24 20 24 25 24 19 13 7 9 8 7 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '27 30 27 29 23 20 15 10 8 18 19 18 23 23 20 22 21 14 16 5 8 10 14 9 6 4 6 14 26 29 32 33 34 32 32 28 25 24 24 24 20 21 15 9 9 10 8 7 5 4 3 2 1 1 0 0 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0',
  '25 27 29 30 26 18 15 14 14 19 16 19 23 24 23 24 26 20 17 13 18 16 17 10 9 5 5 13 27 29 29 33 31 28 32 24 25 21 22 26 22 21 18 11 10 10 8 7 6 4 3 2 1 1 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '31 27 26 26 27 22 13 14 8 16 16 18 19 20 20 25 26 18 20 20 21 20 22 19 16 14 13 10 20 30 31 32 32 28 31 24 25 19 25 26 28 24 18 13 4 10 9 7 6 5 3 2 1 1 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0',
  '32 26 26 22 24 13 15 9 14 14 19 21 19 22 18 23 25 23 22 20 19 23 22 21 19 18 14 9 8 26 31 29 31 31 24 23 25 22 21 23 29 27 16 13 8 10 9 8 6 5 3 2 1 0 0 -1 -1 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0',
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
    const tone=mix('8e855d','c7bda2',clamp((slope-.18)*1.7));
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

const bedColor='64534a';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*6.383,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.96;
  y=h<=1?0:Math.max(.36,h+furrows*Math.min(h*.078,11));
  
  return y;
}

export function build(out,d){
  relief(out,d,-11,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-2))/56-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('2b5437','a79e5d',band);
    const cliff=mix('64534a','b1ad96',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('155b70','57b0a8',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    col=mix(col,'dfc58e',clamp((11-y)/7));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

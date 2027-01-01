// Cape Romain National Wildlife Refuge. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.73,0.67],
  "id": "cape_romain_national_wildlife_refuge",
  "title": "Cape Romain National Wildlife Refuge",
  "anchor": [
    -79.56388888888888,
    32.9925
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -13404.3,
        -11833.1
      ],
      [
        13404.3,
        -11833.1
      ],
      [
        13404.3,
        11833.1
      ],
      [
        -13404.3,
        11833.1
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -13404.3,
          -11833.1
        ],
        [
          13404.3,
          -11833.1
        ],
        [
          13404.3,
          11833.1
        ],
        [
          -13404.3,
          11833.1
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Cape Romain excerpt with tidal marsh, low barrier shores and darker wooded uplands.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls."
  ],
  "terrain": "Replace the 27300 × 24100 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/cape-romain-national-wildlife-refuge/",
      "license": "CC BY-SA 4.0",
      "facts": "Cape Romain National Wildlife Refuge location and landscape context. Cape Romain excerpt with tidal marsh, low barrier shores and darker wooded uplands.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/285/412.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 27300 by 24100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/286/412.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 27300 by 24100 m centred at the model anchor, north up.",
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

const width = 27300, depth = 24100;
const samples = [
  '14 18 12 15 15 17 13 13 15 11 11 14 20 15 14 16 17 15 18 14 16 11 14 17 15 11 10 8 17 15 11 10 10 11 9 12 12 10 12 9 13 7 10 14 8 8 8 12 18 14 19 16 16 18 13 6 8 9 13 10 9 8 8 8 7 10 7 5 5 7 4 4 6',
  '13 13 15 12 12 18 16 16 17 15 12 12 17 20 12 16 15 17 16 17 14 13 13 15 12 12 10 8 12 12 10 12 12 12 10 11 8 11 10 9 14 12 14 13 11 8 9 10 18 19 12 20 16 14 13 13 11 9 11 10 8 5 8 6 10 8 7 8 7 7 6 5 1',
  '15 13 15 15 15 10 16 12 14 13 12 14 16 14 16 12 12 15 16 16 14 19 14 12 13 16 15 15 13 12 14 10 11 9 13 11 10 12 13 9 16 13 11 15 13 14 13 17 16 17 16 13 9 12 7 6 7 7 7 10 9 10 7 9 9 9 6 6 6 5 5 -1 5',
  '15 12 13 16 17 11 17 13 14 16 13 14 13 10 18 12 13 13 15 13 14 14 14 13 9 12 17 14 17 15 13 14 10 12 10 9 13 11 9 9 14 14 10 11 12 12 16 16 16 16 9 13 11 12 7 3 5 8 10 5 9 8 7 4 7 11 6 6 6 7 2 3 3',
  '13 14 18 16 15 15 18 18 12 14 18 15 15 13 18 17 13 14 17 14 14 14 15 13 10 13 9 14 9 14 15 15 8 11 7 9 8 10 8 14 12 10 13 12 12 15 12 18 11 9 8 12 12 12 9 8 11 10 9 4 5 6 9 7 10 6 6 4 5 3 2 7 2',
  '15 16 14 16 14 19 15 17 16 14 21 16 17 17 18 13 12 14 17 12 13 11 10 13 14 12 12 14 13 9 15 13 14 6 11 12 8 11 10 11 10 10 14 15 9 8 10 12 11 7 9 10 10 8 10 10 9 7 8 4 2 8 6 7 9 1 0 3 1 5 4 1 1',
  '14 18 14 16 12 20 15 17 13 20 17 11 18 12 15 14 13 19 16 11 12 13 11 12 13 15 10 10 12 13 17 13 13 10 12 12 12 11 9 10 12 16 18 17 8 8 7 11 13 6 6 11 8 9 10 8 11 8 5 7 4 2 5 2 3 -2 5 1 4 4 0 0 0',
  '18 12 16 17 16 14 16 16 22 19 14 15 15 14 12 15 14 9 14 12 12 10 14 14 13 15 13 11 14 11 11 11 11 10 12 15 14 11 15 11 16 13 14 16 6 7 11 10 9 11 6 8 8 10 9 8 10 9 10 8 7 5 3 2 0 9 1 2 3 0 0 1 1',
  '14 15 16 14 16 18 17 17 21 17 13 16 14 13 16 12 13 13 11 15 16 14 11 16 13 12 13 11 10 13 13 13 10 11 13 13 11 10 11 9 17 12 16 12 7 9 11 9 9 10 6 9 8 9 9 9 8 9 7 9 6 4 3 0 1 5 1 2 0 1 -2 0 1',
  '11 14 16 15 13 15 18 22 26 16 14 12 12 12 14 11 12 11 16 10 8 12 10 15 9 13 16 10 14 14 14 12 12 10 11 10 12 10 8 11 11 15 13 9 10 10 7 7 8 9 6 10 10 7 8 9 10 7 2 3 4 -1 0 -2 0 -1 0 1 0 0 0 1 1',
  '14 18 14 13 14 16 20 21 18 16 12 13 13 12 12 12 12 13 13 8 9 10 10 14 15 17 17 9 14 15 13 13 10 12 11 8 7 11 12 11 17 16 15 9 8 9 4 8 10 3 5 8 8 7 6 8 5 1 1 0 0 0 -3 0 0 1 -1 1 1 2 0 1 0',
  '15 15 15 16 14 17 18 17 16 14 10 12 7 11 13 12 14 13 14 7 9 11 12 14 15 15 16 9 10 16 13 11 11 10 13 9 9 6 7 10 15 13 9 10 8 8 10 10 12 0 6 5 8 7 9 5 0 1 1 1 2 1 1 1 1 0 2 1 1 -1 3 0 -1',
  '15 19 18 14 17 19 24 13 13 12 14 11 13 11 9 16 10 8 11 10 10 13 15 13 16 11 11 11 9 13 11 10 10 11 9 11 10 9 10 16 7 10 8 10 7 12 5 9 9 9 0 6 4 4 2 0 1 1 1 0 1 -3 1 1 1 1 1 3 0 10 -1 0 1',
  '19 20 15 16 18 19 16 14 11 16 10 12 10 12 10 11 10 10 9 9 14 14 13 14 14 9 12 11 11 9 11 9 13 11 10 9 10 11 12 15 4 8 11 11 10 9 8 12 10 3 1 4 1 2 2 3 1 -1 0 1 3 0 0 1 1 2 0 1 1 1 0 0 -1',
  '19 13 14 18 21 14 9 10 12 9 12 11 11 8 9 15 12 8 8 16 13 13 14 10 11 11 8 9 10 10 12 9 12 11 6 12 12 7 14 11 6 5 11 9 7 10 7 7 3 1 0 2 1 2 0 0 0 1 0 1 1 0 0 1 0 0 1 1 0 0 0 0 -1',
  '15 15 17 18 18 11 10 12 12 12 11 10 10 9 14 15 11 16 12 13 14 9 9 7 8 9 8 12 10 11 8 10 9 8 12 7 8 10 13 9 6 4 7 6 8 4 -1 0 1 -1 2 2 1 -2 0 1 1 -1 0 0 -1 0 1 1 2 1 1 0 1 0 0 -1 -1',
  '15 14 21 19 13 10 11 11 16 13 12 9 9 14 12 12 11 16 14 11 9 7 8 9 12 9 7 7 6 10 9 10 9 7 11 10 10 13 12 8 12 4 4 6 3 1 1 1 0 2 -1 2 -1 0 -1 1 -1 0 1 1 0 1 0 1 1 1 1 2 2 -1 -1 -2 -1',
  '15 17 20 17 17 10 10 15 14 13 14 10 14 14 13 11 15 13 10 8 9 9 9 8 5 10 8 8 7 7 8 5 11 10 8 9 11 8 10 8 6 3 1 -1 -1 2 0 2 1 1 -2 1 -1 0 0 0 1 1 1 1 1 1 0 2 1 1 1 -1 0 -1 0 -2 -1',
  '17 20 20 11 13 12 13 16 12 11 10 14 12 11 13 9 12 10 7 7 10 8 8 8 7 6 9 4 6 7 10 6 8 11 8 8 14 8 8 8 4 0 -1 1 3 1 1 -1 0 -1 2 0 0 1 1 0 0 1 1 1 1 1 1 1 0 2 1 0 -2 1 0 0 1',
  '19 19 20 13 13 13 13 11 8 10 11 11 11 10 12 8 9 7 7 7 7 7 8 7 6 7 7 3 6 3 9 7 6 10 9 7 13 7 6 3 1 0 1 0 1 -2 1 0 0 1 1 1 1 0 1 1 1 2 0 1 2 2 1 1 1 2 0 0 0 1 0 -1 -1',
  '19 18 18 16 9 12 14 12 13 8 9 10 12 11 8 10 11 8 9 8 6 7 6 7 9 7 8 7 6 9 10 14 10 8 12 11 5 5 3 1 3 1 0 1 2 1 -1 0 0 4 -1 3 1 1 1 1 0 1 -5 2 1 1 1 1 2 0 -2 -1 -1 -1 0 0 -2',
  '20 13 17 10 12 13 13 9 14 8 14 9 12 9 7 9 9 10 4 5 7 8 8 11 9 9 8 9 4 9 12 11 10 8 15 8 3 2 -2 0 0 -3 1 0 0 0 0 -1 1 1 2 1 4 1 1 0 2 1 -5 0 0 2 2 1 2 2 -3 1 0 -1 0 0 -2',
  '15 13 11 14 9 13 11 12 11 11 12 10 11 10 10 7 5 10 2 9 9 10 8 12 7 6 9 8 6 4 7 7 11 9 11 4 2 0 -1 1 0 -3 -1 -3 -3 -1 0 1 2 0 0 1 -1 2 2 0 0 2 1 1 1 2 1 1 3 -1 -1 0 -1 0 -2 -2 -1',
  '14 15 16 11 14 8 12 14 11 9 8 15 11 8 6 9 5 4 4 2 1 3 5 1 5 3 9 2 2 4 5 2 0 5 1 2 2 0 0 1 2 1 -2 -2 -1 -1 0 0 0 0 0 1 1 0 2 0 2 2 1 2 2 1 2 2 -1 1 -1 -5 -2 -2 0 -1 -1',
  '15 16 14 14 14 9 12 11 11 8 9 10 9 9 7 9 5 5 8 6 3 3 4 5 5 3 5 0 5 1 2 2 9 0 0 2 0 0 0 1 1 0 -1 1 1 -1 0 0 0 0 0 1 0 0 1 1 1 1 2 1 0 2 1 1 1 -1 0 -2 -2 -2 -1 0 -1',
  '14 14 12 12 15 9 11 10 10 9 8 7 9 9 5 7 7 5 6 9 7 11 7 8 8 10 2 8 10 12 10 12 10 4 1 2 1 0 2 -1 1 4 2 0 -1 -1 -1 -1 -1 -1 0 0 0 1 1 2 1 1 1 2 2 1 2 0 -2 -1 0 1 -2 -2 0 -1 -1',
  '17 14 14 14 14 9 7 9 7 9 7 11 7 10 6 8 6 7 12 9 6 8 8 8 8 5 8 8 9 10 13 11 3 5 1 0 1 0 0 1 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 -1 1 1 2 2 2 -3 1 2 2 1 0 -1 -1 -2 -2 -3 -2 -1 -1 -2',
  '12 15 12 12 11 9 8 6 9 9 6 7 8 9 9 7 10 6 7 7 13 9 9 7 9 9 7 9 10 12 12 3 5 1 -1 1 2 2 2 0 0 0 0 0 0 -1 -1 -1 1 -1 0 0 -1 3 1 2 1 2 -3 0 1 2 0 -1 0 0 -2 -1 -2 -1 -1 0 -3',
  '16 14 15 13 10 6 10 10 7 8 5 9 7 9 7 10 8 9 9 7 6 9 11 12 7 10 5 5 10 15 0 2 0 0 1 0 2 0 0 0 0 0 0 0 0 -1 -1 -1 2 -1 0 2 -1 -2 -4 1 2 1 -2 2 2 0 -1 0 -1 0 1 0 0 -1 1 0 3',
  '13 13 13 10 7 9 13 10 5 9 8 8 3 7 9 12 4 8 10 9 8 8 11 6 8 9 4 7 10 10 1 0 1 1 1 2 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 -1 -2 -3 2 1 1 1 1 0 0 0 2 1 2 0 -1 1 -1 -1 -1 0',
  '13 10 11 8 11 8 10 3 9 8 10 7 8 9 13 7 7 7 8 10 11 9 8 10 11 10 6 9 7 2 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 1 1 1 2 2 2 1 -2 -2 -2 -2 -1 -1 -1 -1 -1 -1 -1',
  '11 10 10 9 11 12 8 3 10 7 10 7 7 9 10 4 4 5 8 10 11 10 6 13 11 13 8 10 3 2 1 1 1 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 1 3 -3 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -1 -2 -2',
  '10 7 10 10 8 5 6 11 7 8 10 7 7 10 8 8 6 9 9 9 10 10 10 8 13 9 12 7 4 0 -1 1 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -3 -3 -3 -2 3 2 1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -1 -2 -2 -3',
  '8 11 10 7 5 7 9 8 8 6 7 6 8 10 8 8 8 6 8 9 9 12 11 9 9 12 8 4 1 1 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -2 -3 -3 -3 -3 -2 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 -2 -2 -3 -3',
  '11 11 9 5 8 9 8 10 10 4 6 10 3 9 9 6 9 7 11 8 12 11 12 11 10 8 3 1 0 -1 1 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -2 -3 -3 -3 -3 -2 -1 -1 -1 -2 -2 -3 -3 -2 -2 -2 -2 -1 -1 -2 -2 -3 -3 -3',
  '10 10 6 6 8 9 6 7 9 11 6 6 7 8 9 11 9 11 11 10 10 13 11 8 7 1 0 1 0 0 -1 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -3 -2 -1 -1 -1 -2 -3 -3 -3 -3 -3 -2 -2 -2 -2 -2 -3 -3 -3 -3',
  '8 7 7 8 8 9 8 9 11 9 6 8 6 9 9 8 7 10 11 14 11 7 10 8 7 1 2 1 1 2 1 1 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -2 -2 -1 -1 -1 -2 -3 -3 -4 -3 -3 -3 -2 -2 -3 -3 -3 -3 -3 -3',
  '5 8 7 5 9 9 7 9 11 8 8 9 12 8 8 8 9 8 12 10 8 9 10 10 1 4 1 -1 0 1 1 0 0 0 0 -1 0 0 0 1 2 0 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -2 -2 -2 -1 -2 -2 -3 -3 -4 -4 -3 -3 -3 -3 -3 -3 -4 -4 -4 -4',
  '8 7 9 4 10 9 11 10 9 11 11 11 11 9 6 12 11 8 10 12 10 10 9 3 2 -1 0 -1 1 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -2 -2 -2 -2 -2 -2 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4',
  '5 8 8 3 8 7 7 10 11 8 9 8 8 9 11 11 7 9 11 12 10 10 7 1 0 0 -1 1 0 2 0 0 0 0 -1 -1 -1 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -2 -2 -2 -2 -2 -3 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4',
  '4 10 9 3 10 11 9 9 9 8 8 7 6 10 10 7 10 7 11 9 6 4 2 -1 1 -1 1 -1 3 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -3 -3 -3 -2 -2 -3 -3 -3 -4 -4 -4 -4 -5 -5 -5 -5 -5 -4 -4 -4 -4',
  '7 4 9 6 9 7 12 12 10 9 12 8 10 9 8 10 11 9 9 8 5 2 0 1 -1 2 1 1 0 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -4 -4 -4 -4 -4 -5 -5 -5 -5 -5 -4 -4 -4 -4',
  '4 4 5 8 8 4 9 11 9 8 9 7 12 10 12 9 11 10 8 11 1 2 0 0 1 0 2 0 0 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 -1 -1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -5 -5 -5 -5 -5 -4 -4 -4 -4',
  '5 8 5 7 8 9 9 11 10 9 8 12 11 11 8 8 6 11 8 3 1 0 0 0 0 0 4 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -5 -4 -5 -5 -5 -5 -5 -5 -5 -4 -4 -4',
  '7 5 5 10 10 11 12 10 12 8 9 12 11 10 8 8 8 13 5 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 -1 -1 -2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -4 -4 -4 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5',
  '5 4 10 7 9 12 11 8 10 13 10 10 8 8 6 8 11 6 -1 1 0 1 0 0 1 0 1 0 0 0 0 0 0 0 0 0 -1 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5 -5',
  '9 6 10 13 12 8 11 10 10 12 11 8 7 9 8 10 10 5 4 -2 1 0 1 1 0 1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -4 -3 -3 -3 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -6 -6 -6 -5 -5 -5 -5 -5 -6 -6 -6',
  '7 8 10 11 11 7 7 9 11 9 10 6 6 8 7 8 9 0 2 -1 0 0 1 1 1 4 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -4 -4 -3 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -6 -6 -6 -6 -5 -5 -5 -5 -6 -6 -6',
  '8 9 10 9 10 8 9 10 8 9 10 6 8 9 8 7 2 -1 -1 -2 0 1 2 3 1 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -4 -4 -4 -4 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -6 -6 -6 -6 -6 -5 -5 -5 -6 -6 -6 -6',
  '9 12 8 8 9 7 8 12 9 7 10 8 6 8 9 3 -1 1 1 -1 0 -1 1 4 0 0 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -3 -4 -4 -4 -4 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -6 -7 -7 -7 -6 -6 -5 -5 -6 -6 -6 -6',
  '9 11 11 7 6 8 8 10 8 11 8 9 7 6 9 2 0 -1 2 0 1 2 1 3 0 0 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -6 -6 -6 -7 -7 -7 -7 -7 -6 -6 -6 -6 -6 -6 -7',
  '9 8 10 6 7 9 9 9 10 8 7 8 8 8 4 0 0 -1 1 -1 3 1 1 0 0 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -6 -6 -6 -7 -7 -7 -7 -7 -7 -6 -6 -6 -6 -7 -7',
  '8 8 10 8 7 8 8 8 10 8 6 8 6 8 0 2 -1 1 -1 1 2 1 2 1 -1 -1 -1 -1 -2 -2 -2 -3 -3 -3 -3 -2 -2 -2 -2 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -7 -7 -6 -6 -6 -7 -7 -7',
  '9 11 10 12 12 8 10 11 8 6 7 7 7 4 2 2 1 0 0 2 1 -3 -7 3 -2 -2 -2 -2 -2 -3 -4 -4 -4 -4 -3 -3 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -4 -4 -4 -4 -5 -5 -6 -6 -6 -6 -6 -6 -7 -7 -8 -8 -7 -7 -7 -7 -8 -8 -8',
  '9 7 12 9 12 10 12 7 7 6 8 4 3 2 0 -3 1 -1 3 1 0 1 3 0 -2 -2 -2 -2 -3 -4 -5 -5 -5 -5 -4 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -5 -5 -4 -4 -5 -5 -6 -6 -6 -6 -6 -6 -7 -7 -8 -8 -8 -7 -7 -7 -8 -8 -8 -8',
  '9 8 12 10 10 13 10 5 8 7 8 6 1 0 1 -2 2 0 3 1 1 1 1 1 0 -2 -1 -2 -3 -4 -5 -6 -6 -5 -4 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -4 -4 -5 -5 -5 -5 -4 -4 -5 -5 -6 -6 -6 -6 -6 -6 -7 -7 -8 -8 -8 -8 -7 -8 -8 -9 -9 -9',
  '11 10 10 10 8 6 6 3 6 8 6 4 0 2 0 3 1 1 2 1 -4 1 2 2 2 -1 -1 -1 -2 -4 -5 -5 2 3 -4 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -5 -5 -5 -5 -5 -5 -5 -5 -5 -6 -6 -7 -7 -7 -7 -7 -7 -8 -8 -8 -8 -8 -8 -8 -9 -9 -9 -9',
  '7 8 11 8 7 7 8 4 7 7 3 0 2 2 0 6 -2 1 1 1 1 2 1 1 1 1 -1 -1 -2 -3 -4 1 4 8 -4 -3 -3 -3 -3 -4 -4 -4 -4 -4 -4 -5 -5 -5 -5 -5 -5 -5 -5 -6 -6 -7 -7 -7 -7 -7 -7 -8 -8 -8 -8 -8 -8 -8 -8 -9 -9 -9 -9',
  '4 10 12 7 6 9 6 4 4 0 2 1 1 1 0 -1 -2 -3 1 2 1 0 1 2 2 1 0 0 2 1 1 -1 1 2 -3 -3 -3 -3 -3 -3 -4 -4 -4 -4 -4 -5 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -8 -8 -8 -8 -8 -8 -8 -8 -8 -8 -8 -8 -9 -9 -9 -9',
  '9 8 6 8 7 4 6 3 2 2 1 0 2 1 -1 -1 -2 1 1 0 1 1 1 3 1 1 0 3 5 2 5 -2 2 3 -2 -2 -3 -3 -3 -3 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -6 -6 -6 -6 -7 -7 -8 -8 -8 -9 -9 -8 -8 -8 -8 -8 -8 -8 -8 -8 -9 -9 -10',
  '6 10 5 8 5 4 5 7 0 0 1 1 1 1 -1 -2 -2 0 1 1 2 1 1 -14 3 1 4 5 6 4 6 0 -1 2 -1 -2 -3 -3 -3 -3 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -6 -6 -6 -7 -7 -7 -8 -8 -9 -9 -9 -8 -8 -8 -8 -8 -8 -8 -8 -9 -9 -9 -10',
  '10 1 5 6 7 4 2 1 1 1 3 1 1 -2 -2 -2 -2 4 2 1 2 2 0 -2 -6 3 9 6 6 4 3 -2 3 3 -1 -2 -2 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -6 -6 -6 -6 -6 -7 -7 -7 -8 -8 -9 -9 -9 -9 -9 -8 -8 -8 -8 -8 -8 -8 -9 -9 -10 -10',
  '8 5 3 9 7 6 2 0 0 1 2 -3 1 -2 -2 -2 1 1 2 1 -2 -2 3 -1 -1 8 5 6 3 5 1 2 2 0 0 -1 -2 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -8 -9 -9 -9 -9 -9 -9 -8 -8 -8 -8 -8 -9 -9 -10 -10 -10',
  '8 0 1 3 6 2 -1 1 0 1 1 1 3 0 -3 3 1 2 0 2 1 0 0 2 6 7 6 5 4 1 2 3 1 0 0 -1 -2 -3 -3 -3 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -7 -7 -7 -8 -8 -9 -9 -9 -9 -9 -9 -9 -9 -9 -8 -8 -8 -9 -9 -10 -10 -10 -10',
  '6 4 1 4 -1 0 1 0 0 2 1 1 1 1 -1 1 1 1 1 1 1 1 1 0 7 6 4 4 6 8 5 9 5 0 -1 -1 -2 -3 -3 -3 -3 -4 -4 -4 -5 -5 -5 -5 -6 -6 -6 -7 -7 -8 -8 -9 -9 -9 -9 -9 -9 -9 -9 -9 -9 -9 -9 -10 -10 -10 -10 -10 -10',
  '8 7 -1 1 0 0 1 1 2 1 1 2 2 0 1 2 1 1 2 0 1 1 1 1 8 3 4 6 8 7 6 5 1 -1 -1 -2 -2 -3 -3 -3 -4 -4 -4 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -8 -9 -9 -10 -10 -10 -10 -10 -10 -10 -9 -9 -9 -10 -10 -11 -11 -11 -11 -11',
  '7 7 2 1 3 0 2 1 1 -5 1 1 0 3 0 0 0 2 0 3 3 2 1 4 2 7 8 8 7 2 -1 -1 -1 -1 -2 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -8 -8 -9 -10 -10 -10 -10 -10 -10 -10 -10 -10 -10 -10 -11 -11 -11 -11 -11 -11 -11',
  '5 2 1 1 1 0 1 2 -1 3 2 -6 0 3 1 0 0 1 -1 2 1 1 3 3 6 9 6 3 1 -2 -2 -2 -1 -2 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -8 -8 -9 -10 -10 -10 -10 -10 -10 -10 -10 -10 -10 -11 -11 -11 -12 -11 -11 -11 -11',
  '1 1 1 1 1 2 1 1 2 1 1 1 3 1 0 0 1 3 0 2 3 1 5 6 4 1 0 0 -1 -2 -3 -2 -2 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -9 -10 -10 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -12 -12 -12 -12 -11 -11',
  '2 2 1 1 1 -2 2 1 2 1 2 0 0 2 0 1 0 3 1 3 4 6 2 0 -1 -1 0 0 -1 -3 -3 -3 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -9 -9 -10 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -12 -12 -12 -12 -12 -12 -11',
  '0 1 -1 1 2 -1 1 1 1 1 1 2 2 2 1 0 1 1 2 6 6 5 0 -1 -1 -1 0 0 -1 -3 -3 -3 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -9 -10 -10 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -11 -12 -12 -12 -12 -12 -12 -11',
  '0 0 2 2 3 2 0 -1 -2 1 2 2 1 2 0 1 0 4 5 2 0 0 0 -1 -1 -1 -1 -1 -2 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -9 -9 -10 -10 -11 -11 -11 -11 -11 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12',
  '2 0 0 2 0 2 -2 -1 -1 1 0 1 2 -3 1 2 5 3 5 -1 -1 -1 -1 -1 -1 -1 -2 -2 -3 -3 -3 -3 -3 -3 -4 -4 -5 -5 -5 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -9 -10 -10 -11 -11 -11 -11 -11 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12 -12',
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
    const tone=mix('9e9280','776b57',clamp((slope-.18)*1.7));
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

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*11.843,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.4;
  y=h<=0?0:Math.max(.36,h+furrows*Math.min(h*.078,55));
  
  return y;
}

export function build(out,d){
  relief(out,d,-55,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-14))/40-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('244955','578587',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    if(y<5)col=mix('556235','aaa454',band);
    if(y<3&&x+z>-2150)col=mix(col,'d8cc97',.8);
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

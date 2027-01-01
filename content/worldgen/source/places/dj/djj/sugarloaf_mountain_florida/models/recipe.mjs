// Sugarloaf Mountain (Florida). Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "sugarloaf_mountain_florida",
  "title": "Sugarloaf Mountain (Florida)",
  "anchor": [
    -81.7331,
    28.6494
  ],
  "heading": 0,
  "elevation": 94,
  "groundCutout": {
    "outline": [
      [
        -1546.65,
        -1458.27
      ],
      [
        1546.65,
        -1458.27
      ],
      [
        1546.65,
        1458.27
      ],
      [
        -1546.65,
        1458.27
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "description": "The 312 ft Sugarloaf sand ridge and a patchwork of groves above the Florida peninsula.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls.",
    "Crest height adjusted locally to the story summit at 95 m. The outline and sub-grid crags are approximate."
  ],
  "terrain": "Replace the 3150 × 2970 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {
      "url": "https://qualla.com/sugarloaf-mountain-florida/",
      "license": "CC BY-SA 4.0",
      "facts": "Sugarloaf Mountain (Florida) location and landscape context. The 312 ft Sugarloaf sand ridge and a patchwork of groves above the Florida peninsula.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2235/3414.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3150 by 2970 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2236/3414.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3150 by 2970 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2235/3415.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3150 by 2970 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2236/3415.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3150 by 2970 m centred at the model anchor, north up.",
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

const width = 3150, depth = 2970;
const samples = [
  '63 64 66 66 66 68 68 70 71 70 67 64 61 61 61 63 65 64 63 62 61 56 57 57 56 55 56 56 54 54 54 54 53 53 53 49 47 45 42 42 40 39 37 33 28 26 24 24 22 23 23 22 23 23 24 25 24 25 27 28 28 29 30 31 32 32 30 33 35 36 35 31 30',
  '64 66 67 68 68 69 69 70 70 71 66 63 63 63 63 64 65 63 61 60 61 60 60 60 60 58 59 59 57 57 57 56 56 57 55 49 47 47 44 43 41 41 39 32 28 27 24 26 26 24 23 23 23 23 27 29 29 30 31 33 34 36 36 33 33 32 32 33 33 32 31 32 31',
  '64 68 68 68 69 71 70 69 70 69 64 63 64 64 65 65 63 62 63 62 64 63 63 64 63 61 61 61 60 59 58 58 57 58 55 50 48 47 46 44 41 39 38 31 28 28 25 25 26 24 25 25 24 25 29 31 32 33 35 37 40 39 38 35 34 34 33 34 33 34 34 32 31',
  '64 68 70 71 72 72 71 70 68 68 65 64 66 64 64 65 66 66 68 70 69 69 67 66 65 64 64 63 62 60 60 60 60 59 55 51 47 46 47 44 39 36 35 31 28 29 27 26 26 26 27 28 29 29 32 35 38 37 38 40 43 41 39 39 39 38 36 36 35 35 34 31 31',
  '65 67 69 69 70 70 71 70 68 68 67 66 65 61 61 63 66 68 71 72 73 71 69 68 69 67 66 65 63 61 62 61 62 58 56 52 47 47 46 43 40 36 35 31 29 30 29 28 27 28 30 31 31 32 34 37 39 38 39 43 45 44 43 42 41 40 39 38 36 36 35 33 32',
  '63 64 65 65 65 65 65 66 65 64 62 61 60 59 60 63 65 67 70 73 75 73 72 71 71 68 68 66 64 63 63 63 64 59 56 51 48 47 42 40 39 35 34 32 32 33 31 31 31 32 33 33 34 36 39 40 42 42 45 46 48 49 48 45 44 44 43 41 40 38 37 34 32',
  '60 61 63 62 62 62 61 61 61 60 59 58 59 60 61 64 66 67 71 74 76 74 74 72 72 69 69 67 65 65 64 64 64 59 55 50 50 48 42 39 38 36 36 33 33 33 30 32 33 34 35 36 37 41 41 40 43 43 47 47 48 51 49 46 47 47 43 42 43 41 40 36 33',
  '59 60 61 60 59 57 57 58 56 55 56 56 59 61 62 64 66 67 69 72 76 75 75 73 71 71 69 67 67 67 65 66 63 58 57 52 49 48 45 41 39 39 37 34 34 33 30 34 36 36 37 40 41 43 41 39 42 44 47 53 52 54 51 50 50 48 47 45 45 43 41 38 34',
  '59 60 61 58 57 56 56 56 55 54 55 56 59 62 63 64 66 67 69 72 76 75 75 73 71 72 69 68 67 66 65 66 63 57 56 52 48 46 44 42 40 39 36 34 34 34 32 35 39 38 40 44 45 44 42 40 43 46 48 55 56 55 52 52 50 49 49 47 44 40 38 38 35',
  '60 59 59 57 56 55 54 53 53 53 55 57 61 63 64 66 67 69 71 72 76 75 74 74 73 72 70 69 67 65 65 67 63 58 55 51 46 43 43 41 41 39 36 35 36 36 36 38 42 42 44 45 46 46 44 45 47 50 51 55 57 58 57 56 52 50 50 48 45 42 41 41 39',
  '60 59 59 58 56 54 53 53 53 53 55 58 62 64 65 67 69 71 73 73 75 75 75 74 73 71 70 69 67 66 65 67 63 57 54 51 46 43 42 41 41 40 37 36 38 36 38 41 44 44 45 46 48 49 48 48 49 51 53 55 56 58 59 58 53 51 50 47 45 43 43 42 40',
  '61 60 59 59 57 54 53 52 53 54 57 59 63 64 65 68 71 73 74 74 74 75 76 73 73 72 70 68 67 65 65 66 62 57 54 49 46 43 42 41 40 40 38 38 39 37 41 44 45 45 46 49 49 49 49 50 50 53 55 55 56 59 60 59 54 52 50 47 45 44 43 42 41',
  '61 60 59 58 57 54 53 52 53 55 58 60 62 64 65 68 72 74 76 75 75 73 73 74 72 71 70 67 65 64 63 64 61 56 52 47 44 43 43 40 40 41 40 41 40 41 44 46 46 47 48 51 51 49 51 53 55 55 58 58 59 62 62 59 56 55 53 50 48 46 46 45 44',
  '62 61 61 58 56 54 53 52 54 56 60 61 62 63 65 67 71 74 76 76 74 72 72 72 72 71 68 65 64 63 62 63 62 55 50 46 44 44 43 41 40 43 42 43 42 44 45 45 47 48 48 50 51 49 51 53 54 55 58 59 60 63 62 58 56 55 53 52 51 47 46 45 44',
  '60 60 61 58 56 54 53 53 56 58 60 62 62 64 64 66 69 73 76 76 75 73 72 70 69 67 65 64 62 61 61 61 61 53 48 44 43 43 42 43 43 44 43 45 48 49 48 48 49 49 49 51 51 52 53 54 55 56 57 58 59 63 62 60 58 58 53 51 52 49 46 43 44',
  '57 59 63 59 57 54 53 53 56 59 60 62 63 64 64 66 68 70 74 75 75 73 71 69 68 66 65 64 60 59 59 61 58 50 46 44 43 43 43 44 44 45 44 47 51 51 49 48 49 50 50 51 51 53 54 54 55 57 58 59 61 63 62 61 60 59 55 51 51 49 47 43 44',
  '55 59 63 60 58 54 52 53 56 58 59 61 63 63 64 67 68 68 71 72 72 69 68 67 66 63 62 62 59 59 60 56 52 45 44 43 45 46 46 47 47 47 48 51 53 53 50 50 50 50 50 51 52 54 54 55 57 57 58 60 59 58 57 57 56 54 53 50 47 48 48 45 45',
  '56 59 60 57 57 56 53 54 56 56 58 60 61 62 63 66 66 66 69 70 69 67 66 65 63 61 60 59 60 60 57 52 48 43 44 45 48 48 49 51 52 50 51 51 52 52 51 52 52 51 51 52 53 54 55 56 58 58 57 58 56 54 53 54 54 53 51 49 49 47 48 46 45',
  '59 57 53 52 54 55 54 54 55 55 57 58 60 61 63 64 63 63 65 66 66 65 64 61 59 58 57 57 58 57 50 46 44 44 45 49 51 50 53 56 57 55 54 52 54 54 53 53 55 54 53 54 54 54 56 57 60 60 58 56 55 53 52 52 52 52 51 49 50 49 49 48 47',
  '55 53 49 50 51 52 52 54 55 55 56 57 60 61 62 61 61 61 61 64 64 64 62 59 57 56 56 56 54 52 47 44 45 47 49 51 52 52 54 58 57 56 54 54 54 55 54 54 54 54 53 54 56 55 57 56 57 57 55 54 54 53 53 52 52 50 51 51 51 50 50 49 48',
  '47 45 45 47 48 48 50 53 54 55 56 57 60 59 59 58 57 58 61 61 61 62 60 55 53 54 55 53 47 44 43 46 49 53 54 56 55 56 57 60 59 57 56 56 56 56 57 57 56 54 54 58 58 59 59 57 56 55 54 53 52 52 53 52 53 52 52 54 55 52 50 48 45',
  '43 42 42 45 45 47 49 51 54 55 58 59 59 58 57 55 55 56 59 59 60 61 58 55 52 54 51 47 41 41 45 49 52 55 56 57 57 57 58 59 59 57 57 58 58 56 58 58 56 55 56 58 59 60 61 60 58 57 57 55 55 54 54 54 54 54 54 56 56 53 51 47 46',
  '41 42 43 44 44 45 45 48 53 55 57 57 56 55 54 51 52 52 54 55 57 57 55 49 47 46 40 38 39 43 49 54 56 57 58 58 58 58 59 59 60 59 59 60 59 58 57 57 56 56 57 58 59 60 60 61 60 60 59 58 58 58 57 57 60 61 58 57 55 54 51 48 46',
  '41 43 45 46 46 45 45 48 53 54 55 56 55 54 53 50 50 50 52 52 53 51 48 42 40 38 36 37 42 46 51 55 57 58 60 60 60 60 60 60 61 61 62 62 61 60 58 57 57 57 57 58 59 60 61 61 61 61 61 60 59 58 59 59 64 63 58 56 54 52 50 46 44',
  '42 46 49 47 47 46 46 48 52 54 55 56 56 53 50 49 49 49 49 50 47 43 40 37 36 34 35 38 44 47 51 54 57 59 61 62 62 62 62 61 61 63 64 65 64 62 59 58 58 58 58 59 60 61 61 62 62 62 62 63 63 62 62 63 64 61 57 55 54 51 49 43 42',
  '43 47 50 48 48 47 48 51 52 54 57 57 54 50 48 48 48 46 46 43 41 34 33 32 31 32 36 40 46 48 51 55 58 62 63 64 62 61 60 60 61 64 66 68 68 67 63 61 59 59 59 60 61 62 63 63 63 64 64 64 64 64 62 62 60 57 55 53 52 49 46 42 39',
  '41 45 47 48 48 48 50 52 52 54 55 55 52 49 48 49 47 44 42 40 35 31 31 31 31 34 38 42 47 49 53 58 61 64 65 65 62 59 58 59 61 64 66 69 70 69 65 62 60 61 60 62 62 63 64 64 64 64 64 64 63 62 61 60 58 56 53 51 49 46 43 39 36',
  '38 42 45 47 47 48 49 52 53 53 52 51 50 49 49 51 46 42 36 32 30 29 29 31 34 35 40 43 50 54 59 64 66 68 68 67 63 59 57 57 60 65 67 70 72 72 67 64 61 63 64 65 65 65 65 65 64 64 63 63 62 61 59 58 55 53 50 47 46 42 39 35 32',
  '38 42 45 47 47 47 48 51 53 52 50 49 49 49 50 50 42 37 32 30 28 29 30 32 35 37 42 46 53 58 64 68 70 71 71 70 66 62 58 59 61 66 68 72 73 73 68 65 64 65 66 66 66 65 65 64 63 62 62 61 60 58 56 55 52 50 47 44 42 38 35 31 28',
  '39 44 48 48 49 52 52 53 53 52 49 47 48 49 49 44 35 32 30 29 28 29 31 34 36 40 46 50 58 63 70 74 75 77 77 76 73 71 66 63 65 69 72 75 75 73 69 67 66 67 67 67 66 64 63 62 60 59 58 57 56 54 51 50 47 45 42 39 37 33 31 27 24',
  '39 43 46 46 48 52 53 53 52 51 48 47 48 49 48 39 32 31 29 28 28 30 32 35 37 41 48 54 61 66 73 77 78 80 80 79 77 76 71 67 69 73 76 77 75 73 69 68 66 67 67 66 65 63 62 61 57 56 55 53 52 49 47 45 43 41 38 35 34 31 29 24 21',
  '38 41 43 44 48 53 54 54 51 49 47 46 49 47 42 34 31 30 28 28 29 33 34 37 40 45 53 58 65 70 76 80 81 84 83 82 80 80 78 77 78 81 82 81 77 74 70 68 66 65 64 63 62 60 58 57 53 52 50 47 46 43 40 39 37 36 34 31 30 29 27 24 22',
  '37 40 42 47 51 53 51 50 48 49 45 44 48 43 37 33 31 30 28 28 31 34 35 39 42 49 56 61 68 72 78 82 85 87 85 84 84 83 82 83 83 84 85 84 80 75 70 67 64 62 61 60 59 57 54 53 50 48 46 43 41 39 36 35 34 33 31 30 29 28 27 25 23',
  '35 38 41 45 47 45 44 46 48 47 42 41 42 36 33 31 31 30 29 29 33 36 37 41 45 53 61 64 71 75 81 86 88 90 90 88 87 87 86 86 86 86 86 86 83 78 71 67 63 60 58 56 54 52 49 47 44 43 41 38 36 34 32 31 31 31 30 29 29 28 28 27 25',
  '34 36 40 43 44 43 43 46 47 45 39 38 36 33 31 30 30 30 29 31 35 38 39 43 47 55 62 66 72 77 83 86 89 92 92 91 89 88 88 88 87 87 87 88 85 80 72 68 63 59 56 53 51 48 45 44 41 40 38 35 33 31 30 29 30 30 30 29 29 28 28 27 25',
  '34 36 39 42 42 43 43 43 41 40 36 34 33 31 30 28 28 29 31 33 37 40 42 46 50 57 65 69 75 79 85 88 90 92 93 93 92 91 91 91 91 91 91 89 85 80 74 70 64 58 54 49 47 45 42 40 38 36 35 32 31 30 29 28 29 29 30 29 29 28 27 26 25',
  '35 36 39 41 41 42 42 40 39 37 35 33 31 29 28 28 28 30 32 35 38 42 45 49 53 60 67 71 77 81 86 89 91 92 93 94 94 94 93 93 93 92 91 88 84 80 75 71 64 57 53 48 46 43 40 39 37 36 34 32 31 30 29 28 28 29 30 29 29 27 26 26 25',
  '36 37 39 40 41 41 41 39 37 36 34 32 30 28 28 29 30 31 34 36 40 45 48 53 56 63 70 73 80 82 87 90 91 92 93 94 94 94 94 93 93 91 90 87 83 81 75 71 64 56 52 47 45 42 40 39 37 36 34 32 31 30 29 28 28 29 30 29 28 27 26 25 25',
  '38 39 40 41 41 40 39 38 36 34 32 31 29 29 29 30 32 34 37 39 43 49 53 59 63 67 73 76 81 84 88 91 92 93 93 93 93 93 92 92 91 90 89 87 84 81 76 71 63 55 51 48 46 43 41 39 38 36 34 32 31 30 29 29 29 29 30 29 27 26 25 24 26',
  '39 40 41 41 41 40 39 36 34 33 31 31 29 29 30 32 34 35 38 40 46 53 57 62 65 70 75 78 83 86 89 91 92 93 93 93 93 93 92 91 91 90 89 87 84 82 77 72 63 55 51 48 46 44 41 40 38 37 34 32 32 31 30 29 30 30 31 29 28 26 25 26 27',
  '41 41 41 41 40 37 36 34 32 32 31 31 30 31 32 34 36 38 41 43 50 57 61 66 69 74 78 82 86 87 90 91 92 93 93 93 93 93 92 91 91 90 89 87 85 82 78 74 66 58 54 50 49 46 43 42 39 36 33 31 31 31 31 32 33 34 35 32 30 29 28 28 30',
  '41 40 39 39 38 35 33 32 31 31 31 31 32 32 33 35 37 39 43 46 53 59 63 68 71 76 81 84 87 88 90 91 92 93 93 93 93 93 92 91 91 90 89 87 85 83 79 75 68 60 55 51 50 48 45 42 38 35 32 30 30 31 33 34 36 37 37 35 33 31 31 31 33',
  '41 39 38 36 35 32 31 30 30 31 32 33 34 35 35 37 40 43 48 52 57 64 67 71 74 79 84 86 88 89 90 91 92 92 93 93 93 93 92 92 91 90 89 88 86 84 80 76 70 61 56 53 52 49 45 42 37 34 30 30 29 31 37 39 42 43 43 41 38 36 36 37 39',
  '40 39 37 35 33 31 31 30 31 31 32 33 34 36 37 38 41 45 50 55 60 66 67 73 76 81 85 87 89 89 90 91 92 92 93 93 93 93 92 91 91 91 90 89 87 85 80 77 70 62 58 54 53 50 45 42 36 34 31 30 30 33 39 42 46 48 48 45 42 39 39 41 42',
  '39 38 36 34 33 33 32 32 32 33 35 36 36 37 38 39 42 46 52 57 62 67 71 76 80 84 87 88 89 90 90 91 91 92 92 92 93 93 92 92 92 91 91 89 87 85 81 77 71 65 60 55 53 50 45 41 36 33 31 30 31 36 41 45 51 54 54 51 49 46 46 47 47',
  '38 37 35 34 33 34 35 35 35 35 37 37 37 38 38 39 43 46 53 58 63 68 72 78 81 85 87 88 89 90 90 91 91 92 92 92 92 93 93 93 93 92 91 89 87 85 80 76 70 64 60 54 51 48 45 41 36 34 32 32 32 36 43 46 53 56 57 55 53 52 51 51 50',
  '35 35 34 33 32 33 34 36 38 38 38 38 38 38 38 40 43 46 54 58 64 69 73 78 82 85 87 88 89 89 90 90 91 91 92 92 93 93 93 93 92 91 89 87 85 82 77 72 66 61 58 51 48 46 45 42 37 35 34 34 34 38 46 50 57 60 62 62 61 59 59 57 52',
  '35 34 33 32 32 33 34 35 39 39 39 39 38 37 38 39 43 47 54 58 64 69 72 77 81 85 87 88 89 89 90 90 91 91 92 93 93 93 93 92 91 89 88 85 83 80 74 69 62 59 57 51 47 46 46 43 39 37 35 35 37 41 47 52 58 61 64 65 64 63 62 58 53',
  '34 34 33 33 34 36 37 38 40 40 40 39 38 37 37 39 43 47 53 58 63 67 70 76 79 83 86 87 88 89 89 90 91 91 92 93 93 92 91 90 89 88 86 83 80 78 72 66 59 56 56 52 49 47 46 44 40 38 36 36 38 42 48 53 59 62 66 68 67 65 63 59 55',
  '32 30 31 33 36 40 41 42 42 42 40 38 37 35 35 38 42 46 52 56 61 64 66 73 77 82 86 87 88 88 89 90 90 91 92 92 91 90 88 87 86 85 83 80 77 74 68 64 57 55 56 54 52 49 47 45 42 40 38 38 39 42 48 52 59 63 67 70 70 68 66 62 60',
  '30 29 31 33 36 41 43 44 43 42 40 38 36 35 35 37 41 44 50 53 59 63 65 71 75 81 85 86 87 88 88 89 90 91 91 90 89 88 86 85 84 82 80 77 74 71 65 62 56 55 55 54 52 49 47 46 43 41 39 39 40 43 48 52 59 63 67 70 70 70 68 64 62',
  '29 29 31 34 37 42 44 44 43 42 39 38 36 35 36 37 40 43 47 50 55 60 62 69 73 80 83 84 86 87 88 89 89 88 87 86 86 85 84 82 81 79 77 73 69 66 61 58 55 54 54 53 51 49 48 47 46 45 43 43 44 46 50 53 59 64 68 70 71 72 70 68 66',
  '29 30 32 35 38 42 45 45 43 42 39 38 36 35 35 37 39 41 45 48 53 59 62 68 73 78 81 83 85 86 87 88 87 86 85 84 84 84 82 80 78 76 74 71 65 62 59 57 54 53 53 52 51 49 49 49 48 48 47 48 48 51 53 55 61 65 69 71 72 72 72 71 68',
  '29 31 33 37 40 44 45 45 43 41 39 38 36 35 35 36 37 39 42 45 51 57 61 67 70 75 79 81 83 84 86 86 84 82 81 82 81 81 79 77 75 72 70 66 61 57 55 55 53 52 52 51 51 50 50 50 51 52 53 54 55 58 60 61 63 65 69 72 73 73 74 73 69',
  '30 32 34 38 41 44 45 44 43 41 39 38 36 35 34 35 36 37 40 42 48 55 59 64 68 73 76 78 81 82 84 83 82 79 79 80 79 78 76 74 72 69 66 63 60 57 55 54 52 52 51 51 51 52 52 53 54 55 56 58 60 62 64 65 66 67 70 73 74 75 74 73 69',
  '31 33 36 40 42 43 44 43 42 40 39 38 36 34 33 33 34 35 37 40 45 51 55 60 64 68 72 74 77 78 79 79 78 77 77 76 74 73 72 70 68 64 61 57 56 55 53 52 52 51 51 51 52 55 56 57 59 60 61 63 65 68 69 69 71 71 73 75 75 74 73 72 69',
  '31 33 37 41 42 43 43 42 41 40 38 38 36 34 33 33 33 34 36 39 43 49 52 57 61 65 69 71 73 74 75 75 75 74 74 73 71 69 68 66 65 60 56 54 54 53 52 52 52 52 52 52 54 57 59 61 62 63 65 66 68 71 71 70 72 73 73 74 74 72 71 70 68',
  '31 33 37 40 42 42 42 42 40 39 38 37 36 34 33 32 32 32 33 36 41 46 49 53 56 60 63 65 66 67 68 69 69 69 69 67 63 62 61 61 60 55 53 52 53 53 52 53 54 55 56 57 58 61 63 65 67 68 69 70 72 72 72 72 73 74 74 73 73 72 71 68 65',
  '30 33 37 40 41 41 42 41 40 39 36 35 35 33 33 32 32 31 32 34 39 44 46 50 53 56 58 59 61 62 63 64 65 65 64 62 59 57 56 57 56 53 52 51 52 53 53 54 56 58 59 60 61 63 65 67 69 70 71 72 73 73 73 74 74 75 75 74 74 73 71 68 64',
  '30 33 36 40 41 41 41 40 39 37 35 34 33 33 32 32 31 30 31 33 37 40 42 46 49 51 51 52 52 54 57 59 59 59 58 56 53 51 51 52 53 52 52 52 52 53 54 56 58 60 61 63 65 67 69 70 72 72 74 74 73 73 75 75 75 75 76 76 75 73 70 66 63',
  '30 32 36 40 41 42 41 39 37 36 34 33 32 32 32 32 30 30 31 33 36 39 41 44 46 48 48 48 48 50 53 55 55 54 54 53 51 50 50 51 52 52 52 53 53 54 56 57 59 61 63 64 67 70 72 72 73 74 75 74 73 74 76 76 76 76 76 76 75 73 70 66 63',
  '29 32 36 40 42 41 40 38 36 35 33 33 32 32 31 31 30 30 31 33 36 39 40 42 44 45 46 46 46 48 50 52 52 51 50 51 51 50 50 53 53 53 54 54 54 55 57 58 60 62 65 67 69 72 74 74 74 75 75 73 73 74 75 76 76 76 76 76 75 73 71 67 63',
  '30 32 36 39 41 40 39 37 35 34 33 33 32 32 31 32 31 32 32 33 36 40 41 43 44 43 43 43 44 45 46 47 47 47 48 49 51 51 51 55 55 57 57 57 58 58 58 60 63 67 68 71 72 74 76 76 75 75 75 72 72 73 73 73 74 74 74 74 74 72 70 66 61',
  '30 32 36 38 40 39 38 37 36 35 34 33 32 32 31 32 32 32 33 34 37 40 42 43 43 42 41 42 42 43 44 45 46 47 48 50 52 53 54 57 58 59 59 60 61 61 60 61 65 68 69 71 73 74 75 75 74 74 73 72 71 71 70 70 71 72 72 73 73 71 69 64 59',
  '30 32 34 36 36 37 37 37 35 34 33 33 33 33 33 33 33 33 33 34 36 39 39 40 40 39 39 40 41 42 45 47 49 52 53 54 55 55 57 59 60 60 60 61 63 63 62 62 65 67 68 71 73 74 74 72 71 71 71 70 69 67 66 67 67 68 69 69 69 67 65 62 57',
  '29 31 33 34 34 35 35 35 33 32 32 32 32 33 33 33 33 33 33 33 35 36 35 36 36 37 38 39 41 43 46 49 51 54 55 55 55 55 56 59 60 60 60 61 63 63 63 63 65 67 68 70 71 73 72 71 70 70 69 67 67 65 63 63 64 65 65 66 65 64 63 60 56',
  '29 29 29 30 31 31 31 31 31 30 30 31 30 31 32 33 32 32 31 32 33 32 32 32 32 34 36 39 43 45 47 49 52 53 54 54 54 54 55 57 58 58 58 59 61 62 63 64 66 67 68 69 69 69 70 70 70 68 65 64 62 61 59 59 59 59 59 61 61 59 57 56 52',
  '28 28 28 28 29 28 28 28 29 29 29 29 27 30 31 32 31 29 29 31 31 30 30 31 31 33 37 39 43 45 47 49 50 52 52 52 52 53 54 56 57 57 57 57 59 61 63 64 66 67 67 68 67 67 68 68 68 67 64 61 59 57 56 56 56 56 57 58 58 55 54 53 49',
  '26 26 26 26 26 25 24 25 27 27 26 26 26 27 29 29 27 27 27 28 27 28 28 29 31 34 37 40 43 45 46 47 48 48 48 49 51 52 53 55 55 56 56 56 57 59 61 63 65 65 66 66 66 67 67 66 66 65 61 58 56 54 53 53 52 52 52 52 50 48 47 46 44',
  '25 24 24 25 24 24 24 24 27 27 25 24 25 26 27 27 26 26 26 26 26 26 27 28 30 34 37 40 43 44 45 46 46 46 46 48 50 51 53 54 55 55 55 55 56 58 61 63 65 66 67 67 66 66 66 65 64 63 60 57 55 53 51 50 48 46 47 46 44 42 42 42 40',
  '24 24 24 25 25 24 25 25 27 25 24 24 24 25 24 24 25 25 25 25 25 25 25 27 28 32 36 38 40 41 43 42 42 42 43 46 48 50 51 53 54 55 55 56 57 58 61 62 65 66 66 66 66 67 63 62 60 60 58 56 54 51 47 45 41 39 38 37 36 35 36 37 37',
  '24 24 24 25 25 24 25 26 27 26 24 24 24 25 25 25 25 25 25 24 24 24 24 25 27 31 34 35 37 38 40 39 39 40 41 44 47 49 51 53 54 55 56 57 58 59 60 61 63 64 64 63 64 66 63 60 58 58 57 55 53 48 44 41 37 35 33 33 31 32 33 34 35',
  '24 24 24 25 25 26 25 27 27 27 25 25 24 25 25 25 25 26 25 25 24 24 25 25 27 29 30 31 32 34 35 35 35 38 40 44 46 48 51 53 54 56 56 57 59 59 59 60 61 61 63 62 61 63 63 60 58 57 55 52 49 44 40 37 34 32 30 28 28 28 29 31 32',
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
    const tone=mix('62703e','8c835f',clamp((slope-.18)*1.7));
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
  const furrows=cover(x+width*7.969,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*2.56;
  const u=x-(-43.75),v=z-(0),r=Math.hypot(u,v);
  const core=bell(u,v,110,110);
  y+=(1)*core;
  y=Math.min(y,95-.05*r*core);

  
  return y;
}

export function build(out,d){
  relief(out,d,9,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-21)/73-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    const field=grain(Math.floor(x/284),Math.floor(z/240));col=mix(col,'acc061',clamp(.44+.47*field+.24*fine));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

// Arch of Cabo San Lucas. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "arch_of_cabo_san_lucas",
  "title": "Arch of Cabo San Lucas",
  "anchor": [
    -109.89453,
    22.876
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -86.416,
        -82.488
      ],
      [
        86.416,
        -82.488
      ],
      [
        86.416,
        82.488
      ],
      [
        -86.416,
        82.488
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -86.416,
          -82.488
        ],
        [
          86.416,
          -82.488
        ],
        [
          86.416,
          82.488
        ],
        [
          -86.416,
          82.488
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "El Arco and the last exposed granite ribs of the peninsula. The rock bridge is open at water level between a broad buttress and a narrower seaward tower.",
  "estimates": [
    "The arch axis is estimated from the mapped narrows and coastal rock. The DEM is too coarse to resolve the span. A 17 m opening, 13 m headroom and 28 m seaward crest approximate the proportions in the open photograph.",
    "The side fractures, foam, wet rock band and coastal relief over the DEM are interpretations. The model shows the arch at a wet stage."
  ],
  "terrain": "Replace the 176 × 168 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/arch-of-cabo-san-lucas/",
      "license": "CC BY-SA 4.0",
      "facts": "A granitic arch spans the meeting point of the Pacific Ocean and the Sea of Cortez at the tip of the peninsula.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/6381/14244.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 176 by 168 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/1692148991/history/4",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "node 1692148991 v4. El Arch of Cabo San Lucas, within metres of the Qualla pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/971913656/history/10",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "way 971913656 v10. Coastal alignment and rock neck by the arch.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/621272910/history/2",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "way 621272910 v2. Isla Cerro la Bufadora to the south.",
      "date": "2026-12-27"
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Cabo_San_Lucas_Los_Arcos_3.jpg",
      "license": "CC BY-SA 3.0",
      "facts": "User:Stan Shebs. Pale jointed granite, blunt inside buttress and thinner split outer tower above a dark tide line, with a rounded opening under the bridge.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "granite": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "sea": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.29,
    "metallic": 0
  },
  "reef": {
    "slot": "trim",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 176, depth = 168;
const samples = [
  '6 5 5 5 5 5 5 5 5 5 5 5 4 4 4 4 4 4 4 3 3 3 3 3 3 3 3 3 3 3 3 3 3 2 2 4 4 6 6 7 8 8 9 9 10 10 9 9 5 4 4 3 3 2 2 2 2 2 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0',
  '6 5 5 5 5 5 5 5 5 5 5 5 4 4 4 4 4 4 4 3 3 3 3 3 3 3 3 3 3 3 3 3 3 2 2 4 4 6 6 7 8 8 9 9 10 10 9 9 5 4 4 3 3 2 2 2 2 2 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0',
  '6 5 5 5 5 5 5 5 5 5 5 5 5 4 4 4 4 4 4 4 4 3 3 3 3 3 3 3 3 3 3 4 4 6 6 8 8 10 10 12 14 14 15 15 14 14 13 13 10 5 5 3 3 3 3 2 2 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0',
  '6 5 5 5 5 5 5 5 5 5 5 5 5 4 4 4 4 4 4 4 4 3 3 3 3 3 3 3 3 3 3 4 4 6 6 8 8 10 10 12 14 14 15 15 14 14 13 13 10 5 5 3 3 3 3 2 2 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0',
  '6 5 5 5 5 5 6 6 6 6 5 5 5 5 5 5 5 4 4 4 4 4 3 3 3 3 3 3 3 3 3 5 5 8 8 13 13 16 16 18 19 19 18 18 17 17 15 15 12 9 9 4 4 3 3 3 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0',
  '6 5 5 5 5 5 6 6 6 6 5 5 5 5 5 5 5 4 4 4 4 4 3 3 3 3 3 3 3 3 3 5 5 8 8 13 13 16 16 18 19 19 18 18 17 17 15 15 12 9 9 4 4 3 3 3 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0',
  '6 6 6 6 6 6 7 7 7 7 7 7 5 5 5 5 5 5 5 4 4 4 4 4 4 4 4 4 4 4 6 8 8 13 13 19 19 19 19 18 17 17 17 17 16 16 14 14 12 9 9 5 5 3 3 2 2 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '11 10 10 10 10 10 9 9 9 9 9 9 7 6 6 5 5 5 5 5 5 5 6 6 6 6 7 7 7 7 9 14 14 20 20 21 21 18 18 16 15 15 15 15 14 14 13 13 11 8 8 5 5 3 3 2 2 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '11 10 10 10 10 10 9 9 9 9 9 9 7 6 6 5 5 5 5 5 5 5 6 6 6 6 7 7 7 7 9 14 14 20 20 21 21 18 18 16 15 15 15 15 14 14 13 13 11 8 8 5 5 3 3 2 2 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '18 16 16 17 17 17 16 16 14 14 12 12 8 5 5 5 5 5 5 6 6 6 8 8 9 9 10 10 10 10 12 20 20 21 21 19 19 17 17 15 14 14 13 13 13 13 11 11 10 7 7 5 5 3 3 2 2 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '18 16 16 17 17 17 16 16 14 14 12 12 8 5 5 5 5 5 5 6 6 6 8 8 9 9 10 10 10 10 12 20 20 21 21 19 19 17 17 15 14 14 13 13 13 13 11 11 10 7 7 5 5 3 3 2 2 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '26 24 24 23 23 23 21 21 18 18 14 14 10 7 7 7 7 8 8 9 9 10 10 10 12 12 13 13 14 14 17 21 21 20 20 18 18 15 15 14 13 13 11 11 11 11 10 10 8 6 6 4 4 3 3 3 3 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '26 24 24 23 23 23 21 21 18 18 14 14 10 7 7 7 7 8 8 9 9 10 10 10 12 12 13 13 14 14 17 21 21 20 20 18 18 15 15 14 13 13 11 11 11 11 10 10 8 6 6 4 4 3 3 3 3 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '33 31 31 29 26 26 23 23 19 19 16 16 12 10 10 11 11 13 13 15 15 16 16 16 15 15 15 15 18 18 20 21 21 20 20 17 17 14 14 12 11 11 10 10 9 9 9 9 6 4 4 3 3 2 2 3 3 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '33 31 31 29 26 26 23 23 19 19 16 16 12 10 10 11 11 13 13 15 15 16 16 16 15 15 15 15 18 18 20 21 21 20 20 17 17 14 14 12 11 11 10 10 9 9 9 9 6 4 4 3 3 2 2 3 3 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '38 35 35 33 28 28 25 25 22 22 19 19 16 16 16 19 19 21 21 23 23 24 23 23 19 19 17 17 18 18 20 21 21 21 21 18 18 14 14 11 9 9 8 8 7 7 6 6 5 3 3 2 2 3 3 3 3 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '38 35 35 33 28 28 25 25 22 22 19 19 16 16 16 19 19 21 21 23 23 24 23 23 19 19 17 17 18 18 20 21 21 21 21 18 18 14 14 11 9 9 8 8 7 7 6 6 5 3 3 2 2 3 3 3 3 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '41 39 39 35 31 31 28 28 24 24 23 23 23 23 23 25 25 27 27 29 29 29 28 28 25 25 24 24 23 23 21 20 20 18 18 17 17 15 15 13 11 11 7 7 5 5 4 4 4 3 3 2 2 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '41 39 39 35 31 31 28 28 24 24 23 23 23 23 23 25 25 27 27 29 29 29 28 28 25 25 24 24 23 23 21 20 20 18 18 17 17 15 15 13 11 11 7 7 5 5 4 4 4 3 3 2 2 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '47 45 45 41 37 37 33 33 31 31 30 30 29 28 28 27 27 29 29 31 31 31 30 30 28 28 26 26 24 24 22 21 21 18 18 15 15 13 13 10 6 6 4 4 3 3 3 3 3 2 2 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '47 45 45 41 37 37 33 33 31 31 30 30 29 28 28 27 27 29 29 31 31 31 30 30 28 28 26 26 24 24 22 21 21 18 18 15 15 13 13 10 6 6 4 4 3 3 3 3 3 2 2 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '52 50 50 47 43 43 39 39 37 37 33 33 28 25 25 23 23 25 25 27 27 27 26 26 24 24 23 23 21 21 20 19 19 15 15 9 9 6 6 5 4 4 3 3 2 2 2 2 2 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '57 55 55 53 48 48 44 44 39 39 33 33 27 22 22 20 20 21 21 23 23 23 21 21 20 20 18 18 17 17 18 16 16 14 14 7 7 3 3 2 3 3 3 3 2 2 3 3 3 2 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '57 55 55 53 48 48 44 44 39 39 33 33 27 22 22 20 20 21 21 23 23 23 21 21 20 20 18 18 17 17 18 16 16 14 14 7 7 3 3 2 3 3 3 3 2 2 3 3 3 2 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '61 59 59 55 51 51 47 47 40 40 33 33 27 21 21 18 18 17 17 19 19 19 18 18 16 16 15 15 16 16 16 14 14 11 11 7 7 3 3 2 3 3 3 3 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '61 59 59 55 51 51 47 47 40 40 33 33 27 21 21 18 18 17 17 19 19 19 18 18 16 16 15 15 16 16 16 14 14 11 11 7 7 3 3 2 3 3 3 3 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '64 61 61 57 54 54 48 48 40 40 33 33 26 21 21 16 16 13 13 15 15 15 13 13 12 12 13 13 14 14 13 11 11 9 9 7 7 4 4 2 3 3 2 2 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '64 61 61 57 54 54 48 48 40 40 33 33 26 21 21 16 16 13 13 15 15 15 13 13 12 12 13 13 14 14 13 11 11 9 9 7 7 4 4 2 3 3 2 2 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '67 64 64 60 59 59 52 52 44 44 34 34 26 20 20 15 15 10 10 11 11 11 10 10 11 11 13 13 12 12 10 8 8 7 7 5 5 3 3 2 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '67 64 64 60 59 59 52 52 44 44 34 34 26 20 20 15 15 10 10 11 11 11 10 10 11 11 13 13 12 12 10 8 8 7 7 5 5 3 3 2 3 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '70 68 68 65 61 61 53 53 46 46 37 37 28 21 21 14 14 9 9 8 8 7 9 9 10 10 11 11 10 10 8 7 7 5 5 4 4 3 3 3 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '70 68 68 65 61 61 53 53 46 46 37 37 28 21 21 14 14 9 9 8 8 7 9 9 10 10 11 11 10 10 8 7 7 5 5 4 4 3 3 3 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '74 72 72 68 60 60 52 52 44 44 36 36 30 21 21 13 13 8 8 6 6 5 7 7 9 9 9 9 8 8 6 6 6 5 5 4 4 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '74 72 72 68 60 60 52 52 44 44 36 36 30 21 21 13 13 8 8 6 6 5 7 7 9 9 9 9 8 8 6 6 6 5 5 4 4 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '74 72 72 67 60 60 53 53 43 43 35 35 27 20 20 13 13 8 8 5 5 5 4 4 5 5 7 7 7 7 6 5 5 4 4 3 3 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '74 72 72 67 60 60 53 53 43 43 35 35 27 20 20 13 13 8 8 5 5 5 4 4 5 5 7 7 7 7 6 5 5 4 4 3 3 3 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '72 70 70 65 59 59 52 52 45 45 36 36 26 18 18 11 11 6 6 5 5 4 4 4 4 4 4 4 5 5 6 4 4 3 3 3 3 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '72 70 70 65 59 59 52 52 45 45 36 36 26 18 18 11 11 6 6 5 5 4 4 4 4 4 4 4 5 5 6 4 4 3 3 3 3 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '71 68 68 63 57 57 50 50 44 44 37 37 29 18 18 9 9 5 5 4 4 4 4 4 3 3 3 3 3 3 4 4 4 3 3 2 2 1 1 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '69 66 66 62 55 55 49 49 42 42 34 34 28 19 19 8 8 5 5 4 4 4 3 3 3 3 3 3 2 2 2 2 2 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '69 66 66 62 55 55 49 49 42 42 34 34 28 19 19 8 8 5 5 4 4 4 3 3 3 3 3 3 2 2 2 2 2 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '65 63 63 58 50 50 43 43 35 35 27 27 20 15 15 9 9 4 4 4 4 3 3 3 3 3 2 2 2 2 1 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '65 63 63 58 50 50 43 43 35 35 27 27 20 15 15 9 9 4 4 4 4 3 3 3 3 3 2 2 2 2 1 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '58 55 55 51 43 43 35 35 27 27 19 19 12 8 8 6 6 3 3 3 3 3 2 2 2 2 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '58 55 55 51 43 43 35 35 27 27 19 19 12 8 8 6 6 3 3 3 3 3 2 2 2 2 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '50 46 46 43 35 35 27 27 20 20 12 12 6 4 4 3 3 3 3 3 3 3 2 2 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '50 46 46 43 35 35 27 27 20 20 12 12 6 4 4 3 3 3 3 3 3 3 2 2 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '44 40 40 35 28 28 18 18 12 12 5 5 2 3 3 3 3 2 2 3 3 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '44 40 40 35 28 28 18 18 12 12 5 5 2 3 3 3 3 2 2 3 3 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '40 35 35 29 22 22 12 12 6 6 4 4 3 3 3 2 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '40 35 35 29 22 22 12 12 6 6 4 4 3 3 3 2 2 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '36 32 32 25 15 15 9 9 4 4 2 2 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '36 32 32 25 15 15 9 9 4 4 2 2 3 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '34 30 30 22 13 13 6 6 3 3 2 2 1 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '34 30 30 22 13 13 6 6 3 3 2 2 1 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '28 24 24 15 6 6 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '23 16 16 9 4 4 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '23 16 16 9 4 4 2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '17 11 11 6 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '17 11 11 6 3 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '9 6 6 4 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '9 6 6 4 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 5 5 6 8 8 6 6 2 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 5 5 6 8 8 6 6 2 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 3 5 5 9 9 13 15 15 14 14 7 7 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 2 3 3 5 5 9 9 13 15 15 14 14 7 7 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 3 6 6 10 10 15 15 20 22 22 18 18 10 10 3 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 3 6 6 10 10 15 15 20 22 22 18 18 10 10 3 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 2 4 4 8 8 14 14 19 19 25 28 28 21 21 11 11 4 4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 2 4 4 8 8 14 14 19 19 25 28 28 21 21 11 11 4 4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 7 7 14 14 20 20 25 25 32 32 32 22 22 9 9 3 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 7 7 14 14 20 20 25 25 32 32 32 22 22 9 9 3 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 6 14 14 21 21 27 27 32 32 38 36 36 21 21 8 8 3 3 1 0 0 0 0 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
// Recover a continuous hillside between rounded DEM cells.
const field=samples.map((row,j)=>row.map((val,i)=>{
  let count=0,sum=0;
  for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){
    const y=samples[j+b]?.[i+a];
    if(y===undefined)continue;
    const w=(5-Math.abs(a))*(5-Math.abs(b));
    sum+=w*y;count+=w;
  }
  return sum/count;
}));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(field[j])*(1-v+j) + lerp(field[j+1])*(v-j);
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
    const tone=mix('a9947a','c4b6a6',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[57,105,1784,9592][d];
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
function inside(x,z,ring){
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes;
  }
  return yes;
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

const bedColor='5a5549';
const coast=[[-107,70],[-103,66],[-102,63],[-98,62],[-94,62],[-92,63],[-89,63],[-84,60],[-83,55],[-80,45],[-78,38],[-76,34],[-75,30],[-71,26],[-68,21],[-58,16],[-55,13],[-54,4],[-47,-5],[-44,-9],[-39,-10],[-35,-10],[-34,-7],[-35,-4],[-31,-5],[-31,-3],[-24,-1],[-15,2],[-9,7],[-1,15],[4,15],[11,10],[11,6],[10,1],[8,-2],[3,-1],[1,-2],[1,-5],[-2,-10],[-3,-12],[-6,-20],[-5,-23],[-9,-27],[-10,-29],[-4,-29],[0,-33],[3,-34],[7,-37],[10,-43],[13,-44],[15,-41],[20,-41],[26,-44],[29,-48],[29,-53],[32,-57],[34,-60],[36,-62],[39,-67],[37,-71],[38,-74],[38,-78],[34,-80],[30,-78],[27,-79],[29,-80],[27,-81],[25,-84],[23,-85],[19,-85],[18,-82],[14,-83],[10,-80],[2,-71],[-2,-68],[-17,-68],[-20,-74],[-22,-78],[-23,-76],[-21,-72],[-22,-68],[-26,-70],[-29,-72],[-31,-70],[-33,-73],[-35,-77],[-36,-79],[-39,-81],[-42,-79],[-45,-75],[-49,-68],[-52,-68],[-55,-66],[-58,-66],[-61,-69],[-65,-70],[-68,-71],[-66,-73],[-70,-77],[-77,-81],[-74,-83],[-77,-86],[-81,-87],[-78,-89],[-75,-87],[-71,-87],[-67,-89],[-66,-92],[-65,-98],[-64,-101],[-70,-99],[-75,-97],[-79,-99],[-81,-97],[-83,-99],[-83,-103],[-80,-108],[-78,-112],[-82,-115],[-79,-121],[-77,-127],[-81,-130],[-86,-125],[-89,-121],[-143,-101],[-155,106]],stack=[[18,59],[1,58],[-10,69],[-19,79],[-22,101],[-19,116],[-21,132],[-14,139],[-2,136],[9,129],[22,121],[27,114],[33,104],[29,93],[24,91],[22,89],[22,80],[28,73],[25,65],[18,59]];
const angle=.909,c=Math.cos(angle),s=Math.sin(angle);
function land(x,z){
  const u=c*x+s*z,v=c*z-s*x;
  return inside(x,z,stack)||(u<-12&&inside(x,z,coast)&&!(u>-25&&Math.abs(v)<7&&(u+25)>.8*Math.abs(v)+7));
}
export function build(out,d){
  relief(out,d,-9,(x,z,h)=>{
    if(!land(x,z))return 0;
    const rock=35*bell(x+19,z+25,19,20)+26*bell(x-13,z+58,18,19)+20*bell(x-5,z-88,18,25);
    const fault=cover(x+z*.29,z,8);
    const jointing=4.6*fault+2.8*cover(x,z,4.3)+4*cover(x+z*.8,z*.53,14);
    const cliff=h+fade(x,z)*(rock+jointing);
    return Math.max(2,cliff);
  },(x,y,z,slope)=>{
    const p=cover(x,z,17),q=cover(x,z,5);
    if(y<.36){
      const shore=clamp(1-Math.hypot(x*.65,z)/52)+.5*bell(x-9,z-63,33,23);
      return ['sea',mix('12436f','30afab',.23+.73*shore+.32*p+.09*q)];
    }
    if(y<2.9)return ['reef',mix('3c484b','a7ceca',clamp(1-y/3)*.88)];
    return ['granite',mix('695549','e2be91',.47+.35*p+.24*q+.17*cover(x,y*2,9))];
  });
  // Vertical sections run from the seaward buttress back into the cliff.
  // Positive soffit heights leave the tidal passage clear.
  const form=[[19,-3,8,2],[16,-3,17,6],[13,-3,25,7.5],[11,-3,28,7],[9,-3,25,6.8],[8,5,23,6],[7,8.4,22.1,5],[4.5,11.2,22.6,5.2],[1,12.8,24,5.6],[-2.9,12.6,27,6.4],[-6.7,10.9,31,7.2],[-9,7,34,9],[-10,-3,35,11],[-15,-3,39,13],[-23,-3,41,15],[-31,-3,33,12]];
  const count=[8,13,20,33][d];
  const mesh=form.map(([u,lo,hi,depth],j)=>Array.from({length:count},(_,k)=>{
    const t=k*2*Math.PI/count,y=(lo+hi)/2+(hi-lo)*.5*Math.cos(t);
    const v=depth*Math.sin(t)*(1+.086*grain(j,k))+.45*grain(j,8);
    return [u*c-v*s,y+.47*grain(k,j),u*s+v*c];
  }));
  solid(out,'granite',mesh,(k,j)=>mix('594d43','e1bc93',.58+.16*grain(j*.5,72)+.12*grain(k*.34,j*.53)+.1*grain(k,j)));
  // Splintered outer faces of the two piers.
  const teeth=[[13,4,3.2,24],[15,-3.2,3.6,21],[11,-.6,2.2,29],[-17,8,5,34],[-22,-9,5,39],[-14,-6,3,28],[-24,12,4,24],[-26,-14,4,21]];
  for(const [u,v,w,h] of teeth.slice(0,[1,5,8,8][d])){
    const layers=[[-3,1],[1,1.04],[h*.47,.84],[h*.91,.53],[h,.21]];
    const rock=layers.map(([y,r],j)=>Array.from({length:7},(_,k)=>{
      const t=k*2*Math.PI/7,a=u+w*r*Math.cos(t)-.044*y,b=v+w*r*Math.sin(t)+.3*grain(j,k);
      return [a*c-b*s,y+.32*grain(k,u),a*s+b*c];
    }));
    solid(out,'reef',rock,(i,j)=>j<=0?rgb('3e4140'):mix('705846','cdac88',.52+.46*grain(i,u)));
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

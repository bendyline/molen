// Magnetic Hill. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.67,0.33],
  "id": "magnetic_hill_illusion",
  "title": "Magnetic Hill",
  "anchor": [
    -64.889696,
    46.136319
  ],
  "heading": 0,
  "elevation": 73,
  "groundCutout": {
    "outline": [
      [
        -319.15,
        -301.474
      ],
      [
        319.15,
        -301.474
      ],
      [
        319.15,
        301.474
      ],
      [
        -319.15,
        301.474
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "description": "The gentle road dip on the wooded northwest edge of Moncton. The illusion depends on viewing direction.",
  "estimates": [
    "Excerpt around the story location. Width enlarged at coarse detail. Ground cover, bank texture and small-scale grading are estimated.",
    "Anchor corrected from story coordinates using the mapped road through the attraction and the encyclopedia entry. No illusion simulation.",
    "Roadside trees and marker height and location are illustrative."
  ],
  "terrain": "Replace the 650 × 614 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/46.136319/-64.889696","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Route feature 35184469878111 sampled in the local tile. Curves simplified between control points.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/magnetic-hill-illusion/",
      "license": "CC BY-SA 4.0",
      "facts": "Magnetic Hill location and landscape context. The gentle road dip on the wooded northwest edge of Moncton. The illusion depends on viewing direction.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Magnetic_Hill_(Moncton)",
      "license": "CC BY-SA 4.0",
      "facts": "Coordinates of the gravity hill correct the story location, which is several kilometres south of this attraction.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/10477/11639.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 650 by 614 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/10477/11640.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 650 by 614 m centred at the model anchor, north up.",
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

const width = 650, depth = 614;
const samples = [
  '106 106 105 104 104 104 104 104 103 103 102 102 101 101 100 99 99 98 97 96 96 96 96 96 95 94 95 94 93 94 94 93 93 92 91 91 90 90 90 89 89 89 88 87 87 87 87 87 86 86 86 85 85 84 84 84 83 83 82 82 82 82 81 80 80 80 80 79 78 79 78 78 77',
  '106 105 105 104 103 103 103 103 103 102 101 101 101 100 99 99 98 97 97 96 95 95 95 95 95 94 94 94 93 93 93 93 92 91 91 90 89 89 89 89 89 88 87 87 86 86 86 86 85 85 85 84 83 83 83 83 83 82 81 81 81 81 80 79 79 79 79 78 78 78 77 77 77',
  '106 105 105 104 102 102 102 102 101 101 100 100 99 99 98 98 98 97 96 95 95 94 94 94 94 93 93 93 93 92 92 92 92 91 90 90 89 89 88 89 88 87 87 87 86 85 85 85 84 84 84 83 83 83 82 82 82 81 81 81 80 80 80 79 78 78 78 77 77 78 77 77 77',
  '106 105 105 104 102 102 102 102 100 100 100 99 98 98 97 97 97 96 95 95 94 94 94 94 93 93 93 93 93 92 92 92 91 90 90 90 89 88 88 88 87 87 87 87 86 85 85 85 84 84 84 83 83 83 82 82 82 81 81 81 80 80 80 79 78 78 78 77 77 78 77 77 77',
  '106 104 104 103 102 102 101 101 100 99 98 98 97 96 95 95 95 95 95 94 93 93 93 93 93 92 92 92 92 91 91 91 90 89 89 89 89 88 87 86 86 86 86 86 85 84 84 84 84 84 83 82 82 82 81 81 81 81 81 80 79 79 79 79 78 77 77 77 77 77 76 76 76',
  '105 104 103 103 102 101 101 101 99 98 98 97 96 96 95 94 95 94 94 93 93 92 93 93 92 92 92 92 91 91 90 90 90 89 89 89 88 87 87 86 86 86 86 85 85 84 84 84 84 83 82 82 82 82 81 81 81 81 80 79 79 78 79 79 78 77 77 77 77 77 76 76 76',
  '105 104 104 103 101 100 100 100 99 98 97 96 95 95 94 94 94 93 93 93 92 92 92 92 91 91 91 91 91 90 89 89 89 88 88 88 87 87 87 87 86 85 85 85 85 84 83 83 83 83 82 81 81 81 81 80 80 80 79 79 78 78 78 78 77 77 76 76 76 77 76 76 75',
  '105 104 103 102 101 100 99 99 99 98 96 95 95 94 93 93 92 92 92 92 91 91 91 90 90 90 90 90 90 89 88 88 88 88 88 87 86 86 86 86 85 84 84 84 84 83 83 82 82 82 82 81 80 80 80 80 79 78 78 78 78 78 77 77 77 77 76 76 76 76 75 75 75',
  '105 104 103 101 101 100 99 99 98 97 96 95 94 94 93 92 92 91 91 92 91 90 90 90 90 90 90 90 90 89 88 88 88 88 87 86 86 86 86 86 85 83 83 84 84 83 82 81 82 82 82 81 80 80 80 79 78 78 78 78 78 77 76 77 77 76 76 76 76 76 75 74 75',
  '105 103 102 101 100 100 99 98 96 96 95 94 93 93 92 91 91 90 90 91 90 89 89 89 89 89 89 89 89 88 87 87 87 87 86 85 85 85 85 84 83 83 83 83 83 82 81 81 81 81 81 80 79 79 79 78 78 78 77 77 77 76 76 76 76 76 75 75 75 75 74 74 74',
  '105 103 102 101 100 100 99 97 96 95 95 94 93 92 92 91 90 90 90 90 90 89 88 88 88 89 89 88 88 88 87 86 86 86 85 85 85 85 85 84 83 83 83 82 82 82 81 81 80 80 80 79 79 79 78 78 78 78 77 77 76 76 76 76 76 75 75 75 75 74 74 74 74',
  '105 103 102 101 100 100 98 97 96 95 94 93 92 92 91 91 90 90 90 89 89 88 87 87 87 87 87 87 86 86 86 85 85 84 85 85 85 84 84 83 83 83 82 82 82 81 81 81 80 80 79 79 79 79 78 78 77 77 77 76 76 75 76 76 75 75 75 75 74 74 74 74 74',
  '105 103 102 101 100 99 98 97 96 95 93 92 92 92 91 91 90 90 89 88 88 88 87 86 86 86 86 86 85 85 85 85 84 84 84 84 84 84 83 82 82 82 81 81 81 80 80 80 80 80 79 78 78 78 78 78 77 76 76 76 75 75 75 75 75 74 74 74 74 73 73 73 73',
  '104 103 102 101 100 99 98 96 96 95 93 92 92 92 91 90 89 89 88 87 87 87 86 85 85 85 85 85 84 84 84 84 83 83 83 83 83 83 82 82 81 81 81 81 80 80 80 79 79 79 79 77 77 77 78 77 76 75 76 76 75 75 75 74 74 73 74 74 74 73 73 73 72',
  '104 103 102 101 100 99 98 96 95 95 93 92 91 91 90 90 89 88 87 86 86 85 86 85 85 85 84 84 84 84 84 84 83 82 83 83 82 81 82 81 81 81 81 80 80 80 79 78 79 79 79 77 77 77 77 76 76 75 75 76 75 75 74 73 73 73 74 74 73 73 73 72 72',
  '104 103 102 101 100 99 98 96 95 95 93 92 90 90 90 90 89 88 87 86 85 85 85 85 85 84 83 83 83 83 83 83 82 82 82 82 81 81 81 81 81 80 80 80 79 79 79 78 78 78 78 77 76 76 76 76 76 75 75 75 74 74 74 73 73 73 73 73 73 72 72 72 71',
  '103 103 102 101 100 99 98 96 95 95 93 92 91 90 89 89 89 89 87 86 85 85 84 85 84 83 82 82 82 82 82 82 81 81 81 81 81 81 80 81 80 79 79 79 78 78 78 78 77 77 77 77 76 75 75 76 75 74 74 74 73 73 73 73 73 72 72 72 72 71 72 72 71',
  '103 103 102 101 100 99 98 96 95 95 93 92 91 90 89 89 89 89 87 86 85 84 84 84 84 83 82 82 82 82 81 81 81 81 81 81 81 81 80 80 80 79 79 79 78 78 78 78 77 77 77 76 75 75 75 75 75 74 74 74 73 73 73 73 72 72 72 72 72 71 72 72 71',
  '103 102 101 100 99 99 98 96 95 95 93 92 92 91 90 90 89 88 87 86 85 84 83 82 82 82 82 82 81 81 80 80 80 80 80 80 80 80 79 79 79 79 78 78 78 77 77 77 77 77 76 76 75 75 75 74 74 74 74 74 73 73 73 72 72 72 72 71 71 71 71 71 70',
  '103 102 101 100 99 99 98 96 96 95 93 92 92 91 91 90 89 88 87 86 85 84 83 82 82 82 82 81 81 80 80 80 80 79 79 79 79 79 79 79 79 78 78 78 78 77 76 77 77 76 76 76 75 75 75 74 74 74 74 73 73 73 72 72 72 72 72 71 70 71 71 70 69',
  '102 101 101 100 99 99 98 97 96 95 93 92 92 91 90 90 89 88 87 86 85 84 83 82 82 81 81 81 80 79 80 80 79 78 78 78 78 78 78 78 78 77 77 77 77 76 76 76 76 76 75 75 74 74 74 74 74 73 73 73 72 72 72 72 71 71 71 70 70 70 70 70 69',
  '102 101 101 100 98 98 98 97 96 95 93 92 92 91 90 90 89 88 87 86 85 84 83 81 81 81 80 80 79 78 79 79 78 78 78 78 78 78 78 77 77 77 76 76 76 76 76 76 75 75 75 75 74 74 74 74 73 73 73 73 72 72 72 71 71 71 70 70 70 70 69 69 69',
  '102 101 101 99 98 98 98 97 96 95 93 92 91 91 91 90 89 89 87 86 85 84 83 81 81 81 80 79 78 78 78 78 78 78 78 78 78 78 78 77 77 77 76 75 76 76 76 76 75 75 75 75 74 74 74 73 73 73 73 72 72 71 71 71 71 71 70 70 70 69 69 69 69',
  '102 101 100 99 98 98 98 97 96 95 94 93 91 91 91 91 90 89 87 86 85 84 83 81 81 80 79 79 78 77 77 77 77 77 77 77 77 77 77 76 76 76 75 75 75 75 75 75 74 74 74 74 73 73 73 73 73 72 72 72 71 70 70 70 70 70 69 69 69 68 68 68 68',
  '102 101 100 99 98 98 98 97 95 95 94 93 92 92 91 91 90 89 87 86 86 84 83 81 81 80 79 79 78 77 76 76 77 77 77 76 76 76 76 76 75 75 75 74 75 75 75 74 73 73 74 74 73 73 73 73 72 72 72 72 71 70 70 70 70 69 68 69 69 68 67 67 68',
  '102 101 100 99 98 98 97 96 95 95 94 93 93 93 91 91 90 89 88 87 86 84 83 81 81 80 79 78 78 77 76 76 77 77 76 76 76 76 76 75 75 75 74 74 75 75 74 73 73 73 74 74 73 73 73 72 72 72 72 72 71 70 70 70 69 69 68 69 69 68 67 67 68',
  '101 100 100 99 98 98 97 96 95 95 94 93 93 93 92 90 90 89 88 87 86 84 83 81 81 80 78 78 77 76 76 76 76 76 76 75 75 75 75 75 75 74 74 74 74 74 74 73 73 73 73 73 73 72 72 72 72 71 71 71 70 69 69 69 69 69 68 68 68 67 67 67 67',
  '100 99 99 99 98 98 97 96 95 95 94 93 93 93 92 91 90 89 88 87 86 84 83 81 81 80 78 77 76 76 76 75 76 76 75 74 74 75 75 75 74 73 73 74 74 73 73 73 72 72 72 72 72 71 72 72 71 70 70 70 69 69 69 68 68 68 67 67 67 66 66 67 67',
  '100 99 99 99 98 97 97 96 95 95 94 93 93 93 92 92 91 90 88 87 86 84 83 81 81 80 77 76 76 76 75 75 76 75 75 74 74 74 75 74 73 73 73 73 74 73 73 73 72 72 72 72 71 71 72 71 70 70 70 70 69 69 68 68 68 67 67 67 67 66 66 66 67',
  '100 99 99 98 97 97 96 96 95 95 94 93 93 92 92 92 91 90 88 87 86 85 83 81 81 80 77 76 76 75 75 75 75 75 75 74 74 74 74 73 73 73 73 73 73 72 72 72 72 72 72 71 71 71 71 71 70 70 70 70 69 69 68 67 67 67 67 66 66 66 66 66 66',
  '99 98 98 97 97 97 96 96 95 94 93 93 93 92 92 91 91 90 88 87 87 85 83 81 81 80 77 76 76 75 75 75 74 74 74 74 74 73 73 73 73 72 72 72 72 71 71 71 71 71 71 70 70 70 70 70 70 69 69 69 69 68 68 66 66 66 66 65 65 65 66 65 65',
  '99 98 97 97 97 97 96 95 94 94 93 93 93 92 91 91 90 89 88 87 86 85 83 81 81 80 77 76 76 75 75 75 74 74 74 74 73 73 73 73 73 72 72 72 72 71 71 71 71 71 71 70 70 70 70 70 70 69 69 69 68 68 67 66 66 66 66 65 65 65 65 65 64',
  '99 98 98 97 96 96 95 94 94 94 93 93 92 91 91 91 90 89 88 87 86 84 83 81 81 80 77 76 76 75 74 74 74 74 74 74 73 73 73 72 72 72 72 72 71 71 71 71 71 71 71 70 70 70 70 70 69 69 69 69 68 68 67 66 66 66 65 65 65 65 64 64 64',
  '98 98 97 96 95 95 95 94 94 93 93 92 91 91 91 91 90 89 88 87 86 84 83 81 81 80 78 77 76 75 74 74 74 74 74 73 73 73 73 72 72 71 72 71 70 70 70 70 70 70 70 70 69 70 69 69 69 69 68 68 68 67 66 66 66 65 64 64 64 64 63 63 63',
  '98 97 97 96 95 95 95 94 93 93 92 91 91 91 91 91 90 89 88 87 86 84 83 81 81 80 78 77 76 75 74 74 74 74 74 73 73 73 73 72 72 71 71 71 70 70 70 70 70 70 70 69 69 69 69 69 69 68 68 68 67 66 66 66 65 64 64 64 64 63 63 63 63',
  '97 96 96 96 95 95 95 94 93 92 92 91 91 91 91 90 89 88 88 87 86 84 83 81 81 80 78 78 77 76 75 75 74 74 74 73 73 73 72 72 72 71 70 70 70 70 70 69 70 70 70 69 68 68 69 69 68 67 68 68 67 66 66 65 65 64 63 63 63 63 63 63 63',
  '97 96 96 96 95 95 95 94 92 92 92 91 91 91 90 90 89 88 88 86 86 84 83 81 81 80 78 77 77 76 76 75 74 74 74 73 73 72 72 72 72 71 70 70 70 70 69 69 70 70 70 69 68 68 69 68 67 67 67 68 67 66 65 65 64 64 63 63 63 63 63 63 63',
  '97 96 96 96 95 95 95 93 92 92 91 91 91 91 90 90 89 88 87 86 85 84 83 81 81 80 78 78 77 76 76 76 75 74 74 73 72 72 72 72 72 71 70 70 70 69 69 69 69 69 69 69 68 68 68 68 68 67 67 67 66 65 65 64 64 64 63 62 62 62 62 62 62',
  '96 96 96 96 95 95 94 93 92 92 91 91 91 91 90 89 88 88 87 86 85 84 83 81 81 80 79 78 77 76 76 76 75 74 74 73 72 72 71 71 71 71 70 70 69 69 69 69 68 68 69 69 68 68 68 68 67 67 67 66 65 65 64 63 64 63 62 61 61 61 61 61 61',
  '96 96 96 96 95 94 93 93 92 92 91 91 90 90 89 88 88 88 87 86 85 84 83 81 80 80 79 78 77 76 76 76 75 74 74 73 72 72 71 71 71 71 71 70 69 69 69 69 68 68 69 69 68 68 68 67 67 67 67 66 65 64 63 63 63 62 62 61 61 61 61 61 61',
  '96 96 96 95 94 93 93 93 92 92 91 90 90 89 88 88 88 87 86 86 85 84 83 81 81 80 79 78 77 76 76 76 75 74 74 73 72 72 71 71 71 71 70 70 69 69 69 68 68 68 68 68 68 68 67 67 67 67 66 66 65 64 62 62 62 62 62 61 61 61 61 61 61',
  '95 95 95 94 94 94 93 93 92 91 90 90 89 89 88 88 88 87 86 85 85 84 83 82 81 80 79 79 77 77 76 76 75 75 74 74 73 72 72 71 71 71 70 70 69 68 68 68 68 68 67 67 67 67 67 67 67 67 66 65 65 63 62 62 62 62 61 61 61 60 60 60 60',
  '95 95 95 94 94 93 93 92 91 91 90 89 89 89 88 88 87 86 85 85 85 84 83 82 82 80 79 79 78 77 77 76 75 75 75 74 73 73 73 72 71 71 71 70 69 68 68 68 68 68 67 67 67 67 67 67 66 66 65 65 64 63 62 62 62 61 61 61 61 60 60 60 60',
  '95 95 95 94 93 93 92 91 91 91 90 89 89 88 88 88 87 86 86 85 84 84 83 82 82 81 79 79 78 77 77 77 76 75 75 74 73 73 73 72 72 71 70 70 69 68 68 68 68 68 67 67 67 67 67 67 66 65 65 65 64 63 62 62 62 61 61 61 61 60 60 60 60',
  '94 94 94 93 92 92 92 91 91 90 90 89 89 89 88 88 87 86 86 85 84 83 82 82 82 81 80 79 78 77 77 77 76 75 75 74 73 73 73 72 72 71 70 69 69 68 68 67 67 67 67 66 66 66 66 66 66 65 65 65 64 62 62 61 61 61 61 61 60 60 60 59 59',
  '94 94 94 93 92 92 92 91 90 90 89 89 89 89 88 88 87 86 86 85 84 83 82 82 82 81 80 79 78 77 77 77 76 75 75 74 73 73 72 72 72 71 70 69 69 68 68 67 67 67 67 66 66 66 66 66 66 65 65 64 63 62 62 61 61 61 61 60 60 60 59 59 59',
  '94 94 94 93 92 92 92 91 90 90 89 89 89 88 88 87 86 86 86 85 84 83 82 82 82 81 80 79 78 77 77 77 76 75 75 74 73 73 72 72 72 71 70 69 69 68 68 67 67 67 67 66 66 66 66 65 65 65 65 64 63 62 62 61 61 61 61 60 60 60 59 59 59',
  '94 94 93 92 92 92 92 91 90 90 89 89 88 87 87 87 86 86 85 84 83 82 82 82 82 81 80 79 78 77 77 77 76 75 75 74 73 73 72 72 72 71 70 69 68 68 67 67 67 67 66 66 66 65 66 65 65 65 65 64 63 62 62 61 61 61 61 60 60 60 59 59 58',
  '93 93 93 92 92 92 92 91 90 90 89 88 87 87 87 87 86 85 85 84 83 83 82 82 82 81 80 79 78 77 77 77 76 75 75 74 73 73 72 72 72 71 70 69 68 67 67 67 67 67 66 66 65 65 65 65 65 65 64 64 63 62 62 61 61 61 61 60 60 60 59 59 58',
  '92 92 92 92 91 91 91 90 89 89 89 88 88 87 87 86 85 85 85 84 83 83 83 82 82 81 79 79 78 77 77 77 76 75 75 74 73 73 72 71 71 70 69 69 68 67 67 67 66 66 66 66 65 65 64 64 64 64 64 64 63 62 62 62 61 61 61 60 60 60 59 59 58',
  '92 92 92 92 91 91 91 90 89 89 89 88 87 87 86 85 85 85 85 84 83 83 83 82 82 81 79 78 78 77 77 77 76 75 75 74 73 73 72 71 70 70 69 69 68 67 67 67 66 66 66 66 65 65 64 64 64 64 64 64 63 62 62 62 62 61 61 60 60 60 59 59 58',
  '92 92 92 91 91 91 91 90 89 89 88 87 86 86 86 86 85 85 85 84 83 83 82 82 82 81 79 79 78 77 77 77 76 75 75 74 73 73 73 72 71 70 69 69 68 67 67 66 66 66 66 65 65 65 64 64 64 64 64 64 63 62 62 62 62 62 61 60 60 60 59 59 58',
  '91 91 91 90 90 91 90 90 89 88 87 87 86 86 86 86 85 85 84 83 83 82 82 82 81 80 79 79 78 77 77 77 76 75 75 74 73 73 73 72 71 70 69 69 68 67 67 66 66 66 65 64 64 64 64 64 64 64 64 63 63 62 62 62 62 62 61 60 60 60 59 59 58',
  '91 91 91 90 90 90 90 89 88 88 87 86 86 86 86 86 85 84 84 83 82 82 82 81 80 80 79 79 78 77 77 77 76 75 75 74 73 73 73 72 71 70 69 69 68 67 67 66 66 66 65 64 64 64 64 64 64 64 63 63 63 62 62 62 62 62 61 60 60 60 59 59 58',
  '91 91 91 90 90 90 89 88 87 87 87 86 86 86 85 85 85 84 84 83 82 82 81 81 81 80 79 79 78 77 76 76 75 75 75 74 73 73 72 71 71 70 69 69 68 67 67 66 65 65 65 64 64 64 64 64 64 64 63 63 63 62 62 62 62 62 61 60 60 60 59 59 58',
  '90 90 90 90 90 89 88 88 87 86 87 86 85 86 85 84 84 84 83 83 82 81 81 81 81 80 79 78 77 77 76 76 75 75 74 74 73 72 72 71 71 70 69 69 68 67 67 66 65 65 64 64 64 63 63 63 64 63 63 63 63 62 62 61 61 61 61 60 60 60 59 59 58',
  '89 89 89 89 88 88 88 87 86 86 86 85 85 85 84 84 84 83 83 83 83 82 81 81 80 80 79 78 77 76 76 76 75 74 74 73 72 72 72 71 71 70 69 69 68 67 67 66 65 64 64 64 63 63 63 63 63 63 63 63 62 62 62 61 61 61 61 60 60 60 59 59 58',
  '88 88 88 88 87 87 87 86 85 85 85 85 85 84 83 83 84 83 83 83 83 82 81 80 80 80 79 78 77 76 76 76 75 74 74 73 72 72 71 71 71 70 69 69 68 67 67 66 64 64 64 64 63 63 63 62 62 63 63 63 62 62 62 61 61 61 61 60 60 60 59 59 58',
  '87 87 87 87 86 86 86 86 85 84 84 85 84 83 83 83 84 83 83 82 82 81 80 80 80 79 79 78 77 76 76 76 75 75 74 73 72 72 71 71 71 70 69 68 67 67 66 65 65 64 64 64 63 63 63 62 62 62 63 62 62 62 61 61 61 61 61 60 60 59 59 59 59',
  '87 86 86 86 85 85 85 85 84 84 84 84 84 83 83 83 83 82 82 82 81 80 80 80 80 79 78 78 77 76 76 76 75 74 74 73 72 72 71 71 71 70 69 68 67 66 66 65 65 65 64 63 63 63 62 62 62 62 62 62 62 61 61 61 61 61 61 60 60 59 59 59 59',
  '85 84 84 84 84 84 84 83 83 83 83 83 83 83 82 82 82 81 81 81 81 81 80 79 79 78 77 77 77 76 76 75 74 73 73 73 73 72 71 71 70 69 68 68 67 66 66 65 64 64 63 62 63 63 62 62 62 61 61 61 62 61 61 61 61 61 60 59 59 59 59 59 58',
  '84 83 83 84 84 83 83 83 82 82 82 82 83 83 82 81 81 81 81 81 81 80 79 79 79 78 77 77 76 76 75 74 74 73 73 73 72 71 71 70 69 69 69 68 67 66 65 64 64 64 63 62 62 63 62 62 62 61 61 61 62 61 61 60 60 61 60 59 59 59 59 58 58',
  '83 83 83 83 83 83 82 82 82 82 82 82 82 82 81 81 81 81 81 81 80 79 79 79 79 78 77 77 76 75 74 74 74 73 73 72 71 71 70 69 69 69 68 68 67 65 64 64 64 64 63 62 62 62 62 62 62 61 61 61 61 61 61 60 60 60 60 59 59 59 58 58 58',
  '82 82 82 81 81 82 81 80 81 81 81 81 81 81 80 80 80 80 80 80 80 80 79 78 78 78 77 77 76 75 75 75 74 73 72 71 70 70 70 70 69 68 68 67 66 65 64 64 64 64 63 62 61 61 61 61 61 61 61 60 60 60 60 60 59 59 59 59 59 58 57 57 57',
  '82 81 81 81 80 80 80 80 80 80 80 80 80 80 80 80 80 80 80 80 80 79 79 78 78 78 77 77 76 75 75 75 74 74 72 71 70 70 70 69 68 68 67 67 66 65 65 64 64 64 63 62 61 61 61 61 61 61 60 60 60 60 60 60 59 59 59 59 59 58 57 57 57',
  '81 80 80 80 79 78 79 80 79 79 79 79 79 79 80 80 80 80 80 80 79 78 78 78 78 78 77 76 76 75 74 74 74 73 72 71 70 69 69 68 68 68 67 66 66 65 64 64 64 64 63 62 61 61 61 61 61 61 60 60 60 60 60 59 59 59 59 59 59 58 57 57 57',
  '80 79 79 78 78 78 78 78 78 78 78 78 78 78 79 79 79 78 78 78 78 78 78 77 77 77 76 76 75 74 74 74 73 73 71 70 69 69 68 68 68 67 66 66 65 64 64 64 63 63 62 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 58 57 57 57 56 56 56',
  '80 79 78 78 78 78 77 77 77 78 78 78 78 77 78 79 79 78 78 78 78 78 77 77 76 77 76 76 75 74 74 73 73 72 71 70 69 68 68 68 67 66 66 66 65 64 64 63 63 62 61 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 57 56 56 57 56 56 56',
  '80 78 78 78 78 78 77 77 77 77 78 78 77 77 77 78 78 78 78 78 78 78 77 76 76 76 76 76 75 74 73 73 72 72 71 70 69 69 68 67 66 66 66 66 65 64 64 63 62 62 61 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 57 56 56 57 56 56 56',
  '80 78 77 77 77 77 77 76 76 76 77 77 77 77 77 77 77 77 77 77 77 77 77 76 76 75 75 75 74 73 73 73 72 72 71 70 69 69 69 68 66 66 66 65 64 63 63 63 62 62 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 58 57 56 56 56 56 56 55',
  '80 79 78 77 76 77 77 76 75 76 76 77 77 77 77 77 77 77 77 77 76 77 77 76 75 75 75 74 73 73 72 72 72 71 70 70 69 69 69 68 67 66 65 64 63 63 63 63 62 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 58 57 57 56 56 56 56 56 55',
  '80 79 78 77 76 76 76 76 75 75 76 76 76 76 76 76 76 76 76 76 76 76 76 75 75 75 74 74 73 72 71 71 71 71 70 69 69 69 68 67 67 66 65 64 63 63 63 62 61 61 61 60 60 60 60 60 60 59 59 59 58 58 58 58 57 57 57 56 56 56 56 56 55',
  '80 79 78 77 76 76 76 76 75 75 75 75 75 75 75 75 75 75 75 75 75 75 74 74 75 74 73 73 72 71 71 70 70 70 69 68 68 68 67 67 67 66 65 63 63 62 62 61 61 61 61 60 60 60 60 60 59 59 59 59 58 58 58 57 57 57 57 57 56 56 56 56 56',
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
    const tone=mix('516e39','727259',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[68,116,1004,7508][d];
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
const route=[[11,43],[-61,-63],[-234,-334]];
function distance(x,z){
  return reach(x,z,route)[0];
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

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*15.262,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.79;
  
  return y;
}

export function build(out,d){
  relief(out,d,44,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(55))/51-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    const dst=distance(x,z),r=Math.max(4.8,width/[39,80,160,285][d]);if(dst<r)return ['rock',rgb('686567')]; if(dst<r*1.5)col=mix(col,'d3b183',.54);
    return ['rock',col];
  });
  if(d>=1){
    const count=[0,15,38,60][d];
    for(let side of [-1,1])for(let j=0;j<count;j++){
      const t=(j+.2)/count;
      const x=6-191*t+side*(18+8*grain(j,side)),z=31-299*t;
      const y=ground(x,z,height(x,z))-site.elevation;
      const h=10+5*grain(side,j);
      pillar(out,'rock',x,z,[0,4,6,8][d],[[y-4,2.4],[y+3,4.2],[y+h,.26]],(k,l)=>mix('224434','527144',.54+grain(j,l)*.45));
    }
    pillar(out,'rock',5,39,6,[[ground(5,39,height(5,39))-site.elevation-4,.26],[ground(5,39,height(5,39))-site.elevation+2.2,.24]],'f6f3e9');
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

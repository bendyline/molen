// Jade Spring Hill. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [1.48,0.34],
  "id": "jade_spring_hill",
  "title": "Jade Spring Hill",
  "anchor": [
    116.24213,
    39.99268
  ],
  "heading": 0,
  "elevation": 130,
  "groundCutout": {
    "outline": [
      [
        -765.96,
        -854.34
      ],
      [
        765.96,
        -854.34
      ],
      [
        765.96,
        854.34
      ],
      [
        -765.96,
        854.34
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "description": "Wooded Jade Spring Hill with the historic octagonal Yufeng Pagoda rising above its crest.",
  "estimates": [
    "Only the general wooded landform and an interpretation of the historic pagoda at the crest are represented. Tower width, detail and exact position are approximate."
  ],
  "terrain": "Replace the 1560 × 1740 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {
      "url": "https://qualla.com/jade-spring-hill/",
      "license": "CC BY-SA 4.0",
      "facts": "Jade Spring Hill location and landscape context. Wooded Jade Spring Hill with the historic octagonal Yufeng Pagoda rising above its crest.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Jade_Peak_Pagoda",
      "license": "CC BY-SA 4.0",
      "facts": "Seven-storey brick and stone tower with an octagonal base, 30 m tall.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13481/6202.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1560 by 1740 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13482/6202.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1560 by 1740 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13481/6203.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1560 by 1740 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/13482/6203.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1560 by 1740 m centred at the model anchor, north up.",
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

const width = 1560, depth = 1740;
const samples = [
  '73 73 71 69 68 68 69 70 71 71 71 71 70 68 68 66 65 64 64 64 64 61 60 61 62 62 62 60 60 62 63 62 62 61 58 57 56 56 56 55 54 55 56 57 57 57 57 57 59 60 59 59 57 56 55 55 54 54 55 55 56 56 57 58 58 58 58 58 58 58 58 59 59',
  '71 69 68 66 65 65 67 70 70 71 71 71 69 68 67 65 64 62 62 63 62 60 60 61 62 62 62 60 60 61 62 61 61 61 59 57 57 57 57 56 54 54 56 57 58 57 57 58 59 60 60 58 57 56 55 55 55 55 55 55 56 56 57 58 58 59 59 58 58 58 58 59 59',
  '67 64 63 62 61 62 64 67 68 68 68 68 67 67 67 65 64 62 62 61 60 59 60 61 62 62 62 60 60 60 59 60 60 60 58 57 57 57 57 56 54 54 55 56 57 57 57 57 58 58 58 58 56 56 55 55 55 55 56 56 57 57 58 58 59 59 58 58 57 58 58 59 59',
  '66 63 63 62 61 60 63 65 66 66 66 66 65 66 66 65 65 63 62 60 60 58 59 60 61 61 61 60 60 60 60 60 60 60 58 57 57 58 58 56 54 54 54 56 57 57 57 56 57 58 57 57 57 56 55 56 56 56 56 56 57 58 58 58 58 58 57 57 57 58 58 59 59',
  '64 63 63 63 60 59 60 63 65 66 64 64 63 64 65 65 64 63 62 60 59 58 58 60 60 60 60 61 60 60 60 61 62 63 61 60 59 60 60 59 56 54 54 54 56 56 56 56 57 57 57 57 57 57 56 56 56 56 56 56 57 57 58 58 58 58 57 57 57 58 59 59 59',
  '65 64 64 63 61 60 61 63 65 66 65 64 64 62 62 62 62 61 60 60 59 59 58 58 58 59 60 61 61 60 61 63 66 68 68 67 67 67 67 66 61 56 53 53 54 54 54 54 56 56 56 56 55 55 56 56 55 55 55 55 56 56 56 57 57 58 57 57 58 59 59 60 60',
  '65 63 63 63 61 61 62 63 65 66 65 65 63 61 60 60 60 60 59 59 60 59 58 57 57 58 60 61 61 62 63 65 69 73 74 75 76 76 73 71 65 58 55 55 54 54 54 54 56 56 55 55 55 54 54 55 54 54 54 55 56 56 56 58 58 58 58 58 58 59 59 59 59',
  '64 62 62 62 62 62 63 63 65 64 64 63 61 59 59 59 59 59 59 59 60 59 59 57 56 57 57 59 61 63 65 68 74 78 82 84 84 82 78 74 67 61 57 56 55 54 54 55 56 56 56 55 55 54 53 54 53 53 53 54 56 56 56 58 59 59 59 59 58 59 59 59 59',
  '63 61 61 62 62 62 63 63 63 62 61 60 58 59 59 59 59 60 61 61 60 60 59 58 56 56 56 59 61 64 68 74 82 87 91 91 89 85 80 75 69 63 59 56 55 55 56 56 57 56 56 56 56 55 53 53 53 53 53 54 56 56 57 58 59 61 60 59 58 58 59 59 59',
  '61 61 61 60 61 62 61 62 61 59 57 57 58 59 59 59 59 60 61 61 60 60 59 58 57 58 58 60 64 69 77 85 93 98 98 96 93 85 78 73 67 61 57 55 55 56 57 58 57 57 55 56 55 54 54 53 53 53 53 54 56 57 57 59 59 59 59 59 58 58 58 59 59',
  '60 60 59 59 60 61 61 61 60 58 57 56 56 58 59 60 59 60 60 60 60 59 59 58 58 59 60 62 68 74 82 91 99 102 102 98 93 84 76 69 63 58 55 54 55 56 58 58 57 56 55 55 55 54 54 54 54 54 54 55 56 56 57 58 58 58 58 58 57 58 58 59 59',
  '60 59 58 57 59 61 61 60 60 59 58 57 57 59 59 59 58 58 60 60 59 59 59 59 59 60 61 66 73 81 89 96 102 106 104 97 92 84 74 66 61 57 55 54 55 56 56 57 56 55 55 55 54 54 55 56 56 56 56 56 57 57 57 56 56 56 56 56 56 56 57 57 57',
  '60 59 58 57 58 59 60 60 61 60 59 59 59 59 59 57 55 56 58 59 58 58 59 59 59 60 63 70 77 85 92 101 108 110 106 97 90 81 72 66 61 58 56 56 56 56 55 55 54 54 54 54 54 55 56 58 58 58 57 56 57 57 57 55 55 55 54 54 55 56 56 56 56',
  '60 60 59 58 57 58 59 60 61 60 59 59 60 60 58 56 54 56 57 57 57 57 58 59 59 60 64 70 77 83 90 100 109 110 106 97 90 81 72 65 60 59 57 57 56 56 55 54 54 54 54 54 55 55 57 58 58 58 57 56 57 57 57 56 55 55 54 54 55 56 56 56 55',
  '60 60 59 59 58 58 59 60 60 60 60 60 61 61 59 57 57 56 56 56 56 56 57 57 57 59 63 68 74 80 87 94 102 106 105 98 92 83 72 64 60 59 58 57 57 56 55 54 54 54 55 55 55 55 57 58 58 58 57 56 55 55 56 55 55 54 54 54 55 56 56 55 55',
  '60 59 59 59 58 58 59 59 59 59 59 60 61 62 61 61 60 59 57 56 56 56 56 56 56 58 62 67 71 75 80 85 92 98 100 97 93 85 74 64 59 58 58 55 55 56 55 54 54 54 55 55 55 55 56 57 58 57 56 55 54 54 54 54 54 53 52 53 55 57 57 57 56',
  '59 59 58 58 58 59 59 59 59 59 59 60 61 62 62 61 60 59 57 57 57 57 57 57 57 58 61 65 69 71 75 80 86 92 95 95 92 86 76 66 60 57 55 54 55 55 54 54 54 54 56 56 55 55 56 57 57 57 55 54 54 54 54 54 54 53 52 53 54 56 57 57 57',
  '59 58 58 58 59 59 60 60 59 60 60 61 61 60 60 60 59 58 57 58 59 59 59 59 59 59 61 65 68 69 71 76 82 87 90 91 90 86 77 67 61 57 56 55 56 56 54 54 54 54 55 56 55 54 55 56 56 55 55 55 55 55 55 54 54 53 53 53 54 56 56 56 57',
  '60 58 58 58 59 59 60 60 59 60 61 61 61 60 60 59 59 57 56 58 59 60 60 60 60 61 62 64 67 68 70 73 78 83 86 88 88 85 77 69 63 60 59 58 58 56 55 54 54 54 55 55 54 54 55 55 55 55 55 55 55 55 55 55 54 53 53 53 54 56 56 56 56',
  '60 59 59 59 60 60 60 60 60 60 60 60 60 60 60 59 59 57 57 58 60 61 62 63 63 62 63 64 64 65 66 70 76 80 84 86 85 82 75 69 66 63 62 62 61 59 57 56 54 54 54 54 54 54 54 55 55 56 56 56 56 56 56 56 55 53 53 53 54 56 56 56 56',
  '60 59 59 58 59 59 60 59 58 59 59 60 60 60 60 59 59 58 57 57 59 61 63 65 65 64 65 65 64 64 66 70 74 79 84 85 85 81 74 71 67 65 64 63 63 61 58 56 55 55 55 56 56 56 56 56 56 56 57 57 57 57 56 55 54 53 52 53 54 55 56 56 56',
  '59 58 57 58 59 59 59 58 58 58 59 60 60 60 60 59 59 57 57 57 59 61 64 65 65 66 66 66 66 67 69 73 77 81 85 87 86 82 76 74 69 65 63 62 63 62 59 57 56 55 56 57 56 56 56 56 56 56 57 57 57 56 55 54 54 52 52 53 53 55 55 55 54',
  '58 57 57 57 58 57 58 58 58 58 59 60 61 62 61 61 60 58 57 56 58 61 63 65 65 66 66 67 70 74 79 82 84 85 88 91 91 88 85 80 74 68 64 62 62 61 60 58 56 56 57 58 58 58 58 58 57 57 56 56 56 55 54 52 52 52 52 53 53 54 53 53 52',
  '58 58 57 58 58 57 58 58 58 59 59 59 61 62 62 61 60 59 58 57 57 60 63 65 66 66 66 67 72 79 85 88 88 89 92 94 95 94 91 86 79 71 65 63 61 61 60 58 55 55 57 59 60 60 60 59 58 58 57 56 55 54 53 51 50 51 51 52 53 53 52 52 51',
  '58 58 59 59 59 58 58 58 58 58 58 59 60 61 61 60 59 58 58 57 57 59 62 66 67 67 67 69 73 81 89 92 94 95 97 99 100 99 95 89 81 73 67 63 61 61 59 58 56 56 57 59 60 60 60 60 59 58 57 56 55 54 53 51 51 50 50 51 52 52 52 51 51',
  '58 58 58 59 60 60 60 58 58 58 58 58 58 58 57 57 58 58 59 58 59 62 65 67 67 68 70 73 78 84 90 97 101 105 108 111 109 103 94 85 77 71 65 63 62 61 59 58 57 57 57 58 60 60 59 59 58 58 57 56 55 54 53 52 52 51 50 50 51 51 51 52 53',
  '58 57 56 58 59 60 61 60 59 59 59 59 58 56 56 56 57 59 60 60 60 62 65 66 66 66 69 74 78 83 89 96 102 107 111 114 113 105 92 81 73 67 64 62 61 61 59 57 58 58 58 58 60 60 58 58 57 57 57 57 56 55 53 53 52 51 49 49 50 51 52 53 55',
  '57 56 56 56 58 60 63 62 61 60 59 59 58 56 56 57 58 60 60 60 60 61 62 63 63 64 67 72 75 80 86 94 101 106 110 113 113 106 92 79 71 65 62 61 61 61 58 57 58 58 58 59 60 60 59 58 57 57 57 57 56 55 54 53 52 49 48 48 48 50 53 55 56',
  '57 57 56 56 58 60 62 62 61 61 60 59 59 57 57 58 59 59 60 59 59 59 60 60 61 62 66 69 71 76 83 91 98 104 108 112 113 108 95 80 70 65 60 59 60 60 58 57 57 58 59 60 61 61 59 58 57 56 56 56 56 56 54 52 51 49 47 47 48 51 53 55 56',
  '58 59 59 58 58 59 59 59 59 59 58 58 58 57 57 57 59 59 59 59 59 58 58 59 60 63 67 69 70 71 77 85 92 98 105 112 114 110 101 88 73 65 62 59 57 59 58 55 56 57 58 59 60 60 59 57 56 56 55 56 56 56 55 53 51 50 49 49 52 53 55 56 56',
  '59 60 60 60 58 58 58 58 58 58 57 57 58 57 56 57 57 58 59 59 60 58 57 58 60 63 68 70 69 70 74 81 88 95 106 114 114 110 102 91 76 69 64 60 58 59 56 55 55 56 57 58 58 58 57 56 56 56 56 56 56 56 55 54 53 53 52 52 54 55 55 56 56',
  '59 59 60 59 58 58 58 58 58 56 56 57 57 56 56 55 55 57 58 60 60 58 56 56 59 62 66 68 68 70 75 83 92 103 115 119 117 114 106 94 84 76 69 63 60 57 54 54 55 55 57 57 57 56 55 55 55 54 56 56 55 55 54 53 53 55 55 55 55 55 54 54 55',
  '59 59 59 59 58 58 58 58 57 56 55 55 55 56 57 56 56 58 58 59 57 53 53 55 57 60 63 66 70 74 81 89 100 114 124 128 128 124 116 108 97 88 78 68 62 55 53 52 54 55 57 58 58 56 54 55 54 54 55 55 54 53 51 51 52 54 54 54 54 54 54 54 53',
  '59 59 59 59 58 58 57 58 57 56 55 54 54 56 57 57 57 58 59 58 54 50 52 56 58 59 62 66 71 77 83 91 101 110 120 130 133 130 124 119 109 97 86 74 65 59 56 54 54 55 57 58 58 56 55 55 55 54 54 54 53 52 51 51 52 53 53 53 53 54 54 53 53',
  '59 59 58 58 58 57 58 58 57 56 55 54 54 56 56 57 56 58 59 57 54 52 54 58 61 62 64 67 71 77 83 90 100 108 118 130 134 133 131 127 119 108 97 85 74 65 61 59 56 56 57 57 56 53 54 54 54 53 53 53 52 52 53 53 53 53 53 53 53 54 54 53 52',
  '58 59 57 57 57 56 56 57 57 56 55 55 55 57 58 56 56 58 59 60 58 57 59 62 65 66 66 67 69 75 79 85 93 102 112 125 132 139 140 134 127 117 108 98 81 72 65 59 57 57 56 55 54 53 52 53 52 52 51 51 52 53 53 54 54 55 54 53 53 55 54 53 53',
  '57 58 57 57 56 56 55 56 56 56 55 55 56 58 58 56 57 58 59 60 60 59 62 64 66 66 67 67 67 70 75 82 88 97 108 121 130 139 142 137 129 120 111 100 83 73 64 57 56 55 55 54 53 53 52 53 52 52 51 51 52 53 53 54 54 55 54 53 54 55 55 54 54',
  '56 56 56 56 55 55 55 55 56 56 56 56 57 59 58 57 57 57 58 59 60 60 62 65 66 67 67 66 66 68 73 79 86 95 107 119 128 134 137 136 128 118 109 96 84 72 64 57 55 54 53 53 53 53 53 53 53 52 52 52 53 54 54 54 54 55 54 54 55 56 56 56 56',
  '57 57 58 58 58 57 56 56 57 57 57 58 59 60 60 59 59 59 59 60 60 61 61 64 65 67 67 67 67 69 74 79 86 94 107 117 121 124 127 125 118 108 98 92 83 73 64 57 54 54 52 52 53 54 55 55 54 54 54 54 54 55 55 55 54 53 54 55 56 57 57 57 57',
  '58 59 60 60 60 59 58 58 58 58 58 59 59 60 61 61 61 61 60 61 62 63 63 64 65 66 67 68 68 70 74 79 85 94 105 116 118 118 117 113 108 100 93 88 80 71 63 57 54 54 53 52 54 55 56 56 55 55 55 55 55 55 55 55 54 53 54 54 55 56 56 57 57',
  '59 60 61 62 62 61 60 60 59 59 59 59 59 61 62 62 62 63 62 61 62 64 65 65 65 66 66 68 69 70 74 78 85 94 105 113 114 111 107 102 97 91 87 81 75 67 62 57 54 53 54 55 56 57 56 56 56 57 57 57 56 56 56 55 55 54 54 54 53 53 54 56 56',
  '59 60 61 62 61 61 60 60 59 59 59 59 59 61 61 62 62 63 62 61 62 65 66 66 65 66 67 68 70 71 74 78 86 95 105 107 105 102 97 93 87 83 78 71 67 64 61 58 55 54 55 57 58 58 56 55 55 57 58 58 57 57 57 56 55 54 54 54 52 52 53 54 55',
  '58 58 58 59 59 58 58 58 58 58 58 59 59 60 60 60 61 62 60 60 62 65 67 66 65 65 68 70 72 74 76 82 90 96 98 97 93 89 84 80 76 72 67 63 61 59 59 59 57 56 57 59 58 56 54 53 53 56 57 58 58 58 57 56 55 54 54 53 52 52 52 53 53',
  '57 57 57 57 57 56 58 58 58 59 59 59 59 59 59 60 60 60 60 60 62 64 65 64 63 65 67 71 75 76 79 87 91 95 94 90 86 82 78 73 71 68 65 62 59 57 58 58 58 58 59 60 58 56 53 52 53 55 57 58 59 59 57 55 54 54 54 54 53 53 53 54 54',
  '57 57 57 57 56 56 57 58 58 59 59 59 59 59 59 59 59 60 60 60 62 64 64 63 63 64 67 71 75 78 82 86 88 89 88 84 81 76 71 68 67 66 64 61 58 57 57 57 58 58 60 60 59 56 53 52 52 55 57 59 60 59 57 54 54 54 54 54 53 53 55 56 56',
  '57 57 57 56 56 56 56 58 57 57 59 58 58 58 58 57 58 59 59 60 60 62 62 63 64 65 68 71 75 78 79 79 80 80 78 75 72 68 65 63 62 63 62 58 56 55 55 56 58 58 59 60 59 57 54 53 52 54 56 58 60 59 57 55 56 55 54 53 52 52 55 57 56',
  '57 57 56 56 56 56 57 57 56 55 56 56 57 57 57 57 57 58 58 59 60 61 62 63 64 66 68 71 74 75 75 75 75 73 69 67 65 63 61 59 60 61 60 57 54 53 55 56 58 58 59 59 58 57 55 52 52 53 56 57 59 59 58 56 56 56 55 53 51 52 53 54 54',
  '57 57 56 56 56 56 57 57 56 55 55 56 57 57 57 57 57 58 59 60 60 62 64 64 65 66 68 71 73 74 74 74 72 68 63 61 60 59 58 57 59 61 60 57 53 53 55 56 58 58 58 58 57 56 54 53 51 52 54 57 58 58 58 56 56 56 55 53 52 52 52 52 54',
  '57 57 56 56 55 57 57 57 57 56 56 56 56 58 58 57 57 59 60 60 60 62 65 67 67 67 68 71 73 75 75 74 71 66 62 58 58 58 57 57 60 61 60 57 55 54 55 56 58 58 58 57 56 56 55 55 54 54 55 56 57 57 57 57 57 56 54 53 52 52 52 52 53',
  '56 56 55 54 54 55 56 56 57 57 57 57 57 58 58 58 58 58 59 59 59 62 67 69 69 69 69 70 73 74 75 76 74 68 64 59 57 55 56 57 59 60 59 58 56 55 56 56 57 58 57 56 56 56 56 56 55 55 55 56 56 56 56 57 57 56 54 52 52 53 54 53 53',
  '55 55 54 54 54 54 55 55 56 57 57 57 57 58 58 58 58 58 59 59 59 61 67 70 70 69 69 70 72 73 74 76 76 71 66 60 57 55 56 56 58 59 59 58 57 56 56 56 57 58 58 57 56 56 56 56 55 55 55 56 56 56 56 56 57 56 54 52 52 55 55 54 54',
  '54 54 54 54 54 54 54 54 55 56 57 57 57 57 57 58 58 59 59 59 59 60 65 68 69 70 70 71 71 73 74 76 76 72 68 61 57 56 58 58 57 58 58 59 58 57 55 55 57 57 58 58 57 57 56 56 56 56 56 56 56 55 55 56 55 55 54 52 53 55 56 55 55',
  '55 55 55 55 55 55 55 55 55 55 55 56 56 56 56 58 58 59 60 59 58 58 63 68 71 70 70 70 70 71 73 75 74 71 68 63 61 60 61 60 58 57 58 59 59 58 57 56 57 57 58 58 57 57 55 55 55 55 55 56 56 56 55 54 54 55 55 54 54 56 56 55 55',
  '56 56 56 56 56 56 56 56 55 55 55 55 55 56 56 57 58 59 59 59 58 58 62 67 70 70 69 70 70 71 73 74 73 71 68 64 61 59 61 61 59 58 58 59 59 59 58 57 57 57 57 57 57 57 54 54 54 54 55 56 56 55 54 53 53 55 56 55 55 56 55 55 55',
  '56 56 56 56 56 56 56 56 55 55 54 54 54 54 55 56 57 58 59 59 59 60 62 66 69 70 69 70 71 72 75 74 72 69 66 61 59 58 60 61 59 58 57 58 59 59 58 58 57 57 57 57 57 57 54 53 54 54 55 56 56 55 53 52 53 55 56 56 56 55 53 53 54',
  '56 56 56 55 55 55 55 56 54 54 54 54 54 54 54 55 55 56 58 61 61 62 64 67 68 70 70 71 72 75 77 75 69 64 61 58 57 58 59 59 57 56 57 56 57 57 58 58 57 56 56 58 59 58 56 55 54 54 53 55 56 55 52 52 53 54 55 55 55 53 52 51 52',
  '56 56 55 55 54 55 55 55 55 54 55 55 55 55 55 55 55 55 58 61 62 64 65 67 68 68 68 69 72 75 75 71 66 62 59 58 58 58 59 57 56 56 56 56 56 57 57 57 56 56 56 59 60 59 56 55 54 53 53 54 55 54 53 53 53 54 54 54 54 52 51 51 51',
  '55 55 55 54 54 54 55 56 56 56 56 56 56 56 56 56 56 56 58 61 64 66 66 65 65 64 64 65 68 71 70 66 62 60 59 60 60 59 59 57 56 56 56 56 56 57 57 56 55 55 57 59 60 59 57 55 54 54 54 55 55 55 54 55 55 55 55 54 53 52 51 51 52',
  '56 56 54 53 54 54 56 56 56 56 55 55 55 57 57 56 56 56 58 61 64 65 65 63 61 60 60 59 63 65 65 62 59 60 61 62 62 60 58 56 55 56 57 58 56 57 58 58 57 56 58 60 59 58 55 54 54 53 54 55 55 55 56 57 58 56 55 54 52 51 51 50 50',
  '56 55 53 53 53 54 55 56 56 56 55 55 56 57 56 56 56 55 58 60 62 64 63 62 60 60 58 58 60 62 62 60 59 61 62 62 61 59 56 55 55 56 57 57 56 56 58 59 59 57 58 59 59 57 54 54 54 53 54 55 55 55 56 58 58 57 55 54 52 51 50 50 50',
  '56 55 53 53 52 53 55 56 56 56 55 56 56 56 56 56 56 56 57 59 61 61 62 61 61 59 58 57 59 61 61 59 59 60 60 60 58 56 55 55 54 55 56 56 55 56 59 60 59 58 56 57 58 57 55 55 54 54 54 55 55 55 56 58 58 58 56 55 54 52 50 50 51',
  '55 54 54 54 53 53 55 55 55 56 56 56 55 54 55 55 56 56 56 58 59 60 60 61 61 59 57 57 59 60 60 59 58 59 58 57 56 55 55 54 53 54 56 56 55 55 57 59 59 57 54 54 56 56 56 55 55 55 55 56 56 56 57 58 58 57 56 55 54 52 51 51 51',
  '55 55 54 54 54 54 55 55 55 56 57 56 55 54 54 54 54 55 56 57 57 58 59 60 60 59 58 58 59 60 60 58 57 56 56 55 55 54 53 51 51 53 56 57 55 55 56 57 57 56 54 53 55 55 55 55 56 56 57 57 57 57 57 58 57 56 56 55 54 52 51 51 51',
  '56 55 55 55 55 56 56 56 56 57 57 56 56 55 54 54 54 54 56 57 57 58 59 59 59 59 58 57 57 58 58 57 56 56 55 54 54 53 51 50 49 52 55 57 57 57 57 57 58 57 55 54 53 54 55 56 56 56 57 57 57 57 56 56 56 56 56 55 54 53 51 51 51',
  '56 56 55 55 57 57 57 57 57 57 57 56 56 55 55 54 54 54 55 57 57 58 59 59 58 58 57 56 56 55 56 55 55 56 55 54 53 53 51 50 49 51 55 57 58 58 57 57 58 58 57 56 54 54 55 56 56 56 57 57 57 56 56 56 56 56 56 56 55 53 52 51 51',
  '56 56 56 56 57 57 57 57 57 57 56 57 57 55 55 54 54 53 54 56 57 59 60 59 58 56 56 54 54 54 54 53 54 54 55 55 54 53 53 52 51 52 54 56 56 57 56 56 57 58 58 58 57 56 56 56 56 56 56 57 57 56 56 56 55 56 57 56 55 54 53 52 52',
  '57 57 57 57 57 57 56 56 57 56 56 56 56 56 56 55 55 55 55 57 58 59 60 59 58 56 55 54 54 53 53 53 54 55 55 55 55 55 54 53 52 52 53 53 53 54 53 54 56 57 58 58 57 57 57 56 56 56 56 57 57 57 57 56 56 56 57 57 56 55 54 52 52',
  '55 57 57 57 57 57 57 56 56 56 56 55 56 56 56 56 55 56 56 58 58 59 60 59 59 57 56 54 54 53 53 53 54 55 55 55 55 55 54 54 53 52 52 52 52 53 53 54 56 57 57 58 58 57 57 56 56 56 56 57 57 58 57 56 56 56 57 57 56 55 54 52 52',
  '53 54 56 56 57 57 58 57 55 55 55 55 56 56 56 57 56 56 56 59 60 61 61 59 58 57 56 54 53 53 53 53 54 55 55 54 54 54 54 53 52 51 51 52 53 55 55 55 56 56 57 58 57 57 57 57 55 55 56 56 57 58 58 57 56 56 56 56 56 55 54 52 52',
  '53 54 56 56 57 58 59 57 55 55 55 56 56 56 56 56 56 55 56 58 60 61 61 59 58 56 55 54 53 53 53 53 54 54 54 53 54 54 53 52 50 50 51 53 55 56 56 56 56 56 57 58 58 57 56 56 55 55 55 56 57 57 57 57 57 56 56 56 56 55 54 52 52',
  '55 56 56 56 57 58 58 58 56 55 56 56 56 56 56 56 55 54 55 57 58 60 61 59 58 56 56 54 53 54 54 54 54 54 54 53 54 54 53 52 51 51 52 54 55 55 56 56 56 56 58 58 58 57 56 56 55 55 56 56 57 57 57 57 56 56 56 56 56 55 54 53 52',
  '58 58 58 57 57 58 57 57 57 56 57 57 57 57 57 55 55 53 54 55 57 59 59 58 57 57 56 56 55 55 55 56 55 54 54 53 53 52 52 51 50 51 51 52 53 54 55 55 56 57 58 58 59 58 56 56 56 56 57 58 57 57 57 56 56 56 56 57 57 56 55 54 53',
  '60 60 59 57 56 56 56 56 57 57 57 57 57 57 57 56 55 54 54 54 55 57 58 58 58 58 57 56 56 55 55 55 54 53 53 52 52 51 50 50 50 50 51 51 51 52 53 54 55 56 57 58 59 58 57 57 57 57 57 57 57 57 57 56 56 55 56 57 57 57 56 56 55',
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
  const coverMap='ggggdggggggg.rd.ddd..dggd.ddddgd..dd...rs.gggggggd...grsssggg..gd....dddgd...dd.d.s.ggddddd.rrrr.s......gdd....dddgddd.dgdddd.g.s.....sr.rrrrr......ddd........d......d.d.....dds..rrrrs..d....dd.dd..s..dg.sgggg...........rrr..d.dd.dgg..g...sss..gg...gg.......rrssrrrr.ddd.dgggg.gg....s.sgggggggd.......r..sr.ddd...dggggs.g..ggg..gggggggdr......r.dd.gdgggggg.gggdgg..dgg..dg.gggg.rs.....dddddggggggg..ggggg.....g..g..ggggg..s.ggggggdgggggggdgggggg...d.....g..d.ggg..ggggdddgggggggggggggggggggd.....gg...gg.gggggd.dggggggggggggggggggggg.....g.g..gggdd....dgggdgggggddgggggdggggg.....ggdd.gggdgggdd.gg...gggg..gd.dgggggggg..gg.ggggg..gggg..dgg.ggggggddd..gggdgd.ggggg.gggss......gg..ggg...gggddgggggggg.s..dgg.gggg.......gggdgggdg.gdggdggggggggg.gdgggd.gg.g.g....ggg..gg.d.gggg..ggggggggggggg.g.ggggggg...g....ggggggggg.dgggggggggggggggggggggggd.s.ss.ggggggggggggggggdgggggggggggg.gggg.g.......gggggggd.ggggggggggggg.dgggg..ggggggggggggggg.gggddgggggggg.gggg.ggggggggggd....gggggg...dgggggdggggggggggggggggggggggsg..gggggg....ddddggggd.ggggggggggg...gggdsg.ggggggg.....gdgggggdgggggd.ggggg.ggg.gd.g..gggggg...gggddgggggggggg..ggggggggg.gdgg..ggggggggggggg.dgggggggggdggggggggggggg.ggs.dgggggggg.ggddggggggggggg..gggggggggg.gg...ggggggggdgggggggggggggg...d...gggggg.ggggggggggggggggggggggggggd....dggggggggg.ggggggggg.ssdggggggggggggg..ggggggggggggg.gggggg.dd....ggddgggddgd..ggggggggg.gggg...gg....dddg..gggggd.sd.d..gggggggggggggg.gs...s..dd....gg.dgdss.dgg.ggggggggdggggg.g.ggg.d....s.ggg..dd...gggggggggggg..ggg.sgggggg.s.g.sgggg.s.dgg.gggggggggggg.gggggsggggdgggggggggggggggggggggg.ggggdggggggg.sgggggdggggggggggg.gggggggggggggggggg.gg.s.gggggggggggdggggd.ggggggggggggdgggd..dd...ggd.ggggggggggggg..ggggggggggggdg..d......gd.dgggg...ggggggggg.gggggggg.dgg.d...s...', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/2366)*size-.5,v=clamp(.5+z/2366)*size-.5;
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
    const tone=mix('395537','706350',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[36,288,1736,9752][d];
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
  const furrows=cover(x+width*10.621,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*3.33;
  
  return y;
}

export function build(out,d){
  relief(out,d,33,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(47))/95-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('193e31','75894e',band);
    const cliff=mix('786a59','c3b399',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    
    return ['rock',col];
  });
  const x=40,z=-4,y=ground(x,z,height(x,z))-site.elevation;
  pillar(out,'rock',x,z,8,[[y-17,7],[y+2,6.8],[y+26,3.5],[y+30,.25]],'bda378');
  if(d>=1)for(let k=0;k<7;k++){
    const a=y+3.9+k*3.58,r=8.5-k*.52;
    pillar(out,'rock',x,z,8,[[a,r],[a+.44,r+.09],[a+1.5,r-2.5]],'4d584d');
    if(d>1)for(let j=0;j<8;j++){
      const angle=(j+.5)*Math.PI/4,h=(6.8-(a-y-3.6)*.138)*.924;
      block(out,'rock',x+Math.cos(angle)*h,z+Math.sin(angle)*h,angle,[[a-1.68,.14,.57],[a-.21,.14,.57]],'614731');
    }
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

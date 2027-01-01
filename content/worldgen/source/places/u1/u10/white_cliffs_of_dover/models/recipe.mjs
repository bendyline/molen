// White Cliffs of Dover. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "white_cliffs_of_dover",
  "title": "White Cliffs of Dover",
  "anchor": [
    1.357111,
    51.134722
  ],
  "heading": 0,
  "elevation": 83,
  "description": "A kilometre of the chalk escarpment east of Dover. The turf cap drops to a flint-banded white face, a narrow rubble apron and the Channel.",
  "estimates": [
    "A representative section around the story location. The 28 m DEM contour guides the cliff toe. The crest uses an inland sample to recover the sharp edge lost to smoothing.",
    "Fissures, flint courses, beach width and wave pattern are illustrative. Water is a static opaque surface."
  ],
  "terrain": "Replace the local 1100 m square and merge the upland boundary to the source grade. Keep ocean water at zero absolute elevation, below the thin surface of the modelled nearshore water.",
  "sources": [
    {
      "url": "https://qualla.com/white-cliffs-of-dover/",
      "license": "CC BY-SA 4.0",
      "facts": "Story location on the English Channel, white chalk with dark flint veins, grassland atop cliffs reaching roughly 110 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16506/10949.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16507/10949.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16508/10949.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16506/10950.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16507/10950.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16508/10950.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16506/10951.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16507/10951.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/16508/10951.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1100 by 1100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "rock": {
    "slot": "wall",
    "graph": "stone_limestone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "turf": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  },
  "flint": {
    "slot": "trim",
    "graph": "stone_basalt_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "water": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.31,
    "metallic": 0
  }
};

const width = 1100, depth = 1100;
const samples = [
  '115 114 114 114 113 113 113 113 112 112 112 112 112 111 111 111 111 111 110 110 110 110 109 109 108 108 107 106 106 105 104 103 102 101 101 100 100 100 100 100 99 100 100 100 101 102 103 103 104 105 106 107 107 107 107',
  '115 114 114 114 113 113 113 113 113 112 112 112 112 111 111 111 111 110 110 110 110 109 109 109 108 107 106 106 105 104 103 102 102 101 100 100 100 100 100 100 100 101 101 101 102 103 104 104 105 106 107 107 108 108 107',
  '115 114 114 114 113 113 113 113 113 113 112 112 112 111 111 111 110 110 110 110 109 109 109 108 107 107 106 105 105 104 103 102 102 101 101 101 101 101 101 101 101 102 102 102 103 104 105 105 106 107 107 108 108 108 108',
  '115 115 114 114 113 113 113 113 113 112 112 112 112 111 111 111 110 110 110 109 109 109 108 108 107 106 105 105 104 103 103 102 102 102 102 102 102 103 102 102 102 103 103 104 104 105 106 107 106 108 108 108 108 108 108',
  '115 115 114 114 114 113 113 113 112 112 112 112 111 111 110 110 110 109 109 109 108 108 107 107 106 106 105 104 104 103 102 102 102 103 103 104 104 104 104 103 104 104 104 105 105 106 107 107 108 108 108 108 108 108 107',
  '115 114 114 114 114 113 113 113 112 112 111 111 111 110 110 109 109 109 109 108 108 107 107 106 106 105 104 104 103 103 103 103 103 104 104 105 105 105 105 105 105 105 105 106 106 107 108 108 108 108 108 108 108 108 107',
  '115 115 115 114 114 113 113 113 112 112 111 111 110 110 109 109 109 108 108 108 107 107 106 106 105 105 104 104 104 104 104 104 105 104 104 104 107 106 106 106 106 106 106 107 107 107 108 108 108 108 108 107 107 107 107',
  '115 115 115 114 114 113 113 112 112 111 111 110 110 109 109 109 108 108 108 107 107 106 106 105 105 104 104 104 104 104 105 105 106 106 105 107 107 107 106 106 106 107 107 107 107 108 108 108 107 107 107 107 106 107 107',
  '116 115 115 115 114 113 113 112 112 111 110 110 109 109 109 108 108 107 107 107 106 106 106 105 105 105 105 105 105 106 106 107 107 108 108 108 108 108 107 107 107 107 107 107 107 107 107 107 106 106 105 105 105 106 106',
  '116 115 115 114 114 113 113 112 111 111 110 110 109 109 108 108 108 107 107 107 107 106 106 106 106 106 106 106 106 107 108 108 108 109 109 109 108 108 108 108 107 107 107 106 106 106 106 105 104 103 103 103 103 104 104',
  '116 115 115 114 114 113 113 112 111 111 110 110 109 109 108 108 108 108 107 107 107 107 107 107 107 107 107 107 108 108 109 109 109 109 109 109 109 108 108 108 107 106 106 105 105 104 103 102 101 101 100 100 100 101 102',
  '116 116 115 115 114 113 113 112 112 111 111 110 110 109 109 108 108 108 108 108 108 108 108 108 107 107 108 109 109 110 110 110 110 110 109 109 109 109 108 107 106 105 104 103 102 101 100 99 98 97 97 97 97 98 100',
  '116 116 115 115 114 113 113 112 112 111 111 110 110 109 109 109 108 109 109 109 109 109 109 108 108 108 109 109 110 110 110 110 110 110 110 109 109 109 108 106 105 104 102 101 99 98 97 96 95 94 94 94 95 96 97',
  '116 116 115 115 114 114 113 113 112 112 111 111 110 109 109 109 109 109 110 110 110 110 109 109 109 109 110 110 111 111 111 111 110 110 110 109 109 108 107 105 103 101 99 98 96 94 93 93 92 91 90 90 91 92 94',
  '116 116 115 115 114 114 113 113 112 112 111 111 110 110 110 110 110 110 110 110 111 110 110 110 110 110 111 111 111 111 111 111 111 110 110 109 108 107 105 103 101 98 96 94 92 91 90 88 85 84 84 84 87 89 92',
  '116 115 115 115 115 114 113 113 112 112 111 111 110 110 110 110 111 111 111 111 111 111 111 111 111 111 111 112 112 112 111 111 111 111 110 109 108 106 104 101 98 95 93 91 89 85 80 76 74 73 74 78 82 87 91',
  '114 114 114 114 114 114 113 113 113 112 112 111 111 111 111 111 111 111 112 112 112 111 111 111 111 112 112 112 112 111 111 111 111 111 110 109 107 105 102 99 95 92 90 86 79 74 69 67 67 67 70 76 81 87 90',
  '112 113 113 113 113 113 113 113 112 112 112 112 111 111 112 112 112 112 112 112 112 112 112 111 112 112 112 112 112 111 111 110 110 110 110 109 107 105 101 97 93 90 85 78 70 66 63 62 62 65 70 77 83 88 65',
  '110 110 110 111 111 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 112 111 111 110 110 109 109 109 109 108 106 103 100 96 92 83 74 68 63 60 59 59 61 65 72 79 84 58 12',
  '107 107 108 109 110 110 111 111 111 111 111 111 112 113 113 113 113 113 113 113 112 112 112 112 112 111 111 111 110 109 108 108 107 107 107 106 105 103 99 94 85 75 68 62 58 56 55 56 60 66 73 80 48 6 2',
  '104 105 105 106 107 107 108 109 109 109 110 111 111 112 113 113 113 113 113 113 113 113 112 112 111 111 110 109 108 107 106 105 105 105 105 105 103 101 97 92 79 68 62 57 54 53 53 55 58 50 61 23 2 1 0',
  '101 102 103 104 104 105 105 105 106 107 108 109 110 111 112 113 114 114 114 113 113 113 112 112 111 110 109 108 106 105 103 102 102 102 102 102 101 99 95 88 75 63 57 53 44 22 13 7 3 1 0 1 1 0 0',
  '98 99 100 101 102 102 103 103 104 105 106 107 109 110 112 113 113 114 114 114 113 113 113 111 110 109 107 106 104 102 101 100 99 99 99 99 99 97 94 84 71 60 47 11 1 0 0 0 0 0 0 1 0 0 -1',
  '95 96 98 98 99 100 100 101 102 103 104 106 107 109 110 111 112 113 114 114 114 113 112 111 110 108 106 104 102 100 98 97 96 96 96 96 96 95 91 74 62 21 1 0 -1 -1 -1 -1 -1 0 -1 0 -1 -1 -1',
  '92 93 94 95 96 97 98 99 100 101 102 104 105 106 108 109 110 112 113 113 114 113 112 111 109 107 104 102 100 97 95 93 92 91 92 92 72 62 52 22 2 1 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2',
  '88 90 91 93 94 95 95 96 98 99 100 102 103 104 105 107 108 110 111 113 113 112 111 110 108 106 103 100 98 95 92 87 72 79 67 48 29 15 4 1 0 0 0 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '84 87 89 90 92 92 93 94 96 97 99 100 101 102 103 105 107 108 109 110 111 111 110 109 106 104 102 99 96 91 83 42 47 41 28 10 2 1 0 0 0 0 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '79 83 86 88 89 89 90 92 93 95 96 98 99 100 101 102 104 105 106 108 108 101 98 78 61 64 80 83 77 70 30 13 6 9 3 1 1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '74 79 83 85 86 86 87 89 91 93 94 95 96 97 98 100 101 103 87 69 51 38 35 24 15 14 13 7 5 2 1 1 1 1 1 0 0 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '70 76 79 82 82 80 83 87 89 90 92 93 94 94 96 97 98 85 52 18 6 4 3 2 1 1 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '65 71 75 77 75 76 80 83 85 88 89 90 91 92 93 94 92 57 24 2 2 1 0 -1 -1 -1 -1 0 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '60 66 71 71 69 71 68 58 65 81 86 87 88 87 83 70 55 17 2 0 0 0 0 -1 -2 -2 -1 -1 -1 -1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '55 60 64 63 59 51 41 33 42 53 63 63 47 34 28 10 5 0 0 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '51 52 48 39 26 18 13 10 9 12 9 6 5 1 0 0 0 0 -1 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '26 9 3 2 1 1 0 0 0 0 0 0 0 0 -1 0 0 -1 -1 -1 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '1 1 0 0 -1 -1 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-1 -1 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-1 -1 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -3 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
  '-2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2 -2',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// Successive rows pass through the same named breaks of slope, at
// higher resolutions for close views. Close the skirts and bottom.
function ribbon(out,d,base,profile,surface) {
  const n=[18,36,72,162][d],floor=base-site.elevation;
  const rows=Array.from({length:n+1},(_,i)=>profile((i/n-.5)*width,n));
  function face(a,b,c,j){
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3+site.elevation,z=(a[2]+b[2]+c[2])/3;
    const [slot,color]=surface(x,y,z,j,n);
    const tone=1+.038*cover(x,z,width*.054);
    tri(out,slot,a,b,c,color.map(v=>Math.min(1,v*tone)));
  }
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,'rock',a,b,v,col);tri(out,'rock',a,v,u,col);tri(out,'rock',u,v,[0,floor,0],col);
  };
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++) {
      const a=rows[i][j],b=rows[i][j+1],c=rows[i+1][j+1],e=rows[i+1][j];
      face(a,b,c,j);face(a,c,e,j);
    }
    edge(rows[i][0],rows[i+1][0]);edge(rows[n][i],rows[n][i+1]);
    edge(rows[i+1][n],rows[i][n]);edge(rows[0][i+1],rows[0][i]);
  }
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

const bedColor='aaa58e';
const shore=samples[0].map((_,i)=>{
  const j=samples.findIndex(row=>row[i]<28);
  return depth*((j-(28-samples[j][i])/(samples[j-1][i]-samples[j][i]))/(samples.length-1)-.5);
});
function profile(x,n){
  const u=(x/width+.5)*(shore.length-1),i=Math.min(shore.length-2,Math.floor(u));
  const lip=shore[i]*(1-u+i)+shore[i+1]*(u-i)-21+3*Math.sin(.14*x)+1.6*Math.sin(.27*x);
  const crest=height(x,lip-36);
  return Array.from({length:n+1},(_,j)=>{
    const v=j*18/n;
    let z,y;
    if(v<=6) {
      z=-depth/2+(lip+depth/2)*v/6;
      y=Math.max(height(x,z),crest*clamp((z-lip+60)/50))+.7*Math.sin(.06*x+.12*z);
    }else if(v<=13){
      const t=(v-6)/7;
      const seam=.57*Math.sin(.38*x+.8*t)+.43*Math.sin(x*.21+2*t)
      z=lip+10*t+8*t**6+Math.sin(Math.PI*t)*2.24*seam+5.6*Math.max(0,seam)*Math.sin(Math.PI*t**5);
      y=crest*(1-t)+5*t;
    }else if(v<=14){
      z=lip+18+19*(v-13);
      y=5-4.6*(v-13);
    }else{
      z=lip+37+(depth/2-lip-37)*(v-14)/4;
      y=.37+.11*Math.sin(z*.13+x*.047);
    }
    return [x,y-site.elevation,z];
  });
}
export function build(out,d) {
  ribbon(out,d,-9,profile,(x,y,z,j,n)=>{
    const v=j*18/n;
    const patch=cover(x,z,147);
    if(v<6) return ['turf',mix('6e7950','9ea179',.46+patch*.69+(y-94)*.004)];
    if(v<13) {
      const band=y+2.7*patch+x*.005;
      if(Math.abs(band-49)<1.6||Math.abs(band-26)<1.1||Math.abs(band-72)<1.3) return ['flint',mix('837f72','a09885',.44+patch)];
      const joint=.57*Math.sin(.38*x+.8*(1-y/90))+.43*Math.sin(x*.21+2*(1-y/90))
      const chalk=mix('aaab9f','faf6e7',.81+cover(x,y,58)*.46+.54*Math.min(0,joint));
      return ['rock',mix('d4cbb3',chalk,(y-6)/14)];
    }
    if(v<14) return ['flint',mix('948876','b3a690',y*.21+patch*.3)];
    if(v<14.5) return ['water',mix('96bfb2','d8e1d4',.65+patch)];
    return ['water',mix('6a9e98','407784',(v-14.5)/2.8+patch*.21)];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

// Skellig Michael. Authored local relief in metres, +X east, +Z south.
import { rgb, tri, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "skellig_michael",
  "title": "Skellig Michael",
  "anchor": [
    -10.54,
    51.77
  ],
  "heading": 0,
  "elevation": 0,
  "description": "Twin ridges of Skellig Michael rising from the Atlantic, with Christ’s Saddle between them. A walled terrace and clustered corbelled cells occupy the northeast shoulder.",
  "estimates": [
    "The coastal DEM is heavily smoothed with invalid negative cells. Only positive data inform the lower shoulders. Ridge and shore plan are reconstructed from site orientation and area, with elevations fixed to the published profile.",
    "The six cells and retaining walls are a schematic arrangement on a modelled shelf. Fine stone courses and vegetation are illustrative. No individual archaeological footprint survey."
  ],
  "terrain": "Model origin is sea level. Replace the host island over the 900 × 720 m patch. Preserve sea level zero over the submerged apron and discard the host DEM spikes rather than adding them to the ridge.",
  "sources": [
    {
      "url": "https://qualla.com/skellig-michael/",
      "license": "CC BY-SA 4.0",
      "facts": "Island story centre and sandstone relief. Monastery with six corbelled stone cells on the northeast peak.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Skellig_Michael",
      "license": "CC BY-SA 4.0",
      "facts": "About 22 ha. Northeast peak 185 m, saddle 129 m, southwest peak 218 m. Monastery at 170–180 m, near 51.77139 N 10.53889 W.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15424/10857.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 720 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15425/10857.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 720 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15424/10858.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 720 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15425/10858.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 720 m centred at the model anchor, north up.",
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
  "turf": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  },
  "masonry": {
    "slot": "trim",
    "graph": "stone_drywall",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 900, depth = 720;
const samples = [
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 21 25 29 31 5 8 9 12 14 17 21 27 33 39 44 45 44 37 24 13 7 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 25 28 32 33 9 12 14 15 17 20 26 33 38 43 46 46 45 37 24 12 6 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 2 3 5 8 11 14 17 18 19 21 25 30 37 42 45 47 46 43 36 22 11 5 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 3 3 4 5 7 8 9 10 12 13 15 16 18 19 1 2 2 4 6 11 15 21 26 27 28 30 33 37 43 47 48 48 45 40 32 19 8 5 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 3 4 5 7 8 10 11 12 14 16 18 20 22 24 2 3 3 5 8 15 21 28 34 36 36 37 40 44 49 51 52 51 46 37 29 16 7 4 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 4 5 6 8 10 12 13 15 17 19 22 24 26 29 3 4 5 7 12 22 30 39 46 48 47 49 52 55 58 59 57 55 47 35 26 14 6 3 2 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 7 9 11 13 15 17 20 22 25 28 3 3 4 5 7 10 17 29 39 49 56 57 57 59 63 66 67 65 62 58 48 34 24 13 5 2 2 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 7 9 11 14 15 18 20 23 26 29 4 5 6 7 10 16 25 41 52 63 70 72 71 74 78 80 78 74 68 61 48 34 23 11 4 2 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 7 10 11 14 16 18 20 5 6 6 6 7 9 10 15 22 33 51 64 74 82 84 84 87 91 92 88 82 73 64 50 34 22 11 3 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 7 10 12 14 16 18 21 9 8 9 10 11 12 15 21 32 45 63 76 88 95 98 99 103 107 107 100 93 81 69 53 35 23 10 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 8 10 12 14 16 18 21 11 11 13 13 14 16 19 28 41 54 71 84 96 105 109 112 115 119 118 110 101 87 74 56 37 23 10 1 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 8 10 12 14 16 10 13 15 17 18 18 20 23 28 39 53 65 81 92 105 115 120 125 128 130 127 119 109 93 79 59 38 24 10 2 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 8 10 12 15 17 12 16 19 23 26 26 27 33 39 51 65 77 89 99 112 123 128 133 136 137 133 123 112 95 79 59 38 24 11 3 1 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 7 8 10 12 9 12 15 18 23 29 32 33 35 41 48 59 76 88 97 106 117 127 133 137 139 139 134 122 109 92 76 57 38 25 12 4 2 1 1 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 7 8 11 13 10 14 18 23 28 35 40 42 46 53 58 69 90 103 109 116 126 133 137 140 140 138 130 116 101 85 70 53 37 25 13 5 2 16 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 7 8 5 8 12 16 21 27 32 40 47 51 57 63 68 77 100 114 118 123 132 137 139 141 138 134 124 107 93 77 64 49 36 25 14 6 3 15 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 8 7 10 15 19 25 31 37 47 59 65 71 78 84 91 111 123 126 130 138 140 140 139 134 127 114 96 81 66 54 44 33 25 14 6 3 15 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 9 9 12 18 23 29 34 39 53 70 77 84 91 97 103 118 126 129 133 140 140 139 135 129 120 107 87 72 58 48 38 30 22 13 6 3 15 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 9 10 15 22 28 34 39 44 60 80 90 98 105 111 116 124 129 132 135 139 137 134 129 121 111 96 77 63 50 40 31 24 18 11 5 3 14 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 9 10 16 24 31 38 44 49 65 86 97 106 113 118 123 128 131 133 134 135 133 128 123 114 103 89 71 57 44 35 26 19 14 8 4 2 14 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 9 10 16 26 34 42 50 57 71 91 102 112 119 122 127 131 133 134 133 130 126 119 114 106 94 80 64 52 39 29 20 14 10 6 2 2 13 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 7 9 10 16 27 35 43 55 64 78 94 105 115 122 125 129 131 133 133 130 125 120 112 107 98 87 73 59 48 34 24 16 11 7 4 2 1 13 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 6 9 16 27 36 43 58 70 82 96 106 114 122 125 129 130 130 129 125 120 113 104 97 88 77 64 52 42 29 19 12 8 5 3 1 1 12 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 6 9 15 27 36 42 56 70 82 92 102 111 120 124 127 128 126 123 120 116 109 100 90 80 69 57 46 37 25 16 9 6 4 2 1 1 11 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 7 9 15 28 36 41 50 63 74 83 92 102 114 120 123 123 119 114 111 110 105 94 81 69 58 47 38 30 21 12 7 4 3 2 16 13 11 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 7 10 15 28 36 40 44 55 65 72 80 92 106 113 116 116 111 105 103 103 99 88 73 60 49 39 32 26 17 9 5 3 2 1 15 13 10 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 7 11 16 28 36 37 37 44 53 58 64 76 93 101 104 104 98 92 91 91 87 77 62 48 40 31 25 20 13 8 3 23 21 17 14 12 9 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 7 11 17 26 33 34 32 37 44 49 53 64 82 91 94 92 87 81 80 80 77 66 52 40 33 26 20 16 10 6 2 22 20 16 13 11 9 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 6 10 15 21 25 25 26 30 37 41 45 54 70 79 81 78 74 69 68 67 63 54 41 31 26 20 17 13 8 5 2 21 18 15 12 10 8 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 9 13 16 18 19 22 27 34 37 42 50 64 73 74 69 65 62 60 58 53 44 33 25 21 17 14 11 7 4 1 20 18 15 12 10 8 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 9 11 12 13 15 21 26 30 34 37 47 63 70 69 63 58 55 53 49 42 34 24 18 15 13 10 8 5 2 1 19 17 14 11 9 7 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 9 11 12 13 16 22 25 28 31 35 47 63 70 68 60 55 53 50 43 35 27 18 14 12 10 8 5 4 2 1 19 16 13 11 9 7 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 9 10 12 14 17 23 24 26 28 32 44 60 65 64 57 52 51 47 38 28 21 13 9 8 7 4 3 2 1 1 18 15 13 10 8 7 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 9 10 12 14 17 21 22 23 26 30 40 52 57 57 53 50 47 43 34 24 17 10 7 5 4 3 2 1 22 19 17 15 12 9 8 6 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 7 8 5 8 10 12 13 15 18 19 19 22 27 34 41 45 46 46 45 41 36 28 20 14 9 5 4 2 2 2 1 21 18 16 14 11 9 7 6 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 6 8 5 8 10 11 12 13 14 15 15 18 22 28 33 37 40 41 39 35 30 23 16 12 7 4 3 1 -215 23 21 19 17 14 13 10 8 7 5 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 5 6 4 7 9 10 10 10 10 10 10 12 16 21 27 30 33 33 31 26 22 17 12 10 6 4 2 1 21 20 18 16 14 12 10 9 7 6 4 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 4 5 7 6 7 8 8 7 6 6 6 9 13 18 23 26 28 28 26 21 17 13 10 8 5 3 2 1 18 16 15 13 12 10 9 7 6 5 4 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 4 5 6 6 4 3 3 4 6 10 16 20 23 24 23 21 16 12 10 7 6 4 3 2 1 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 3 4 4 4 3 2 2 2 5 9 14 17 20 21 20 18 13 10 8 6 5 3 2 2 1 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 2 2 2 1 1 2 4 6 10 15 18 18 17 15 11 8 6 4 3 3 2 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 1 1 1 1 1 2 3 5 7 12 15 16 15 13 9 7 5 3 2 2 2 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -1895 -1895 1 1 1 2 3 3 5 8 10 12 11 9 7 5 3 2 2 -1894 -1895 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 7 9 0 1 1 2 3 2 3 5 7 8 8 7 5 3 3 1 1 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 6 8 10 12 2 3 3 2 2 3 4 4 5 4 3 2 -1084 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-32 -32 -32 -32 -32 -32 -32 -32 -32 -32 6 7 9 11 2 3 3 3 2 2 2 3 3 3 2 2 13 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27 -27',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 5 6 8 9 2 3 4 3 2 2 2 2 2 2 2 1 11 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 4 6 7 9 2 3 4 3 2 2 2 2 2 2 14 13 10 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 4 5 6 7 2 3 4 4 3 3 2 2 2 2 13 11 9 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 4 5 6 7 2 3 4 4 3 3 2 2 2 1 11 10 8 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 3 4 5 6 6 7 7 7 8 8 9 9 9 10 10 9 7 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 3 4 5 6 6 6 7 7 7 8 8 8 9 9 10 8 6 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 3 3 4 5 5 6 6 6 6 7 7 7 8 8 8 7 6 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 2 3 4 5 5 5 5 5 6 6 6 7 7 7 8 7 5 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
  '-34 -34 -34 -34 -34 -34 -34 -34 -34 -34 2 3 3 4 4 4 5 5 5 5 5 6 6 6 6 6 4 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -34 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32 -32',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// The cap and skirt meet the same boundary vertices as the relief.
function relief(out,d,base,ground,surface) {
  const n = [18,34,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('657143','544f46',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[62,466,1730,8462][d];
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
  const floor=base-site.elevation, center=[0,floor,0], bed=Object.keys(surfaces)[0];
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,bed,a,b,v,col);tri(out,bed,a,v,u,col);tri(out,bed,u,v,center,col);
  };
  for(let i=0;i<n;i++){
    edge(rows[0][i],rows[0][i+1]);edge(rows[i][n],rows[i+1][n]);
    edge(rows[n][i+1],rows[n][i]);edge(rows[i+1][0],rows[i][0]);
  }
}

const bedColor='4b4741';
const ridge=[
  [-395,0,2],[-335,43,61],[-280,69,127],[-230,99,133],[-182,162,155],
  [-142,218,165],[-100,179,152],[-61,143,136],[-30,129,138],
  [15,142,152],[70,161,158],[115,174,145],[149,185,169],
  [196,160,151],[235,112,122],[305,49,93],[366,0,4],
];
function island(x,z,h) {
  const u=.74*x-.6726*z, v=.6726*x+.74*z;
  if(u<=ridge[0][0]||u>=ridge[ridge.length-1][0]) return -4;
  const i=ridge.findIndex(row=>row[0]>=u),[s,y0,r0]=ridge[i-1],[e,y1,r1]=ridge[i];
  const t=(u-s)/(e-s), y=y0+(y1-y0)*t, radius=r0+(r1-r0)*t;
  const offset=v+69-12*Math.sin(u*.037)-8*Math.sin(u*.021);
  const g=Math.sin(.085*u+.028*v)+.73*Math.cos(.124*u-.032*v)+.55*Math.sin(.32*u+.11*v);
  const q=Math.abs(offset)/(radius+g*clamp(radius/85)*9);
  const section=y*(1-Math.pow(q,1.48));
  const exposed=section+(Math.max(0,h)*.085+g*9)*clamp(q*2.4);
  const shelf=clamp(1.3-Math.max(Math.abs(x-77)/35,Math.abs(z+154)/21));
  return Math.max(-4,Math.min(u<-72?218:185,exposed*(1-shelf)+174*shelf));
}
function cell(out,d,x,z,r,high){
  const n=[0,7,14,24][d], bands=d===3?12:d===2?6:3;
  const ring=k=>Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n,t=k/bands;
    const radius=r*Math.sqrt(1-.967*t*t)*(.99+.022*Math.sin(5*a+k));
    return [x+radius*Math.cos(a),174.95+high*t,z+.93*radius*Math.sin(a)];
  });
  let a=ring(0);
  for(let j=1;j<=bands;j++){
    const b=ring(j);
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      const col=rgb(j%3===1?'938a74':j%3===2?'a69b84':'7b7365');
      tri(out,'masonry',a[i],b[i],b[k],col);tri(out,'masonry',a[i],b[k],a[k],col);
      if(j===1)tri(out,'masonry',[x,174.95,z],a[i],a[k],col);
      if(j===bands)tri(out,'masonry',[x,175.19+high,z],b[k],b[i],col);
    }
    a=b;
  }
  if(d>=2)abox(out,'masonry',[x-.51,175.05,z+.65*r],[x+.51,176.6,z+.97*r],rgb('3e382e'));
}
export function build(out,d) {
  relief(out,d,-8,island,(x,y,z,slope)=>{
    if(y<8) return ['rock','474741'];
    if(slope<.85&&y>81) return ['turf',y<135?'657537':'8a8c43'];
    const seam=Math.sin(.09*x-.05*z+.081*y);
    return ['rock',seam>.48?'918376':seam<-.52?'5d554b':'746b5d'];
  });
  abox(out,'masonry',[54,128,-168],[100,175.12,-140],rgb('807965'));
  if(d===0)return;
  for(const [x,z,r,h] of [[61,-162,3.8,4.9],[71,-161,4.25,5],[82,-162,3.6,4.4],[93,-160,3.2,4.2],[67,-150,3.9,4.7],[80,-149,3.4,4.2]]) cell(out,d,x,z,r,h);
  if(d>=2){
    for(const z of [-167.6,-141.4])abox(out,'masonry',[54.1,174.8,z],[99.9,176.1,z+1],rgb('756957'));
    for(const x of [54.3,98.6])abox(out,'masonry',[x,174.8,-166.5],[x+1,176.2,-141.5],rgb('807969'));
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

function mix(a,b,t){const x=typeof a==="string"?rgb(a):a,y=typeof b==="string"?rgb(b):b;return x.map((v,i)=>v+(y[i]-v)*clamp(t))}

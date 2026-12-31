// Møns Klint. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "mons_klint",
  "title": "Møns Klint",
  "anchor": [
    12.552222,
    54.964167
  ],
  "heading": 0,
  "elevation": 0,
  "description": "A central stretch of Møn’s east-facing white chalk cliffs. The wooded upland falls to a deeply fluted scarp, a narrow band of shingle and the Baltic.",
  "estimates": [
    "The 2.6 km section is centred near the story position. The first seaward 22 m DEM crossing sets the cliff foot. Inland samples constrain a sharpened crest capped at 128 m.",
    "The chalk fissures, dark internal seams, beach width and woodland boundary are estimated. Nearshore positive DEM artefacts are removed beyond the inferred beach."
  ],
  "terrain": "Expose the chalk over an inset shore grade. Use the living wooded terrain inland and return to the DEM at both ends. Preserve host seawater at zero datum over the submerged shelf.",
  "sources": [
    {
      "url": "https://qualla.com/m-ns-klint/",
      "license": "CC BY-SA 4.0",
      "facts": "A six-kilometre exposure of Danish chalk, with steep faces and the 128 m high point at Dronningestolen.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4381/2592.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. New Zealand terrain © 2011 Crown copyright, Land Information New Zealand and the New Zealand Government. Norway terrain © Kartverket. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1600 by 2600 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "chalk": {
    "slot": "wall",
    "graph": "stone_limestone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "beech": {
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
  }
};

const width = 1600, depth = 2600;
const samples = [
  '113 112 110 108 106 104 100 98 96 94 93 92 92 92 91 91 91 90 87 83 77 69 60 51 31 17 9 4 2 20 15 11 22 21 19 18 17 16 15 14 13 12 12 11 10 9 8 8 7 6 6 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6',
  '113 111 109 108 106 104 101 99 97 95 94 93 92 92 93 93 93 92 90 85 80 72 64 53 44 26 13 5 2 1 1 13 22 21 20 19 18 16 15 14 14 13 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -5 -5 -5',
  '116 114 111 110 108 107 105 102 100 98 97 96 95 95 96 96 96 95 93 89 83 76 68 58 47 28 15 7 4 2 1 16 11 7 5 3 18 17 16 15 14 13 12 11 10 10 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5',
  '119 116 114 112 111 110 109 107 104 102 101 100 99 99 100 100 100 99 96 92 86 79 72 62 52 43 19 11 6 4 2 18 15 11 8 6 18 17 16 15 14 13 12 12 11 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5',
  '123 121 119 116 115 114 114 113 111 109 106 105 105 106 106 106 105 103 100 95 89 82 74 65 55 45 28 17 11 6 3 20 16 12 9 6 19 17 16 15 14 13 13 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5',
  '126 125 123 121 119 117 116 116 115 113 110 109 109 109 109 108 107 106 103 98 92 85 76 67 57 47 39 21 14 7 3 21 17 12 9 6 19 17 16 15 15 14 13 12 11 10 10 9 8 8 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5',
  '128 127 126 124 122 120 119 118 117 116 114 113 113 112 111 110 109 108 105 101 95 88 79 70 61 50 41 27 18 9 2 1 18 13 10 7 19 18 17 16 15 14 13 12 11 11 10 9 8 8 7 6 6 5 4 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -5',
  '128 127 126 125 124 122 121 120 119 119 117 116 116 116 115 114 113 112 110 106 101 95 87 78 67 55 44 37 26 13 2 1 20 15 11 8 19 18 17 16 15 14 13 13 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4',
  '127 126 126 125 124 122 121 121 121 121 120 119 118 119 118 117 116 115 113 110 107 102 95 86 75 62 49 40 34 19 6 2 22 16 12 8 20 18 17 16 15 14 14 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4',
  '126 126 125 124 123 122 122 122 122 122 122 122 121 120 120 119 118 117 115 113 112 109 103 96 85 71 56 44 35 28 13 4 24 18 13 9 20 18 17 16 16 15 14 13 12 11 11 10 9 8 8 7 6 6 5 4 4 3 3 2 2 1 1 0 -1 -1 -1 -2 -2 -3 -3 -4 -4',
  '126 125 124 123 122 122 121 122 123 123 124 124 123 122 120 119 118 117 116 115 114 112 109 104 94 80 64 51 40 35 16 5 26 19 14 10 20 18 18 17 16 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4',
  '126 124 123 122 122 121 121 121 122 123 124 124 123 122 121 120 119 118 117 116 115 115 115 112 104 91 75 60 47 36 18 8 4 2 17 12 20 19 18 17 16 15 14 13 13 12 11 10 10 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4',
  '127 125 124 122 121 120 120 120 121 121 122 123 123 122 121 120 119 118 117 117 116 116 116 115 109 97 82 67 53 40 27 14 7 4 20 14 20 19 18 17 16 15 14 14 13 12 11 11 10 9 8 8 7 6 6 5 4 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4',
  '128 126 124 123 121 120 119 119 119 120 121 121 122 121 121 120 119 118 117 117 117 116 116 115 110 101 88 74 60 45 33 15 8 4 22 15 21 19 18 17 16 15 15 14 13 12 11 11 10 9 9 8 7 6 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '128 127 125 124 122 120 118 118 118 118 118 119 119 120 119 119 118 117 116 116 116 117 116 114 111 104 94 82 68 52 39 32 9 5 25 18 21 19 18 17 17 16 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '128 126 125 124 122 121 119 118 117 116 116 116 116 117 117 117 117 116 116 116 116 116 116 114 112 106 97 86 72 57 45 36 11 5 2 1 21 19 19 18 17 16 15 14 13 13 12 11 10 10 9 8 7 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '126 125 124 123 122 121 119 118 117 116 115 114 114 114 115 115 115 115 116 116 116 116 115 114 111 106 99 88 74 62 51 42 17 6 3 1 21 20 19 18 17 16 15 14 14 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -3',
  '122 122 122 122 121 121 120 119 118 116 115 114 114 114 114 114 114 114 114 115 115 114 114 113 111 107 101 90 77 67 58 46 37 8 3 1 21 20 19 18 17 16 15 14 14 13 12 11 11 10 9 8 8 7 6 6 5 5 4 3 3 2 2 1 1 0 -1 -1 -2 -2 -2 -3 -3',
  '117 117 117 118 119 120 121 120 119 118 117 116 115 115 114 114 114 114 114 114 113 113 113 113 112 108 102 94 84 74 64 52 40 32 4 1 1 20 19 18 17 16 15 15 14 13 12 11 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '113 114 115 116 117 118 119 120 120 119 119 118 118 117 116 116 116 116 117 117 116 116 115 114 113 110 105 98 88 78 66 54 41 32 4 0 1 20 19 18 17 16 16 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '111 112 113 114 115 116 117 118 118 119 120 120 120 120 120 120 120 120 121 121 121 121 120 118 116 113 108 100 91 80 68 55 42 32 3 0 1 20 19 18 17 16 16 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '109 110 110 111 111 112 112 113 114 115 117 119 121 122 123 124 124 125 125 125 126 126 125 123 121 117 111 103 93 82 69 56 44 36 2 1 1 2 19 18 17 17 16 15 14 13 13 12 11 10 10 9 8 7 7 6 6 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '107 108 108 108 108 108 108 109 110 112 114 116 119 121 123 124 125 126 126 126 127 128 127 127 125 121 115 107 96 84 71 58 48 9 2 2 3 2 13 10 7 4 3 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '106 106 106 106 106 105 105 106 107 109 111 113 116 119 120 123 124 125 126 126 127 128 129 129 129 126 120 110 99 86 72 59 49 14 5 1 2 1 16 12 8 5 4 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '104 104 104 104 103 103 103 104 105 106 108 110 113 115 117 118 120 122 123 125 126 127 128 130 130 130 125 114 101 87 73 60 50 11 3 0 1 1 15 12 8 5 4 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '102 102 102 101 101 101 101 102 103 104 106 107 109 111 112 113 114 116 117 118 120 122 125 127 128 129 126 116 103 89 75 60 50 5 1 1 3 2 15 11 8 5 4 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '101 101 100 100 100 100 100 101 102 103 104 106 108 109 110 111 111 112 112 113 114 116 119 121 123 124 123 115 103 89 75 60 50 9 4 3 4 3 16 12 9 6 4 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '102 102 101 102 102 102 103 104 104 105 106 107 108 109 110 110 111 110 109 108 109 111 114 116 117 118 117 112 103 90 74 59 47 39 7 6 4 2 16 13 9 6 5 15 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '104 103 104 104 104 105 106 107 108 109 110 111 111 110 111 111 111 110 108 107 107 108 110 111 112 112 111 109 103 91 75 59 46 39 11 6 4 1 18 14 11 8 6 15 14 13 13 12 11 10 10 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3',
  '105 104 105 105 106 107 108 109 110 111 111 112 112 111 111 111 111 110 108 107 107 108 109 110 111 110 109 106 103 95 80 63 49 40 18 7 4 2 19 16 12 9 6 15 14 13 12 12 11 10 10 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -2 -2 -3 -3 -4',
  '105 105 105 106 107 108 109 110 111 111 112 112 112 111 111 111 111 110 108 107 106 106 107 108 109 109 107 105 103 97 85 70 54 44 26 12 7 2 21 17 13 10 7 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 -1 -1 -2 -2 -3 -3 -4',
  '102 102 104 105 106 108 109 110 110 111 111 111 112 111 111 111 110 109 107 106 104 103 103 104 105 106 106 106 103 99 92 80 65 51 39 31 26 7 22 18 14 11 8 15 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '97 98 100 101 103 105 106 107 107 108 108 109 109 109 108 108 108 107 106 104 103 103 104 105 106 107 107 106 105 102 96 87 74 58 44 35 27 10 24 20 15 11 8 14 14 13 12 11 11 10 9 9 8 7 6 6 5 5 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '91 93 94 96 98 99 100 101 102 103 103 104 104 104 104 104 104 104 104 104 104 104 105 106 107 108 108 108 106 104 100 93 81 65 49 38 29 13 25 21 16 12 9 14 14 13 12 11 11 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4',
  '86 87 88 90 91 92 93 94 95 97 97 98 98 99 100 100 101 102 102 103 104 105 106 106 108 108 109 109 108 107 104 98 88 72 54 40 31 14 26 22 17 13 9 14 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -3 -3 -3 -4',
  '81 82 82 82 83 83 84 85 87 88 90 91 92 93 95 96 97 98 99 101 102 104 105 106 107 108 109 109 109 109 108 105 94 77 57 43 33 13 28 23 18 14 10 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 -1 -1 -2 -2 -3 -3 -4 -4',
  '80 79 79 79 79 78 79 80 82 83 85 87 88 90 91 93 94 95 97 98 100 102 104 105 107 108 109 109 110 110 111 108 99 80 59 44 34 8 1 1 18 14 10 14 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4',
  '81 80 79 78 77 77 77 78 79 81 82 84 85 86 88 89 91 92 94 96 98 100 102 103 105 106 108 109 110 111 112 111 101 82 61 45 35 2 -2 0 19 14 11 14 13 12 11 11 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4',
  '85 83 82 81 80 79 79 79 80 80 81 81 83 84 85 87 88 90 91 93 95 97 99 100 102 103 105 106 108 110 113 111 98 78 60 47 36 1 -3 0 19 14 11 13 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 2 2 1 1 0 0 -1 -2 -2 -3 -3 -4 -4 -4',
  '88 87 86 85 83 82 80 80 80 80 81 81 82 84 85 86 87 89 91 92 94 96 97 98 100 101 102 103 104 108 111 106 92 74 59 46 35 2 -2 1 19 14 11 13 12 12 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 1 0 -1 -1 -2 -2 -3 -3 -4 -4 -5',
  '90 90 89 87 86 84 82 81 81 82 82 82 83 84 85 86 87 89 90 92 94 95 97 98 99 100 101 101 101 105 107 100 85 69 55 43 33 5 0 1 19 14 11 13 12 11 11 10 9 9 8 7 7 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5',
  '90 90 90 88 86 84 83 82 82 83 83 84 84 85 86 87 88 89 91 92 94 95 97 98 100 101 102 102 102 105 105 97 83 67 53 41 31 8 2 1 20 15 11 13 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5',
  '87 87 87 86 85 83 82 82 82 83 84 85 85 86 87 87 88 90 91 92 94 95 97 99 101 102 103 103 104 106 105 97 84 68 53 41 31 6 1 1 20 15 11 12 12 11 10 9 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5',
  '81 82 81 81 81 80 80 80 81 82 84 85 86 87 87 88 89 90 91 93 94 96 98 100 101 103 104 104 105 107 105 98 87 72 56 43 32 3 0 1 20 15 11 12 11 11 10 9 8 8 7 6 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5',
  '76 77 77 78 78 78 78 79 80 81 83 85 87 87 88 89 90 91 92 93 94 96 98 100 102 104 105 105 106 107 106 101 91 77 60 46 34 1 -1 1 20 15 11 12 11 10 10 9 8 8 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5',
  '72 74 76 77 77 78 79 79 81 82 84 86 87 88 88 89 90 91 92 93 94 95 97 99 101 102 104 104 104 105 104 101 93 80 64 51 39 4 -1 1 1 1 11 11 11 10 9 9 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5',
  '73 74 76 77 78 79 80 81 82 83 85 86 87 88 89 90 91 92 92 92 93 94 96 97 99 100 101 101 102 102 100 97 90 80 67 54 43 14 4 1 1 1 11 11 10 10 9 8 8 7 6 6 5 5 4 3 3 2 2 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -5',
  '73 75 76 78 79 80 82 82 83 84 85 86 87 88 89 91 92 92 92 92 93 94 94 95 96 97 98 98 99 99 96 92 87 80 69 56 44 30 9 4 4 5 11 11 10 9 9 8 7 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -6',
  '74 75 76 78 80 81 82 83 83 84 85 86 87 89 90 91 92 92 92 93 93 93 94 95 95 96 96 97 98 98 94 90 86 79 69 56 43 30 9 4 6 8 11 10 10 9 8 8 7 7 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -6',
  '75 75 76 78 79 81 82 82 83 84 85 86 87 89 90 91 92 92 92 93 93 93 94 94 95 95 96 97 98 99 96 92 87 80 69 55 43 15 8 4 3 3 11 10 9 9 8 7 7 6 6 5 4 4 3 3 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6',
  '76 75 76 77 79 80 81 82 82 83 84 86 87 88 90 90 91 91 92 92 93 93 94 94 95 96 97 98 99 100 98 94 89 81 70 57 45 13 6 3 2 1 10 10 9 8 8 7 7 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -5 -6',
  '76 75 75 76 77 78 80 80 81 82 83 84 86 87 88 89 89 90 90 91 92 92 94 95 96 98 99 99 100 101 99 95 89 81 70 58 45 10 4 2 18 13 10 9 9 8 7 7 6 6 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -6 -6',
  '75 74 74 75 75 76 77 77 78 79 80 81 82 83 84 85 86 86 87 87 88 90 92 95 97 99 100 100 101 101 99 94 87 78 68 56 43 4 1 1 17 12 9 9 8 8 7 6 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6 -6',
  '73 73 73 74 74 75 75 75 75 76 76 77 78 79 80 81 82 83 83 84 85 87 90 93 95 97 99 100 100 100 97 91 83 74 64 51 40 4 1 1 16 11 8 9 8 7 7 6 6 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -5 -6 -6',
  '72 72 72 72 73 73 73 73 73 72 72 73 74 75 76 77 78 79 80 81 83 85 87 90 92 95 97 98 98 97 93 86 78 69 58 45 36 6 24 19 15 11 8 8 8 7 6 6 5 5 4 4 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -6 -6 -6',
  '69 69 69 69 69 69 69 69 68 68 68 68 68 69 71 72 73 75 76 78 80 81 83 86 88 91 93 94 94 91 87 81 72 61 48 36 29 4 22 18 14 10 7 8 7 7 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6 -6 -7',
  '66 66 66 66 67 67 66 66 66 66 66 66 66 66 67 68 70 72 73 75 77 79 81 83 86 88 91 92 91 88 83 76 67 55 42 31 24 2 21 17 13 9 7 7 7 6 6 5 5 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -5 -5 -5 -6 -6 -7',
  '63 63 63 64 64 64 64 64 64 64 64 64 65 65 65 66 67 69 70 72 74 76 79 81 84 86 88 89 88 85 79 71 61 48 36 27 7 1 20 16 12 8 6 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -7',
  '60 61 61 61 62 62 62 62 63 63 63 63 64 64 65 65 66 67 68 70 71 74 76 79 81 84 85 86 84 80 74 64 53 41 31 24 6 22 18 15 11 8 6 7 6 6 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7',
  '55 56 57 58 59 60 60 61 61 61 62 63 63 64 64 64 65 66 66 67 68 70 73 75 78 79 81 80 78 73 65 55 45 35 28 6 2 20 16 13 10 6 5 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -6 -6 -6 -7 -7',
  '51 52 53 55 56 58 58 59 59 60 61 62 63 64 64 65 66 66 67 67 68 69 71 74 75 77 77 75 72 66 58 48 38 32 5 2 21 12 10 8 6 4 3 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -7 -7',
  '48 49 50 51 53 54 55 56 57 58 59 61 62 64 65 67 68 68 68 68 68 69 71 73 74 74 73 70 65 59 51 41 34 6 2 1 10 9 8 8 7 7 6 6 5 4 4 3 3 2 2 1 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -7 -7 -7',
  '45 46 46 47 48 49 50 51 52 53 55 57 59 62 65 67 68 69 69 69 69 70 71 72 71 70 66 62 56 49 41 34 7 2 25 18 9 8 8 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7',
  '45 45 45 45 46 46 46 47 48 49 51 53 56 59 61 64 66 68 69 69 69 70 70 69 67 64 60 54 47 41 33 8 4 2 22 16 9 8 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -7 -7 -7 -8',
  '46 46 46 46 45 44 44 45 45 46 47 49 51 54 57 60 63 65 67 68 68 68 67 64 61 56 51 44 38 32 27 6 3 1 20 14 8 7 7 6 6 5 5 4 4 3 3 2 2 1 1 1 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8',
  '47 47 47 46 45 44 43 43 43 44 44 46 47 50 53 55 58 61 63 65 65 65 62 58 53 47 41 35 29 25 9 4 26 22 17 12 8 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -7 -7 -7 -8 -8',
  '47 47 47 46 45 44 43 43 43 43 43 43 44 46 48 50 53 55 57 59 60 59 55 50 44 37 31 25 21 8 4 2 22 19 15 10 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8',
  '46 47 46 46 45 44 43 43 43 43 42 42 43 44 45 47 49 52 53 55 55 53 50 44 38 31 25 20 5 3 2 2 17 14 10 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -8',
  '45 45 45 45 44 44 43 43 43 42 42 42 42 43 44 45 47 48 50 50 50 48 44 39 33 27 21 17 3 1 1 17 9 8 8 7 7 6 5 5 4 4 3 3 2 2 2 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -8 -8 -8 -8',
  '43 43 43 43 42 42 42 42 42 42 42 42 43 43 44 45 46 45 45 45 43 40 36 31 26 22 18 5 2 22 17 12 8 8 7 7 6 5 5 4 4 3 3 3 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -8 -9',
  '41 41 41 41 40 40 41 41 41 41 42 42 43 43 44 45 45 44 43 41 39 35 31 26 22 16 10 5 2 19 16 11 8 7 7 6 6 5 5 4 4 3 3 2 2 1 1 0 0 0 -1 -1 -2 -2 -3 -3 -3 -4 -4 -4 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -8 -9 -9',
  '39 39 38 38 38 38 39 40 40 41 41 42 42 43 44 45 44 43 41 38 35 31 26 22 20 8 6 20 19 17 14 10 7 7 6 6 5 5 4 4 3 3 2 2 1 1 1 0 0 -1 -1 -2 -2 -2 -3 -3 -4 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -8 -8 -8 -8 -9 -9',
  '37 37 36 36 36 36 37 38 39 40 41 41 42 43 44 44 44 42 39 35 31 27 23 20 4 3 20 18 17 15 12 9 7 6 6 5 5 4 4 3 3 2 2 2 1 1 0 0 -1 -1 -1 -2 -2 -3 -3 -3 -4 -4 -5 -5 -5 -6 -6 -6 -7 -7 -7 -8 -8 -8 -9 -9 -9',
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
  const coverMap='g.dggggggggggggggg........................gggggggggdgggggggdd.......................ggggggggggggggggggg.......................gdgggggggggggg.dggg..........................ggggggggggggggggd......................ggd.gggggggggggggggg......................gggddggggggggggggggg......................ggggdggggggggggggggg......................dgdgg.gggggggggggggg......................ggggggggggggggggggggd.....................gggggggggggggggggggsd.....................gggggddddgggggggggggg.....................ggggggggggggggggggggg.....................gdggggggggggggggggggg.....................dggggggggggggggggggggg....................gggggggggggggggggggggg....................gggggggggggggggggggggg....................ggggggggdgggggggggggg.....................ggggggggggggggggg.gggg....................gggggdggggggggggdgdggg....................gggggdggg.dggggggggggg....................ggggggdddgdgggggggggggd...................ggggggggggggggggggggggd...................ggggggggggggggggggggsg....................gggggggggggggggggggggg....................gggggggggggggggggggggg....................gggggggggggggggggggggg....................ggggggggg.ddgggggggdgg....................ggggggggd..ggd..ggggg.....................ggggggggggggg.d.ggggg.....................gggggggggggggddgggggg.....................ggggggggggggggggddgsg.....................gggggggggggggggggdgs......................ggggggggggggggggggsg......................ggggggggggggggggggg.......................ggggggggggggggggggg.......................ggggggggggggggggggd.......................ggggggggggggggggggd.......................gggddgggggggggggg.........................gggggggggggggggg..d.......................gggggggdggggggg.dd........................ggggggggggggggd...........................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/3536)*size-.5,v=clamp(.5+z/3536)*size-.5;
    const i=Math.floor(u),j=Math.floor(v);
    const at=(a,b)=>{
      if(a<0||b<0||a>=size||b>=size)return tone;
      const c=coverMap[b*size+a];
      return c==='g'?rgb('375831'):c==='r'?rgb('ad5535'):c==='s'?rgb('c4a371'):c==='d'?rgb('595344'):tone;
    };
    return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j);
  };
  const face = (a,b,c,i,j) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope,i,n);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('466238','c9c3b0',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    const pigment=mix(baseColor,mix(tone,sampleTone(x,z,tone),.66),weight*1.43);
    const weathering=clamp((Math.abs(z)-1025+22*cover(x,z,53))/195);
    tri(out,slot,a,b,c,mix(pigment,'a6998f',weathering));
  };
  const rows = Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const [x,y,z]=ground(i,j,n);
    return [x,y-site.elevation,z];
  }));
  // Compare both possible diagonals with a fresh center sample of the source
  // elevation field. Add a center vertex only where neither diagonal resolves the shape.
  // Boundary samples are unchanged, so the terrain skirt shares all of its edge vertices.
  const cells=[], limit=[68,488,2384,10400][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=rows[j][i],b=rows[j+1][i],c=rows[j+1][i+1],e=rows[j][i+1];
    const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5;
    const y=i===n/2 ? (a[1]+b[1]+c[1]+e[1])*.25 : ground(i+.5,j+.5,n)[1]-site.elevation;
    const ac=Math.abs(y-(a[1]+c[1])*.5), be=Math.abs(y-(b[1]+e[1])*.5);
    cells.push({i,row:j,a,b,c,e,x,y,z,ac,be,error:Math.min(ac,be)});
  }
  cells.sort((a,b)=>b.error-a.error);
  for(const [rank,{i,row:j,a,b,c,e,x,y,z,ac,be,error}] of cells.entries()){
    if(rank<limit && error>tolerance){
      const m=[x,y,z];face(a,b,m,i,j);face(b,c,m,i,j);face(c,e,m,i,j);face(e,a,m,i,j);
    }else if(ac<be){face(a,b,c,i,j);face(c,e,a,i,j);}
    else{face(a,b,e,i,j);face(b,c,e,i,j);}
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

const bedColor='a3a18e';
const shore=samples.map(row=>{
  const i=row.findIndex(y=>y<22);
  return width*((i-(22-row[i])/(row[i-1]-row[i]))/(row.length-1)-.5);
});
function bluff(i,j,n){
  const z=depth*(j/n-.5),v=18*i/n;
  const t=(shore.length-1)*j/n,k=Math.min(shore.length-2,Math.floor(t));
  const toe=shore[k]*(1-t+k)+shore[k+1]*(t-k)+6*cover(0,z,53);
  const lip=toe-18-8*cover(z,0,116);
  const crest=Math.min(128,Math.max(height(lip-57,z),height(lip-111,z)));
  let x,y;
  if(v<=6){
    x=-width/2+(lip+width/2)*v/6;
    y=Math.min(128,Math.max(height(x,z),crest*clamp((x-lip+109)/109))+fade(x,z)*1.8*cover(x,z,66));
  }else if(v<=12){
    const f=(v-6)/6;
    x=lip+(toe-lip)*(.54*f+.46*f*f);
    y=crest*(1-f)+5*f;
  }else if(v<=13){
    x=toe+26*(v-12);
    y=5-6.1*(v-12);
  }else{
    x=toe+26+(width/2-toe-26)*(v-13)/5;
    y=-1.1-2.4*clamp((v-13)*1.46)+.16*cover(x,z,144);
  }
  // Reduce the relief towards both DEM boundaries. Let the wooded cap
  // and the ends slip under the continuous terrain instead of exposing
  // a vertical cut across the beach and the flint beds.
  const u=clamp((Math.abs(z)-1050)/240),end=u*u*(3-2*u);
  const natural=Math.min(height(x,z),Math.max(-2,3+(toe-x)*.67));
  y+=(natural-y)*end;
  y-=end*11;
  return [x,Math.max(-6.5,y),z];
}
export function build(out,d){
  relief(out,d,-8,bluff,(x,y,z,slope,k,n)=>{
    const v=k*18/n,patch=cover(x,z,134);
    if(v<6&&slope<.27)return ['beech',mix('315731','859646',.48+patch*.67)];
    if(v<12) {
      const layer=y+4*patch+z*.004;
      if(Math.abs(layer-31)<1.5||Math.abs(layer-68)<1.9)return ['flint','c3b9ac'];
      const face=mix('d0c8b4','faf6e4',.68+.45*cover(y,z,57));
      return ['chalk',mix('b3a48e',face,clamp((y-6)/13))];
    }
    if(v<13)return ['flint',mix('918876','d0bda3',.5+.42*patch)];
    return ['chalk',mix('85b8a4','457e8c',clamp((v-13)/3)+patch*.16)];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;


// Cape of Good Hope. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "cape_of_good_hope",
  "title": "Cape of Good Hope",
  "anchor": [
    18.473,
    -34.355
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -908.35,
        -711.95
      ],
      [
        908.35,
        -711.95
      ],
      [
        908.35,
        711.95
      ],
      [
        -908.35,
        711.95
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "description": "The lower rocky promontory at the southwestern turn of the Cape Peninsula, with a narrowing stone shelf, taller inland spine and pockets of low vegetation.",
  "estimates": [
    "The footprint includes the story headland and adjoining ridge. The taller Cape Point lighthouse headland to the east is outside this model.",
    "Elevations below the waterline are treated as a shallow apron. Surf, sandstone beds, fynbos cover and weathered rock colour are approximate."
  ],
  "terrain": "Replace the 1850 × 1450 m core patch with absolute elevations and merge over the outer skirt. Preserve host seawater at zero datum over the submerged shelf.",
  "sources": [
    {
      "url": "https://qualla.com/cape-of-good-hope/",
      "license": "CC BY-SA 4.0",
      "facts": "The Cape of Good Hope is a rocky southwestern headland of the Cape Peninsula, distinct from Cape Agulhas.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/4516/4929.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. New Zealand terrain © 2011 Crown copyright, Land Information New Zealand and the New Zealand Government. Norway terrain © Kartverket. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1850 by 1450 m centred at the model anchor, north up.",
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
  "fynbos": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  },
  "foreshore": {
    "slot": "trim",
    "graph": "stone_limestone_weathered",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 1850, depth = 1450;
const samples = [
  '-1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 3 4 4 5 7 9 9 12 17 19 25 33 36 40 49 55 63 67 76 78 78 82 87 89 92 95 98 103 104 107 110 111 113 113 114 118 120 125 130 133 137 141 144 147 149 155 163 164 164 161 159 157 154 153 149 146 131 119 112 96 82 74',
  '-1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 1 2 4 6 7 9 9 11 15 16 21 30 31 35 43 49 60 64 72 74 75 79 84 85 88 90 94 97 98 100 103 105 109 109 110 112 113 116 121 125 131 135 138 143 144 150 157 159 159 157 155 155 155 156 154 153 137 126 122 107 96 89',
  '0 0 0 0 -1 -1 -1 -1 -1 -1 0 1 1 4 6 7 9 10 10 12 14 16 21 23 27 34 39 52 57 64 67 68 73 76 76 79 80 83 87 88 90 93 94 98 102 103 104 104 106 112 114 117 123 125 131 134 138 142 145 147 147 147 148 150 152 154 154 151 138 132 120 109 107',
  '0 0 0 0 0 -1 -1 -1 -1 -1 0 0 1 2 5 6 7 9 9 11 11 15 17 19 22 29 33 46 52 57 63 66 70 71 71 74 77 79 84 85 87 89 90 93 97 99 100 100 104 108 109 112 117 119 125 128 133 134 136 141 142 143 144 146 149 153 153 152 145 139 126 115 115',
  '0 0 0 0 0 0 -1 -1 -1 0 0 0 1 2 4 4 6 7 8 9 9 14 15 16 17 25 29 40 45 51 59 62 66 67 67 70 74 76 82 83 85 86 86 88 92 94 97 98 102 105 106 109 113 115 120 122 127 128 129 136 138 139 141 144 146 151 151 151 149 145 132 124 122',
  '1 1 1 1 0 0 0 0 0 0 0 0 0 1 3 3 4 5 6 6 6 10 14 13 14 19 22 30 32 41 47 51 59 63 63 64 69 71 75 76 79 81 81 82 83 85 91 94 97 100 100 105 107 108 111 113 115 120 123 129 131 131 135 137 139 143 145 147 146 145 141 137 135',
  '1 1 1 1 0 0 0 0 0 0 0 0 0 1 3 3 3 4 5 4 4 8 12 11 12 17 20 25 29 37 42 45 55 59 59 61 66 68 71 73 76 78 79 80 81 82 88 90 93 95 97 101 102 104 107 109 112 117 120 126 128 129 130 132 133 138 141 143 143 143 141 139 139',
  '1 1 1 1 1 0 0 0 0 0 0 0 0 0 3 3 3 4 4 3 2 5 10 9 10 16 18 22 26 33 38 40 48 53 54 58 63 65 69 70 73 76 77 78 79 81 85 86 88 91 93 96 98 100 104 106 109 114 117 123 126 126 126 127 128 133 136 138 140 140 138 139 139',
  '1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 2 4 4 2 1 4 7 8 8 13 15 18 22 30 34 35 40 47 49 54 61 63 67 69 70 73 75 75 77 79 81 82 83 87 89 92 95 97 101 103 106 111 114 119 122 122 123 123 124 128 130 133 135 136 135 136 137',
  '1 1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 2 2 2 3 4 5 6 6 7 9 13 15 21 24 24 30 37 40 47 55 59 62 64 67 69 70 70 72 74 75 75 76 81 84 87 91 93 95 96 99 103 106 111 114 115 118 118 118 120 121 123 126 127 128 130 131',
  '1 1 1 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 0 1 1 3 3 5 6 6 6 6 7 11 13 17 19 20 28 35 38 44 51 57 59 61 65 68 68 68 70 72 73 72 74 79 81 85 89 91 93 94 96 100 102 107 111 112 116 116 115 118 118 119 122 123 125 126 127',
  '0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 2 3 4 5 6 6 6 5 6 9 11 15 16 17 26 32 36 41 47 52 57 59 64 66 67 66 68 70 70 69 72 77 78 82 86 89 91 92 95 96 98 104 108 110 113 113 112 114 115 116 118 120 122 122 123',
  '0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 3 3 3 4 6 6 6 5 6 8 10 13 15 16 23 30 34 40 45 48 54 57 62 65 66 66 67 68 69 67 70 75 75 78 83 86 89 89 92 93 95 101 106 107 110 110 109 110 112 112 115 117 118 119 120',
  '0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 0 0 1 1 3 3 4 5 6 7 8 9 10 12 13 16 24 28 37 40 42 48 51 55 59 61 65 66 67 67 68 69 72 73 74 73 76 80 81 83 86 88 93 97 98 101 101 102 103 102 104 109 110 111 114 116',
  '0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 0 0 1 1 2 2 3 4 7 7 6 7 9 11 13 15 21 24 33 38 40 45 48 52 56 58 63 65 66 67 68 69 71 72 72 71 72 76 78 81 83 84 89 93 94 96 96 97 98 98 100 105 107 109 112 113',
  '0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 0 0 0 1 1 2 2 2 4 7 6 6 6 7 10 13 15 18 22 30 36 38 43 46 50 54 56 61 64 65 68 69 70 71 71 71 70 70 75 77 80 81 82 86 90 91 93 93 94 95 96 98 103 105 108 110 111',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 3 3 4 6 5 6 6 6 7 10 15 17 19 24 30 34 39 42 47 53 57 61 65 66 69 70 70 69 69 70 69 71 74 75 76 77 79 82 86 87 87 87 87 90 91 94 99 102 105 108 109',
  '0 0 0 0 0 0 0 0 0 0 0 1 1 1 0 0 1 1 1 1 1 1 2 2 5 5 5 5 5 5 6 9 13 16 18 22 27 31 37 40 46 54 58 64 66 67 70 70 68 69 69 70 70 71 73 73 74 76 77 80 83 83 84 84 84 85 87 91 96 99 103 106 107',
  '0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 4 5 5 5 5 5 6 8 12 16 17 21 26 29 35 39 46 54 59 65 67 68 70 70 68 69 69 70 70 71 72 71 72 75 76 78 80 81 82 82 82 82 84 88 94 95 100 103 104',
  '0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 4 4 5 4 4 5 6 7 12 14 15 20 25 27 34 39 46 54 58 64 67 67 69 69 69 69 70 70 70 70 70 70 72 75 75 76 78 79 81 80 79 81 82 86 90 91 95 99 100',
  '0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 3 4 3 3 4 6 7 10 13 15 18 22 26 36 39 45 51 54 60 63 65 67 68 68 69 70 70 71 70 69 68 70 72 72 73 75 76 77 77 77 79 80 82 84 85 88 91 91',
  '0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 3 3 3 5 7 9 12 14 17 21 25 35 37 43 49 52 58 62 64 66 66 67 69 70 70 71 71 69 68 69 71 71 72 74 75 75 75 76 78 79 79 81 82 85 88 89',
  '0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 1 2 2 2 3 4 5 7 11 12 15 21 23 31 34 39 47 49 56 61 63 65 65 66 68 70 71 72 72 70 69 69 70 71 71 73 73 74 73 74 76 77 76 78 80 81 84 86',
  '0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 1 1 2 1 3 4 4 6 10 11 14 20 22 28 30 35 43 47 55 60 62 65 65 65 68 69 71 72 72 70 70 69 70 71 71 71 72 74 72 72 75 75 74 76 78 79 82 83',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 7 9 10 11 15 17 20 23 30 37 41 51 56 59 62 63 65 67 69 71 71 71 71 71 69 71 72 71 70 70 71 71 70 71 71 70 69 70 74 74 73',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 4 7 8 9 10 12 13 16 19 27 34 38 48 54 57 60 62 64 67 68 70 70 70 70 70 70 73 74 72 70 69 69 68 68 68 67 64 63 64 69 68 66',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 4 6 8 8 9 10 10 13 16 25 32 36 46 53 56 59 60 63 65 68 70 70 70 70 70 71 74 75 73 71 68 67 65 65 65 63 59 57 58 61 62 61',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 5 6 7 7 8 9 8 10 12 19 28 33 41 50 53 57 59 61 64 67 70 70 69 69 70 72 74 74 73 70 68 62 57 57 55 53 51 46 46 46 50 52',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 6 6 6 7 8 9 9 10 12 16 26 31 40 48 52 56 58 61 65 68 71 70 69 69 70 71 73 73 71 68 66 59 53 52 48 46 44 41 40 41 43 45',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 7 6 6 6 8 9 9 10 11 14 23 27 37 47 51 55 58 60 66 68 71 70 69 69 69 71 72 71 68 65 62 56 49 47 41 39 38 35 34 35 37 38',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 6 6 6 8 8 8 9 10 14 19 23 34 44 48 54 57 60 65 68 70 70 68 68 68 70 70 69 65 61 58 52 44 41 33 31 31 29 28 28 30 30',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 3 6 7 7 7 7 8 9 11 15 18 28 38 43 50 52 58 63 65 67 69 68 67 67 66 67 65 56 51 49 41 31 24 19 20 22 19 19 20 23 23',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 3 6 6 6 7 7 7 8 10 14 17 25 35 40 48 50 56 60 62 66 69 69 67 67 65 65 62 48 44 42 34 25 18 14 16 17 16 17 18 20 19',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 3 5 5 5 6 6 6 7 9 12 15 22 32 38 44 47 53 58 60 64 68 69 68 67 65 63 58 40 35 33 26 18 14 10 11 13 13 14 16 16 14',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 2 2 2 3 5 6 6 6 5 7 9 12 19 29 34 39 42 48 52 53 59 67 69 69 68 65 60 52 31 20 20 15 11 8 4 2 12 12 1 5 7 7',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 2 2 5 6 6 6 5 6 9 12 19 28 32 37 40 46 49 51 56 65 68 69 68 66 61 54 30 16 15 12 10 7 3 0 9 9 -2 2 5 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 2 3 4 6 7 6 5 6 9 12 17 26 30 36 38 44 47 49 55 63 66 69 69 66 63 58 29 13 10 10 12 10 7 7 6 6 7 8 10 11',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 3 3 6 7 7 6 6 9 12 17 24 28 36 38 44 47 49 54 63 66 68 68 66 64 60 27 10 7 10 9 7 5 4 4 4 5 6 7 8',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 2 5 7 8 7 6 9 12 17 23 28 36 39 46 51 53 57 65 66 66 65 63 58 48 18 7 5 9 5 3 0 0 0 0 1 2 3 4',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 3 5 7 8 7 7 9 12 16 25 29 36 40 47 52 54 60 66 67 66 64 61 53 41 13 6 14 8 3 1 -1 -2 -2 -1 0 1 1 2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 3 5 7 8 7 7 9 11 16 26 30 37 41 49 53 55 61 66 68 65 64 59 48 39 9 15 12 6 2 0 -2 -3 -3 -2 -1 -1 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 5 7 8 8 7 8 10 17 28 31 38 42 49 53 55 59 64 66 64 65 58 46 39 8 13 10 5 0 -1 -3 -3 -3 -3 -2 -2 -1 -1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 6 8 8 8 6 8 12 22 32 35 41 45 49 50 50 43 50 50 59 64 61 45 31 10 5 8 3 -1 -2 -4 -4 -4 -4 -3 -3 -2 -2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 6 7 8 8 6 9 12 25 34 38 44 46 48 47 45 36 36 39 48 55 54 41 26 11 8 8 5 6 -2 -4 -4 -4 -4 -3 -3 -3 -3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 2 5 6 7 7 6 9 13 26 36 40 46 48 47 43 40 31 26 31 37 44 45 36 24 13 12 10 5 5 -2 -3 -4 -4 -4 -3 -3 -3 -3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 2 3 4 5 5 6 9 15 27 38 44 49 50 47 36 31 23 19 23 29 29 35 31 25 15 15 13 6 3 -1 -2 -3 -3 -3 -3 -2 -2 -2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 3 4 4 5 6 10 15 29 40 45 49 50 43 28 23 19 16 21 27 27 30 31 25 15 15 13 5 2 -1 -2 -2 -2 -2 -2 -2 -2 -2',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 3 4 4 5 6 10 15 30 41 46 49 48 38 20 16 14 12 17 25 26 25 28 22 13 12 10 5 3 0 -1 -1 -2 -2 -2 -1 -1 -1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 1 2 4 4 5 9 14 28 40 45 47 46 34 15 12 9 6 12 21 21 21 18 15 9 7 6 6 3 1 0 0 -1 -1 -1 -1 -1 -1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 1 2 4 4 4 10 14 26 36 39 38 38 29 15 12 5 0 2 8 8 5 3 4 3 3 3 5 2 2 1 1 1 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 1 2 4 4 4 10 15 26 32 33 33 33 28 17 13 4 1 0 4 5 0 2 3 3 3 4 5 3 2 2 1 1 1 1 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 1 2 4 5 4 10 16 25 27 26 27 26 27 17 11 3 1 10 7 5 4 3 3 4 4 4 3 3 3 2 2 2 1 1 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 4 7 6 11 16 17 17 12 12 15 7 14 11 7 6 3 2 1 1 2 2 3 3 3 3 3 2 2 2 2 2 2 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 4 6 5 8 11 15 14 7 6 7 4 12 9 6 4 2 1 1 1 1 2 3 3 3 3 2 2 2 2 2 2 2 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 5 8 6 9 13 12 6 4 3 11 10 7 4 3 1 0 0 0 1 2 2 2 2 2 2 2 2 2 2 2 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 3 5 7 5 8 10 8 6 3 3 9 8 6 3 2 0 0 -1 0 0 1 2 2 2 2 2 2 2 2 2 1 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 5 5 7 5 4 3 8 7 6 5 3 1 1 -1 -1 -1 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 4 4 6 7 7 7 7 6 4 4 2 1 0 -1 -1 -1 -1 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 3 4 5 5 5 5 4 3 3 1 0 0 -1 -1 -1 -1 0 0 1 1 1 1 1 1 1 1 1 1 1 1 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 4 4 4 3 3 2 2 1 0 0 -1 -1 -1 -1 0 0 1 1 1 1 1 0 0 1 1 1 1 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 0 0 0 0 0 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -3 -3 -3 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -3 -3 -3 -3 -2 -2 -2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -3 -3 -3 -3 -3 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -3 -3 -3 -3 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -2 -3 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -2 -2 -2 -2 -2 -2 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -2 -2 -2 -2 -2 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
  const coverMap='..s.gdg..dgddddddddgggdddd..d.............gsss.gdgdddgdgdggddddddd....sd............gg.ssdgdggggdgdggddgddd...d..s.............gg.ssdggggdgdggdggggddd..d.d...............d..ssdggdggddddd.dgddddddddd................gsss.dgdddgdg.d.dgggd.ddddd...d.............g.ss..ggddg.d..ggd...dgd.ddd.d.............ggg.s..dggddd..dgddddddgdd.d.dd..dd..........d...dgdggdddgddgddddgggddd.ddddd...........ds..dddddgdgggddddgggggddd.dddd...........gss..dddggddggggdgdgggggddddddd.............ss..ddggdddddddddgdddddgddddd............d.s...ddgdddddddddddggddd.sddd..............d...ddggggdddddddddgggd..ggd...............gss.ddddd..ddddd.ddddddgggd................ds..dddsssd.d..dd..d.ddggg.................ds.dddds.s...ss.sss..dggg...................s.dddss..ss.ssssss.gggg..................dss.ddd.ssssssssss.sdggg...................dss.dggdg..s.s.....dd.......................s.dggggg.ss.......dds....................ds....gg.dss.....g...g....................ds...s.ddds.ggggdg.........................ss...sdd.sg..............................dsss..ss....................................s.s.s.....................................d.........................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/2516)*size-.5,v=clamp(.5+z/2516)*size-.5;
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
    const tone=mix('716646','625447',clamp((slope-.18)*1.7));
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

const bedColor='776551';
export function build(out,d) {
  relief(out,d,-9,(x,z,h)=>{
    const rock=cover(x+z*.29,z*.58,47);
    if(h<1)return -3.3+.2*rock;
    const shelf=clamp(h/12)*clamp((85-h)/31);
    return h+fade(x,z)*(shelf*(4.9*rock+1.8*cover(x,z,20))+clamp(h/80)*2.8*cover(x,z,66));
  },(x,y,z,slope)=>{
    const scrub=cover(x,z,108);
    if(y<=.4)return ['rock',mix('316571','40747c',.45+scrub*.48)];
    if(y<4) return ['foreshore',mix('778681','b4b9a9',.36+scrub*.24)];
    const brown=mix('765949','b59875',.47+scrub*.32);
    const green=mix('54633a','929050',.48+.57*scrub);
    const moss=clamp((y-11)/26+.56*scrub-clamp((slope-.2)*1.85));
    return [moss>.34?'fynbos':'rock',mix(brown,green,moss)];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

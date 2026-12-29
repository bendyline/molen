// Carsaig Arches. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [0.19,0.31],
  "id": "carsaig_arches",
  "title": "Carsaig Arches",
  "anchor": [
    -6.05244,
    56.2931
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -221.932,
        -202.292
      ],
      [
        221.932,
        -202.292
      ],
      [
        221.932,
        202.292
      ],
      [
        -221.932,
        202.292
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -221.932,
          -202.292
        ],
        [
          221.932,
          -202.292
        ],
        [
          221.932,
          202.292
        ],
        [
          -221.932,
          202.292
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The Carsaig tunnel arch and the separate keyhole stack below the basalt cliffs on Mull.",
  "estimates": [
    "The story supplies a 20 m high, 20 m wide, 43 m long tunnel. Cliff interfaces, stack height and keyhole opening are inferred. Invalid nearshore returns are flattened to sea level."
  ],
  "terrain": "Replace the 452 × 412 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/56.2931/-6.05244","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"First arch POI 17595155932473 at [127,3]. Second arch POI 17595155932704 at [-23,32].","date":"2026-12-27"},
    {
      "url": "https://qualla.com/carsaig-arches/",
      "license": "CC BY-SA 4.0",
      "facts": "Carsaig Arches location and landscape context. The Carsaig tunnel arch and the separate keyhole stack below the basalt cliffs on Mull.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15832/10155.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 452 by 412 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15833/10155.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 452 by 412 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15832/10156.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 452 by 412 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/15833/10156.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 452 by 412 m centred at the model anchor, north up.",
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
  "sea": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.31,
    "metallic": 0
  }
};

const width = 452, depth = 412;
const samples = [
  '114 125 132 139 148 153 157 161 164 166 169 170 171 171 171 172 174 177 181 182 183 182 180 176 173 170 166 164 162 160 158 156 155 154 153 152 151 151 150 150 149 149 149 149 149 150 150 150 151 152 153 153 154 154 154 154 153 153 153 153 153 153 152 151 150 149 148 146 145 144 143 142 141',
  '108 119 126 133 142 147 150 155 157 159 162 163 164 164 165 166 168 170 174 176 177 176 174 170 167 164 160 158 156 153 151 149 148 147 146 145 145 144 143 143 143 142 142 142 143 143 143 144 145 145 146 147 147 148 148 147 147 147 147 147 147 147 147 146 145 144 143 142 141 140 139 138 137',
  '100 110 117 124 132 137 141 145 147 149 152 153 154 155 155 157 159 161 165 166 168 167 165 161 158 155 150 148 146 143 142 139 138 137 136 135 134 134 133 133 132 132 132 132 132 133 133 134 135 135 136 137 138 138 138 138 138 138 139 139 139 140 140 139 138 137 136 135 134 133 133 132 131',
  '94 104 111 118 126 131 134 138 141 143 145 146 148 148 149 151 153 155 158 160 161 160 159 154 151 148 144 141 139 137 135 133 132 130 129 128 128 127 126 126 126 125 125 126 126 126 127 127 128 129 130 131 131 132 132 132 132 133 133 133 134 134 134 134 133 132 131 130 130 129 128 128 127',
  '89 99 106 112 120 125 128 132 134 136 139 140 142 142 143 145 146 148 151 153 154 153 152 147 145 142 137 135 133 130 128 126 125 124 122 121 121 120 119 119 119 119 119 119 119 119 120 120 121 122 123 124 125 126 126 126 127 127 128 128 129 129 129 129 128 127 127 126 125 125 124 124 123',
  '84 94 100 106 114 118 122 126 128 130 133 134 135 136 137 139 140 142 144 146 147 146 144 141 138 135 130 128 126 123 121 119 118 117 115 115 114 113 113 112 112 112 112 112 112 113 113 114 115 115 117 118 118 119 120 120 121 121 122 123 123 124 124 124 123 122 122 121 121 120 120 120 120',
  '80 88 94 100 108 112 115 119 122 124 126 128 129 130 131 133 134 136 138 139 140 139 137 134 131 128 124 121 119 116 115 112 111 110 109 108 107 106 106 105 105 105 105 105 105 106 106 107 108 109 110 111 112 113 114 114 115 115 117 117 118 119 119 119 118 118 117 117 116 116 116 116 116',
  '75 83 89 94 101 105 109 113 115 117 120 122 123 124 125 127 128 129 131 132 133 132 130 127 124 122 117 115 112 109 108 105 104 103 102 101 100 99 99 98 98 98 98 98 98 99 99 100 101 102 104 104 105 107 107 108 109 110 111 112 113 113 114 113 113 113 112 112 112 112 112 112 112',
  '71 78 83 88 95 99 102 106 109 111 114 116 118 119 120 121 122 123 125 126 126 125 124 120 118 115 110 108 106 103 101 99 97 96 95 94 93 92 92 91 91 91 91 91 91 92 93 93 95 95 97 98 99 100 101 102 103 104 105 106 107 108 108 108 108 108 108 107 107 108 108 108 108',
  '64 70 75 79 85 88 92 96 99 102 105 107 109 110 111 112 113 114 116 116 116 115 114 110 108 105 100 98 95 92 90 88 87 86 84 83 83 82 81 81 81 81 81 81 81 82 82 83 84 85 87 88 89 91 92 93 94 95 97 98 99 100 101 101 100 100 100 101 101 101 101 101 101',
  '60 66 69 73 78 81 85 90 93 95 99 101 103 104 105 107 108 109 110 110 110 109 108 104 101 98 93 91 88 85 83 81 80 79 77 76 76 75 74 74 74 74 74 74 74 75 76 77 78 79 81 82 83 84 85 87 88 90 91 93 94 95 95 96 95 96 96 96 96 97 97 97 97',
  '56 61 64 67 71 75 78 83 86 89 93 94 97 98 99 101 102 103 104 105 105 103 101 97 94 91 86 84 81 78 76 74 73 71 70 69 68 68 67 67 67 67 67 67 68 69 69 70 72 73 74 75 76 78 79 80 82 84 86 87 88 90 90 91 91 91 91 91 92 92 92 93 93',
  '52 56 59 61 65 68 71 76 79 82 86 88 91 92 93 95 96 97 99 99 99 97 95 91 88 85 79 77 74 71 69 67 65 64 63 62 61 61 60 60 60 60 60 61 61 62 63 64 66 67 68 69 70 71 73 74 76 78 80 82 83 85 85 86 86 86 86 87 87 88 88 88 89',
  '48 52 54 56 60 62 65 70 73 76 80 82 85 86 88 90 91 92 93 93 93 91 89 84 81 78 72 69 67 64 62 60 58 57 56 55 54 53 53 53 53 53 53 54 55 56 57 58 60 61 62 63 64 65 66 68 70 72 74 76 78 80 80 81 81 81 82 82 83 83 84 84 84',
  '45 48 49 51 54 56 59 63 66 69 73 76 78 80 82 84 85 86 88 88 88 86 83 78 74 71 65 62 60 57 55 52 51 50 49 48 47 46 46 46 46 46 46 47 49 51 52 53 55 55 57 57 58 59 60 61 64 66 69 71 73 75 76 76 77 77 77 78 79 79 79 80 80',
  '39 42 43 45 47 49 50 54 57 60 64 66 69 71 73 76 77 78 80 80 79 77 74 68 65 61 55 52 50 46 44 42 41 40 38 38 37 36 36 36 36 36 37 38 40 43 44 46 47 48 49 49 49 50 51 52 55 57 61 63 65 68 69 69 70 70 71 72 72 73 73 73 73',
  '36 38 39 41 42 44 45 48 50 53 58 60 63 66 68 70 72 73 74 75 74 71 69 62 58 55 49 46 43 40 38 36 34 33 32 31 31 30 30 29 29 30 31 33 35 38 40 41 43 44 44 44 44 44 45 47 50 52 55 58 60 63 65 65 66 66 67 68 68 68 69 69 69',
  '33 34 35 37 38 39 40 42 45 48 52 54 58 60 62 65 66 68 69 69 69 66 63 57 53 49 43 40 37 34 32 30 29 28 27 26 25 25 24 24 24 25 26 28 30 34 36 37 39 40 40 40 39 40 40 42 45 47 51 53 56 59 60 61 62 62 63 63 64 64 64 64 64',
  '29 31 32 33 34 34 35 37 39 42 46 49 52 55 57 60 61 62 64 64 64 61 58 52 48 44 38 35 32 29 27 25 24 23 22 21 20 20 20 19 19 20 22 24 26 30 32 34 35 36 36 36 35 35 36 37 40 43 46 49 52 55 56 57 58 58 59 59 60 60 60 60 60',
  '26 27 28 29 30 30 31 33 35 37 41 44 47 49 52 55 56 57 59 59 59 56 53 47 43 39 33 31 28 25 23 21 20 19 18 17 17 16 16 16 16 16 18 20 23 27 29 31 32 33 33 32 32 32 32 34 37 39 43 45 48 51 52 53 54 54 55 55 56 56 56 56 56',
  '24 24 24 25 25 26 27 29 31 33 37 39 42 45 47 50 51 52 54 54 54 51 49 43 39 35 30 27 25 22 20 18 17 16 15 14 14 13 13 13 13 14 15 18 20 24 26 28 29 30 30 29 29 29 29 31 34 36 40 42 44 47 49 49 50 50 51 51 51 52 52 52 52',
  '19 19 19 19 20 20 21 23 25 27 31 33 36 38 40 42 44 45 46 47 47 45 42 37 34 31 26 23 21 18 16 15 13 13 12 11 11 10 10 10 10 11 12 15 17 21 22 24 25 26 26 26 25 26 26 28 30 32 36 38 40 42 43 44 44 45 45 45 46 46 46 46 46',
  '17 16 16 16 16 17 18 20 22 24 27 29 32 34 35 38 39 40 42 42 42 40 38 34 31 28 23 21 19 16 14 13 12 11 10 9 9 8 8 8 8 9 11 13 15 18 20 22 23 24 24 24 24 24 25 26 28 30 33 35 37 39 40 40 41 41 41 42 42 42 42 42 42',
  '14 13 13 13 13 14 15 17 19 21 24 26 28 30 31 33 35 36 37 37 38 36 34 30 28 25 21 19 17 14 13 11 10 10 9 8 8 7 7 7 8 8 10 12 14 17 18 20 21 22 22 22 22 23 23 24 27 28 31 33 34 36 37 37 37 38 38 38 38 38 38 38 38',
  '12 11 10 10 10 11 13 15 17 19 21 23 25 26 27 29 30 31 32 33 33 32 31 27 25 23 19 17 15 12 11 10 9 8 8 7 7 6 6 6 7 7 9 11 12 15 17 18 19 20 20 20 20 21 22 23 25 27 29 30 32 33 34 34 34 34 34 35 35 35 35 35 35',
  '9 8 8 8 8 9 11 13 15 16 19 20 22 23 24 25 26 27 28 28 29 28 27 24 22 20 16 15 13 11 10 8 8 7 7 6 6 6 5 6 6 7 8 10 11 14 15 16 18 18 19 19 19 20 20 21 23 25 27 28 29 30 31 31 31 31 31 31 32 32 32 32 32',
  '7 6 6 5 6 7 9 11 13 14 16 17 18 19 20 21 22 23 24 24 24 24 23 21 19 17 14 13 11 9 8 7 7 6 6 5 5 5 5 5 5 6 7 9 10 12 14 15 16 17 17 17 18 18 19 20 22 23 25 26 27 28 28 28 28 28 28 28 28 29 29 29 29',
  '5 4 4 4 5 6 7 10 11 12 14 15 16 16 17 18 18 19 20 20 20 20 19 18 16 15 12 11 9 8 7 6 6 5 5 5 4 4 4 4 5 5 7 8 9 11 12 13 14 15 16 16 16 17 18 18 20 21 22 23 24 25 25 25 25 26 26 26 26 26 26 26 26',
  '2 1 1 1 2 3 5 7 9 10 11 11 12 12 13 13 13 14 14 15 15 15 14 13 12 11 9 8 7 6 5 4 4 4 4 3 3 3 3 3 4 4 5 6 8 9 10 11 12 13 13 14 14 15 15 16 17 18 19 20 21 21 22 22 22 22 22 22 22 22 22 22 22',
  '0 -1 -1 0 1 2 4 6 7 8 9 9 10 10 10 10 11 11 11 11 12 12 12 11 10 9 7 6 5 4 4 4 3 3 3 3 3 3 3 3 3 4 5 6 7 8 9 10 11 11 12 12 13 13 14 15 16 16 17 18 18 19 19 19 19 19 19 20 20 20 20 20 20',
  '-1 -2 -2 -2 0 1 3 5 6 6 7 8 8 8 8 8 8 8 9 9 9 9 9 9 8 7 6 5 4 3 3 3 3 3 2 2 2 2 2 2 3 3 4 5 6 7 8 9 10 10 11 11 12 12 13 13 14 15 16 16 16 17 17 17 17 17 18 18 18 18 18 18 18',
  '-3 -4 -4 -3 -2 0 1 3 4 5 6 6 6 6 6 6 6 6 6 7 7 7 7 7 6 6 4 4 3 3 2 2 2 2 2 2 2 2 2 2 2 2 3 4 5 6 7 7 8 9 10 10 10 11 11 12 13 13 14 14 15 15 15 15 16 16 16 16 16 16 16 16 16',
  '-4 -5 -5 -4 -3 -2 0 2 3 4 4 5 5 5 5 4 5 5 5 5 5 5 5 5 5 4 3 3 2 2 2 2 2 2 1 1 1 1 1 1 2 2 3 3 4 5 6 6 7 8 9 9 9 10 10 11 11 12 12 13 13 13 14 14 14 14 14 14 14 15 15 15 15',
  '-5 -6 -6 -6 -4 -3 -2 0 2 2 3 3 3 3 3 3 3 3 3 4 4 4 4 4 3 3 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 3 4 5 6 6 7 8 8 8 9 9 9 10 10 11 11 12 12 12 12 13 13 13 13 13 13 13 14 14',
  '-6 -8 -8 -7 -6 -5 -4 -2 -1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 4 5 5 6 7 7 7 8 8 8 8 9 9 10 10 10 11 11 11 11 11 12 12 12 12 12 12',
  '-7 -8 -9 -9 -8 -7 -5 -3 -2 -1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 1 1 1 2 2 3 3 4 5 5 6 6 7 7 7 7 8 8 8 9 9 10 10 10 10 11 11 11 11 11 11 12 12',
  '-7 -9 -9 -10 -9 -8 -7 -5 -3 -2 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 3 3 4 5 5 6 6 6 6 7 7 7 7 8 8 9 9 9 10 10 10 10 10 11 11 11 11 11',
  '-7 -9 -10 -10 -10 -9 -8 -6 -4 -2 0 0 0 0 0 0 0 0 0 0 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 3 3 4 4 5 5 5 6 6 6 6 7 7 7 7 8 8 9 9 9 9 9 9 10 10 10 10',
  '-7 -9 -10 -11 -10 -10 -9 -7 -5 -3 -1 0 0 0 0 0 6 5 4 3 2 2 1 2 3 5 9 11 12 15 17 20 22 23 22 21 19 16 17 20 24 26 28 26 24 21 19 18 18 18 18 19 20 20 21 21 21 21 21 21 20 19 18 17 17 16 16 15 14 14 14 14 13',
  '-6 -9 -10 -11 -11 -11 -10 -8 -6 -3 -1 0 0 0 0 0 6 6 4 4 3 3 2 3 4 6 9 10 11 13 15 18 20 21 20 20 18 15 16 19 22 24 25 24 22 19 18 16 16 16 17 17 18 18 19 19 19 19 19 19 18 17 16 15 15 14 14 13 12 12 12 12 12',
  '-5 -8 -9 -10 -10 -10 -9 -8 -5 -4 -1 0 0 0 0 0 6 6 5 5 4 4 4 4 6 7 9 10 11 13 15 17 19 20 20 19 18 16 16 18 20 21 22 20 19 17 16 15 14 14 15 15 15 16 17 17 17 17 16 16 15 14 14 13 12 11 11 11 10 10 10 9 9',
  '-5 -7 -8 -9 -9 -9 -9 -7 -5 -3 -1 0 0 0 0 0 6 6 5 5 4 4 5 5 6 8 10 11 12 14 15 17 19 19 20 19 18 16 16 17 19 19 19 18 17 15 14 14 14 14 14 14 14 15 15 15 15 15 14 14 13 13 12 11 10 9 9 9 9 8 8 8 7',
  '-4 -6 -7 -7 -8 -8 -7 -6 -4 -3 -1 8 8 8 8 7 6 6 6 6 5 5 6 6 7 8 10 11 12 14 15 18 19 20 20 19 18 17 16 17 17 17 17 16 15 14 13 13 13 13 13 13 13 13 14 14 14 14 13 12 12 11 10 9 8 8 8 8 7 7 7 7 6',
  '-3 -5 -5 -6 -6 -6 -6 -5 -4 -2 -1 8 8 8 7 7 6 6 6 6 5 6 6 7 8 9 10 11 12 14 15 18 19 20 20 19 18 16 16 16 16 15 15 14 14 12 12 12 12 12 12 12 12 12 12 12 12 12 11 11 10 9 9 8 7 7 6 6 6 6 6 6 6',
  '-2 -4 -4 -4 -5 -5 -4 -4 -3 -2 0 8 7 7 7 7 6 6 6 6 6 6 7 8 8 9 10 11 12 14 16 18 19 20 20 19 18 16 15 14 14 13 13 12 12 11 11 11 11 11 11 11 11 11 11 11 11 11 10 9 9 8 7 7 6 6 5 5 5 5 5 5 5',
  '-2 -2 -3 -3 -3 -3 -3 -3 -2 -1 0 47 48 48 49 50 50 51 52 52 53 53 53 53 53 53 54 54 54 54 54 54 55 54 54 53 -5749 15 14 13 12 12 11 11 10 10 11 11 11 11 11 11 11 10 10 10 9 9 9 8 8 7 6 6 5 5 -1474 -9124 36 35 35 35 34',
  '-1 -2 -2 -2 -2 -2 -2 -2 -1 -1 0 45 46 46 47 48 48 49 50 50 51 51 51 51 51 51 52 52 52 52 52 52 52 52 52 51 51 13 12 11 11 10 10 9 9 9 10 10 10 10 10 10 10 10 9 9 8 8 8 7 7 6 5 5 4 4 -3839 35 34 34 34 33 33',
  '35 36 36 37 37 38 38 39 40 40 41 42 42 43 44 44 45 46 46 47 47 48 48 48 48 48 48 49 49 49 49 49 49 49 49 48 48 11 10 9 8 8 8 8 8 8 9 9 9 9 9 9 9 9 8 8 7 7 7 6 6 5 5 4 3 3 -4737 32 32 32 31 31 31',
  '34 34 35 35 36 36 37 38 38 39 40 40 41 42 42 43 44 44 45 46 46 46 46 46 47 47 47 47 47 47 48 48 48 48 47 47 46 9 9 7 7 7 7 7 7 8 8 8 9 9 9 9 9 8 8 7 7 6 6 6 5 5 4 4 3 3 -4737 32 31 31 30 30 30',
  '32 33 34 34 35 35 36 37 37 38 39 39 40 40 41 42 42 43 44 44 45 45 45 45 45 45 46 46 46 46 46 47 47 46 46 46 45 8 7 7 6 6 6 6 7 7 8 8 9 9 9 9 8 8 7 7 6 6 6 5 5 4 4 4 3 3 -4737 31 30 30 30 29 29',
  '31 32 32 33 34 34 35 35 36 37 37 38 39 39 40 41 41 42 43 43 44 44 44 44 44 44 45 45 45 45 45 45 45 45 45 44 44 -1813 -1813 -1813 -1813 -1813 -1813 -1813 -1813 -1812 -1812 -1812 -1811 -1811 -1811 -1811 -1811 -1812 -1813 -1813 -1813 -1813 -1814 -1814 -1815 -1815 -1815 -1816 -1816 -1816 -6293 30 29 29 29 28 28',
  '30 31 31 32 33 33 33 34 35 35 36 37 38 38 39 39 40 41 41 42 42 42 43 43 43 43 43 43 44 44 44 44 44 44 43 43 43 42 42 41 41 41 40 40 40 39 39 38 38 37 36 36 36 35 34 34 33 33 32 32 31 31 31 30 30 30 29 29 29 28 28 28 27',
  '29 30 30 31 31 32 32 33 34 34 35 36 36 37 37 38 39 39 40 41 41 41 41 42 42 42 42 42 42 43 43 43 43 43 42 42 42 41 41 40 40 40 39 39 38 38 38 37 36 36 35 35 34 34 33 33 32 32 31 31 30 30 30 29 29 29 28 28 28 27 27 27 26',
  '27 28 28 29 30 30 31 31 32 32 33 34 35 35 36 36 37 37 38 39 39 39 39 40 40 40 40 40 40 41 41 41 41 41 40 40 40 39 39 38 38 38 37 37 37 36 36 35 35 34 34 33 33 32 32 31 31 30 30 29 29 29 28 28 28 27 27 27 26 26 26 26 25',
  '26 27 27 28 28 29 29 30 31 31 32 32 33 34 34 35 36 36 37 38 38 38 38 38 39 39 39 39 39 39 40 40 40 40 39 39 39 38 38 37 37 37 36 36 36 35 35 34 34 33 33 32 32 31 31 30 30 29 29 28 28 28 27 27 27 27 26 26 26 25 25 25 24',
  '24 25 25 26 26 27 27 28 28 29 30 30 31 32 32 33 33 34 35 35 36 36 36 36 36 36 37 37 37 37 37 37 37 37 37 37 36 36 35 35 35 34 34 34 33 33 33 32 32 31 31 30 30 29 29 29 28 28 27 27 26 26 26 25 25 25 25 24 24 24 23 23 23',
  '23 24 24 24 25 25 26 27 27 28 28 29 30 30 31 32 32 33 33 34 34 34 35 35 35 35 35 35 36 36 36 36 36 36 36 35 35 35 34 34 34 33 33 33 32 32 32 31 31 30 30 29 29 28 28 28 27 27 26 26 25 25 25 25 24 24 24 23 23 23 23 22 22',
  '22 22 23 23 24 24 25 25 26 27 27 28 29 29 30 30 31 31 32 33 33 33 33 34 34 34 34 34 34 35 35 35 35 35 34 34 34 33 33 33 32 32 32 31 31 31 30 30 29 29 29 28 28 27 27 27 26 26 25 25 24 24 24 24 23 23 23 23 22 22 22 22 21',
  '21 21 22 22 23 23 24 24 25 25 26 27 27 28 28 29 30 30 31 31 32 32 32 32 32 33 33 33 33 33 33 34 34 34 33 33 33 32 32 32 31 31 31 30 30 30 29 29 28 28 28 27 27 26 26 26 25 25 24 24 23 23 23 23 22 22 22 22 21 21 21 21 20',
  '19 20 20 20 21 21 22 23 23 24 24 25 26 26 27 27 28 28 29 30 30 30 30 30 31 31 31 31 31 31 32 32 32 32 31 31 31 30 30 30 29 29 29 29 28 28 28 27 27 26 26 26 25 25 24 24 24 23 23 22 22 22 22 21 21 21 21 20 20 20 20 19 19',
  '18 18 19 19 20 20 21 21 22 22 23 24 24 25 25 26 27 27 28 28 29 29 29 29 29 29 30 30 30 30 30 31 31 31 30 30 30 29 29 29 28 28 28 27 27 27 26 26 26 25 25 25 24 24 23 23 23 22 22 21 21 21 21 20 20 20 20 20 19 19 19 19 18',
  '17 17 18 18 19 19 19 20 21 21 22 22 23 24 24 25 25 26 27 27 28 28 28 28 28 28 29 29 29 29 29 29 29 29 29 29 28 28 28 27 27 27 27 26 26 26 25 25 25 24 24 23 23 23 22 22 22 21 21 21 20 20 20 20 19 19 19 19 18 18 18 18 18',
  '16 16 17 17 18 18 18 19 19 20 21 21 22 22 23 23 24 24 25 26 26 26 26 26 27 27 27 27 27 27 27 28 28 28 27 27 27 26 26 26 26 25 25 25 25 24 24 24 23 23 22 22 22 21 21 21 20 20 20 19 19 19 19 18 18 18 18 18 17 17 17 17 17',
  '15 15 16 16 16 17 17 18 18 19 19 20 20 21 21 22 22 23 23 24 24 24 25 25 25 25 25 25 25 26 26 26 26 26 26 25 25 25 25 24 24 24 23 23 23 23 22 22 22 21 21 21 20 20 20 20 19 19 18 18 18 18 17 17 17 17 17 16 16 16 16 16 15',
  '14 14 14 15 15 16 16 16 17 17 18 18 19 19 20 20 21 21 22 22 23 23 23 23 23 23 23 24 24 24 24 24 24 24 24 24 23 23 23 23 22 22 22 22 21 21 21 21 20 20 20 19 19 19 18 18 18 18 17 17 17 16 16 16 16 16 16 15 15 15 15 15 14',
  '13 13 13 14 14 14 15 15 16 16 17 17 18 18 18 19 19 20 20 21 21 21 21 21 21 21 22 22 22 22 22 22 22 22 22 22 22 21 21 21 21 20 20 20 20 20 19 19 19 18 18 18 18 17 17 17 16 16 16 16 15 15 15 15 15 15 14 14 14 14 14 14 13',
  '11 12 12 12 12 13 13 13 14 14 15 15 15 16 16 17 17 17 18 18 18 19 19 19 19 19 19 19 19 19 19 20 20 20 19 19 19 19 19 18 18 18 18 18 17 17 17 17 16 16 16 16 16 15 15 15 14 14 14 14 14 13 13 13 13 13 13 12 12 12 12 12 12',
  '10 10 11 11 11 12 12 12 13 13 13 14 14 14 15 15 15 16 16 16 17 17 17 17 17 17 17 17 18 18 18 18 18 18 18 17 17 17 17 17 17 16 16 16 16 16 15 15 15 15 14 14 14 14 14 13 13 13 13 12 12 12 12 12 12 12 12 11 11 11 11 11 11',
  '9 9 10 10 10 10 11 11 11 12 12 12 13 13 13 14 14 14 15 15 15 15 15 15 15 15 16 16 16 16 16 16 16 16 16 16 16 15 15 15 15 15 15 14 14 14 14 14 13 13 13 13 13 12 12 12 12 12 11 11 11 11 11 11 11 10 10 10 10 10 10 10 10',
  '8 8 9 9 9 9 9 10 10 10 11 11 11 11 12 12 12 13 13 13 13 13 14 14 14 14 14 14 14 14 14 14 14 14 14 14 14 14 14 13 13 13 13 13 13 12 12 12 12 12 12 11 11 11 11 11 11 10 10 10 10 10 10 10 9 9 9 9 9 9 9 9 9',
  '46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52',
  '46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52',
  '46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 46 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52 52',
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
  const n = [12,32,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('67783a','595044',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[123,272,1578,9153][d];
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

const bedColor='453f40';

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

// Successive cross-sections run from one end of the outcrop to the
// other. A raised lower edge creates the sea passage through the rock.
function arch(out,x,z,angle,profiles,d,warm) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const sections=[];
  for(let k=0;k<profiles.length;k++){
    const a=profiles[k],b=profiles[k+1];
    const n=b?[1,2,4,7][d]:1;
    for(let r=0;r<n;r++){
      const [u,low,high,w]=a.map((v,j)=>v+((b?.[j]??v)-v)*r/n);
      const undulation=cover(u,z,9),roof=high+1.23*undulation;
      const side=w*(1+.092*cover(-u,77,11));
      sections.push([[-side,low],[side,low],[side*1.04,low+(roof-low)*.29],[side*.86,roof-1],[side*.6,roof],[-side*.72,roof],[-side*.94,roof-1.7]].map(([v,y])=>[x+u*c-v*s,y,z+u*s+v*c]));
    }
  }
  solid(out,'rock',sections,(k,j)=>mix(warm?'74462f':'423c36',warm?'cf986f':'a59477',.52+.32*grain(j,k)+.12*grain(j,1)));
}

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*8.021,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*1.58;
  y=z>-52||h<1?0:Math.max(.2,h+furrows*.9);
  return y;
}

export function build(out,d){
  relief(out,d,-8,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-9124))/9307-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('2b4631','717e45',band);
    const cliff=mix('453f40','90816e',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<.05)return ['sea',mix('103444','527679',.5+.18*broad+.13*fine)];
    return ['rock',col];
  });
  arch(out,127,3,0,[[-39,-2,11,9],[-27,-2,34,18],[-17,-2,40,22],[-11,-2,42,21],[-10,13,41,21],[-7,17,43,21],[0,20,42,21],[7,18,42,21],[10,14,43,21],[11,-2,41,21],[24,-2,33,18],[38,-2,12,12]],d,false);
  arch(out,-23,32,-.13,[[-31,-2,7,8],[-18,-2,34,14],[-9,-2,46,16],[-7,8,47,17],[-6,15,48,17],[0,22,50,16],[5,16,44,17],[7,8,43,17],[9,-2,40,17],[23,-2,24,14],[34,-2,8,7]],d,false);
  if(d)for(let k=-8;k<=8;k++){
    const h=19-4*Math.abs(k)/8+1.1*grain(k,6);
    pillar(out,'rock',127+k,51-26,6,[[h,.56],[h+12,.57,.57,-.1,-4]],'696153');
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

// Cape Horn. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "cape_horn",
  "title": "Cape Horn",
  "anchor": [
    -67.289166666667,
    -55.98
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -2297.88,
        -2504.1
      ],
      [
        2297.88,
        -2504.1
      ],
      [
        2297.88,
        2504.1
      ],
      [
        -2297.88,
        2504.1
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -2297.88,
          -2504.1
        ],
        [
          2297.88,
          -2504.1
        ],
        [
          2297.88,
          2504.1
        ],
        [
          -2297.88,
          2504.1
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The high southern promontory on Hornos Island seen across the Drake Passage.",
  "estimates": [
    "The southern coastline is sampled from the OSM shore. Water is set at sea level, ignoring spurious negative Terrarium soundings.",
    "Mottled grass, steep rock faces and the irregular foam strip are interpreted. The angled shore and inner ridges use measured elevations with small erosion detail."
  ],
  "terrain": "Replace the 4680 × 5100 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/cape-horn/",
      "license": "CC BY-SA 4.0",
      "facts": "The exposed tip of Hornos Island is a steep dark headland at the Drake Passage.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2563/5639.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2564/5639.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2565/5639.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2563/5640.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2564/5640.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2565/5640.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2563/5641.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2564/5641.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2565/5641.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4680 by 5100 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/10461028/history/34",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "way 10461028 v34. Isla Hornos southern coastline. Selected points sampled in map order in a local metre frame.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/3943254242/history/14",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "node 3943254242 v14. Cabo de Hornos cape just north of the Qualla pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Cape_Horn_(js)_1.jpg",
      "license": "CC BY 3.0",
      "facts": "Jerzy Strzelecki. Dark headland, high blunt shoulder and lower flanks, with whitecaps in grey-blue water.",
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
  "moor": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  },
  "sea": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.35,
    "metallic": 0
  }
};

const width = 4680, depth = 5100;
const samples = [
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 1 4 21 37 45 54 55 59 62 65 70 75 77 81 83 85 87 87 86 86 82 73 66 63 57 60 54 53 47 47 45 45 46 52 63 66 69 73 76 72 75 76',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 0 1 3 4 18 23 44 59 59 61 63 67 74 75 80 81 86 88 88 88 88 86 85 72 65 63 57 54 52 48 44 43 41 39 41 49 55 61 62 65 67 67 67 68',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 3 3 3 3 4 7 2 0 16 48 59 62 64 70 73 77 79 83 83 87 88 91 90 89 86 84 76 74 68 59 53 51 49 45 43 39 37 37 42 46 51 57 60 60 59 58 62',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 3 5 6 6 0 0 4 4 9 37 52 57 61 66 74 75 81 87 89 87 90 93 95 96 88 87 85 81 78 73 68 57 52 50 46 45 42 37 34 35 39 44 50 53 53 51 52 58',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 9 2 8 10 15 24 35 37 48 56 61 66 75 81 86 93 101 104 108 100 94 98 104 95 92 89 87 82 78 71 68 58 56 46 46 43 38 32 31 33 35 35 40 45 40 41 48',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -2 -1 8 22 20 25 35 42 40 43 48 55 58 66 74 77 86 95 105 114 121 127 123 135 131 119 116 101 95 92 86 74 75 69 67 61 51 45 43 39 34 28 28 25 26 31 32 28 32 41',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -2 -1 7 16 19 33 41 44 46 49 51 57 58 65 76 82 89 95 114 122 132 144 147 149 149 145 131 125 98 92 84 76 76 74 74 64 56 51 41 35 30 25 26 21 19 20 19 20 26 31',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 1 9 34 45 49 50 50 55 63 64 69 74 88 100 105 112 125 137 153 172 178 168 161 151 134 99 88 75 74 71 71 70 67 62 57 45 29 28 25 24 19 15 15 15 15 13 21',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 1 2 3 4 5 6 9 2 24 44 49 52 56 52 56 61 71 74 89 91 104 115 133 154 162 186 206 204 200 188 176 147 104 90 82 70 56 56 55 60 59 53 47 39 28 22 20 17 15 11 10 12 8 8',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -2 -1 2 4 5 7 10 11 1 9 24 42 48 48 52 53 60 65 73 75 85 96 100 111 123 144 164 185 204 221 225 234 216 189 159 121 105 89 65 55 49 49 49 50 50 45 37 30 22 19 16 15 13 9 8 6 6',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 1 4 6 7 3 13 25 20 37 45 46 48 54 58 63 66 71 77 81 91 103 114 123 133 157 178 207 225 231 239 249 224 193 162 138 119 100 65 55 40 43 42 43 44 40 36 32 29 28 18 15 11 8 7 4 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 8 26 31 29 34 43 42 46 49 52 51 56 60 65 72 74 86 94 102 115 122 133 143 163 182 202 225 237 249 255 231 189 170 150 126 99 73 61 47 44 40 37 39 36 34 32 31 28 22 19 12 9 10 2 3',
  '0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 4 2 16 28 35 38 43 46 55 56 54 54 61 63 68 74 79 85 98 105 115 128 140 150 169 173 188 208 226 239 253 260 250 216 199 167 148 118 89 72 53 43 42 40 34 33 31 31 30 25 23 20 16 15 22 14 3',
  '0 0 0 0 0 0 0 0 0 0 0 1 2 2 2 2 2 11 27 32 37 43 49 55 59 58 61 59 68 71 73 78 84 97 104 112 119 133 152 162 174 186 194 210 224 239 254 264 265 254 215 190 161 135 114 101 72 54 49 40 34 32 27 30 27 24 23 21 20 17 16 9 1',
  '0 0 0 0 0 0 0 0 0 0 0 2 3 3 2 3 16 24 36 46 46 50 54 59 60 64 67 73 78 76 79 91 96 105 113 120 129 140 155 169 178 184 196 212 224 237 254 266 275 268 234 212 178 146 121 108 81 64 51 38 33 28 27 25 21 21 22 18 17 14 11 12 1',
  '0 0 0 -1 -1 -1 0 1 0 0 1 8 17 9 5 9 19 15 12 50 55 60 59 65 70 75 74 78 83 88 94 96 112 119 126 137 139 143 169 170 177 187 202 208 220 234 247 270 274 260 239 230 207 178 141 118 93 70 56 40 30 26 23 22 18 19 16 13 8 8 4 6 2',
  '0 0 0 -1 -2 0 1 2 1 1 2 9 14 7 3 6 13 8 0 -6 60 67 71 72 73 74 73 88 89 97 106 112 127 130 134 142 154 162 176 174 185 187 198 210 224 235 246 258 255 232 222 223 227 181 160 128 101 78 64 47 35 28 22 8 11 8 6 3 1 0 1 1 4',
  '0 0 0 1 1 2 3 3 1 1 2 5 11 6 3 1 2 0 0 0 41 56 77 70 71 87 87 94 103 118 115 126 138 147 157 152 162 175 177 180 189 196 202 213 223 235 249 249 243 220 206 200 184 175 152 121 104 82 69 51 36 23 15 4 8 5 4 0 2 1 1 1 0',
  '0 0 0 3 6 5 7 10 4 1 2 4 5 4 3 0 0 1 0 0 14 63 49 39 38 85 110 114 132 134 125 129 140 158 166 168 170 182 192 192 200 207 210 217 228 240 245 244 209 184 178 166 154 133 118 98 89 78 67 52 29 13 7 5 3 2 1 0 0 -1 -1 0 1',
  '0 0 1 5 8 10 10 7 1 1 1 0 1 3 2 0 0 0 2 0 5 28 -3 -1 -1 0 106 120 149 127 142 152 169 169 184 181 187 199 203 203 217 214 223 225 232 239 234 221 204 176 174 149 141 135 102 87 75 60 53 34 16 9 5 2 1 1 0 0 -1 -1 -1 0 0',
  '0 0 1 8 28 22 8 6 0 1 0 0 0 0 0 0 0 0 1 3 0 -1 0 2 5 0 7 70 118 67 -8 69 84 187 180 199 197 211 218 222 227 233 228 233 238 236 225 197 193 168 149 135 129 111 85 77 60 48 35 19 11 3 1 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 11 25 17 1 2 1 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0 4 3 0 0 1 85 -1 0 1 -2 -11 43 177 207 218 226 234 240 247 250 248 244 232 208 194 175 157 135 115 102 88 72 57 49 38 27 14 6 1 0 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 8 15 9 5 1 0 0 0 -1 -1 -1 -1 0 0 0 0 -1 0 0 0 0 0 0 0 0 -3 0 0 0 0 0 2 155 193 219 237 250 256 257 263 262 243 226 204 188 170 151 126 110 92 81 70 56 40 33 22 14 8 3 0 -1 -1 0 0 0 0 0 0 0 0',
  '0 0 0 1 2 1 3 1 0 0 0 0 0 0 0 0 0 0 0 0 1 2 0 0 0 0 0 0 0 0 0 0 0 8 78 158 190 226 244 261 275 286 301 280 236 218 199 185 168 150 128 110 99 90 88 68 48 35 25 15 15 7 2 0 -1 0 0 0 0 0 0 0 0',
  '0 0 0 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2 3 5 6 0 0 0 0 0 0 2 98 165 194 232 256 279 285 308 315 280 252 214 204 191 181 158 139 125 111 104 95 82 61 49 38 25 20 11 2 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0 1 0 0 0 0 0 0 0 0 125 187 218 256 272 300 320 327 322 304 253 228 214 199 185 169 154 134 117 114 102 91 72 58 39 31 24 18 4 2 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 1 0 0 0 0 1 187 251 290 292 321 341 341 324 318 307 281 260 240 213 201 183 156 139 125 110 100 86 75 70 50 39 29 22 6 3 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 1 7 0 0 -2 144 259 309 355 361 367 348 326 295 276 255 257 246 236 224 198 173 156 140 111 95 80 72 61 51 41 36 27 13 1 1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 -2 0 13 48 0 15 182 349 361 364 374 372 356 292 240 232 232 230 240 229 216 192 161 138 112 98 85 72 65 57 44 39 36 18 1 2 -1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 -2 -2 6 0 -1 33 171 337 362 336 335 358 346 319 227 229 238 241 234 242 218 196 175 135 116 98 98 80 76 62 54 49 41 29 3 4 -1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 -1 3 0 27 111 191 302 308 306 327 355 346 251 139 172 117 231 232 241 249 214 186 149 124 107 108 94 84 79 78 54 42 32 9 4 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 32 157 201 258 255 278 252 270 128 69 -10 52 6 -17 163 122 -24 151 205 183 138 127 109 86 66 62 21 -1 -4 5 11 1 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 2 9 102 139 191 220 -9 2 1 0 0 0 0 0 0 0 0 0 22 150 194 159 108 93 54 0 0 0 0 0 0 4 2 1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 -1 122 116 1 0 0 0 0 0 0 0 0 0 0 0 0 -8 140 132 24 1 1 0 0 0 0 0 10 2 1 1 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0 -5 -4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 20 44 0 0 0 0 0 0 0 0 3 1 1 2 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 -2 0 0 0 0 0 0 0 4 1 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 -6 -7 0 0 0 0 0 0 0 0 8 4 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 2 0 0 0 0 0 0 0 0 0 0 0 -2 1 0 3 0 0 0 0 0 9 6 3 2 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 3 3 0 0 0 0 9 8 6 5 3 0 0 0 2 0 0 1 1 1 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 2 2 3 4 4 5 5 6 6 7 7 7 7 6 6 5 5 4 4 3 3 2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 2 2 3 3 3 3 4 3 3 3 3 3 3 3 3 3 2 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570 -7570',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
    const tone=mix('5d604d','53545a',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0*clamp((.84-Math.max(...baseColor))/.36);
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
function inside(x,z,ring){
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes;
  }
  return yes;
}

const coast=[[-224,-2517],[-163,-2473],[-171,-2397],[-259,-2339],[-394,-2313],[-464,-2301],[-505,-2337],[-543,-2325],[-558,-2273],[-570,-2263],[-595,-2288],[-639,-2303],[-681,-2280],[-703,-2222],[-619,-2128],[-606,-2065],[-724,-1918],[-825,-1894],[-928,-1883],[-1026,-1850],[-1082,-1849],[-1124,-1896],[-1172,-1902],[-1200,-1842],[-1191,-1755],[-1241,-1653],[-1374,-1580],[-1489,-1537],[-1664,-1460],[-1701,-1381],[-1694,-1331],[-1639,-1314],[-1594,-1301],[-1520,-1348],[-1430,-1449],[-1369,-1497],[-1289,-1477],[-1248,-1468],[-1182,-1448],[-1145,-1398],[-1118,-1351],[-1092,-1279],[-1037,-1227],[-1030,-1147],[-984,-1088],[-879,-1067],[-699,-1037],[-394,-899],[-266,-816],[-258,-718],[-299,-591],[-210,-318],[-168,-76],[-212,98],[-5,61],[201,-102],[471,-188],[624,-173],[668,-112],[711,-66],[785,-88],[893,-62],[1073,-35],[1213,-79],[1318,-148],[1385,-166],[1417,-170],[1449,-217],[1537,-256],[1627,-267],[1703,-228],[1726,-240],[1711,-267],[1707,-294],[1740,-333],[1781,-338],[1786,-363],[1774,-430],[1748,-532],[1723,-653],[1684,-815],[1650,-917],[1595,-1081],[1607,-1188],[1671,-1269],[1761,-1339],[1889,-1386],[1985,-1394],[2084,-1467],[2194,-1490],[2294,-1452],[2349,-1444],[2339,-1526],[2286,-1731],[2317,-1824],[2379,-1892],[2476,-1903],[2630,-1853],[2762,-1767],[2862,-1806],[2956,-1858],[3102,-1858],[3190,-1809],[3000,-2800],[-198,-2800]];
const bedColor='43453d';
export function build(out,d){
  relief(out,d,-17,(x,z,h)=>{
    if(!inside(x,z,coast))return 0;
    return Math.max(2.6,h+fade(x,z)*(6*cover(x,z,98)+3.7*cover(x,z,37)));
  },(x,y,z,slope)=>{
    const p=cover(x,z,355),q=cover(x,z,75);
    if(y<1.5||(!inside(x,z,coast)&&y<14)){
      const deep=mix('163745','43636a',.48+.38*p+.24*cover(x,z*2,148));
      const foam=y>0?.44+.44*q:0;
      return ['sea',mix(deep,'cbdfdc',foam)];
    }
    const cliff=clamp(.17+1.6*(slope-.32)+clamp((51-y)/38)+.24*q);
    return [cliff>.5?'rock':'moor',mix(mix('33482e','84824b',.47+.48*p+.29*q),mix('2a2b2b','716867',.48+.33*q+.38*p),cliff)];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

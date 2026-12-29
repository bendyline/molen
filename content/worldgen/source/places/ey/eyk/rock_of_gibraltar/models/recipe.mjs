// Rock of Gibraltar. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [1.32,0.45],
  "id": "rock_of_gibraltar",
  "title": "Rock of Gibraltar",
  "anchor": [
    -5.343056,
    36.125833
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -1600.66,
        -2661.22
      ],
      [
        1600.66,
        -2661.22
      ],
      [
        1600.66,
        2661.22
      ],
      [
        -1600.66,
        2661.22
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -1600.66,
          -2661.22
        ],
        [
          1600.66,
          -2661.22
        ],
        [
          1600.66,
          2661.22
        ],
        [
          -1600.66,
          2661.22
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "The Rock’s abrupt eastern face above the Strait of Gibraltar.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls."
  ],
  "terrain": "Replace the 3260 × 5420 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/rock-of-gibraltar/",
      "license": "CC BY-SA 4.0",
      "facts": "Rock of Gibraltar location and landscape context. The Rock’s abrupt eastern face above the Strait of Gibraltar.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1987/1606.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3260 by 5420 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/1987/1607.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 3260 by 5420 m centred at the model anchor, north up.",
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
  "water": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.32,
    "metallic": 0
  }
};

const width = 3260, depth = 5420;
const samples = [
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 3 3 3 3 2 2 2 3 3 3 1 1 2 2 1 1 0 1 1 2 1 1 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 4 4 4 4 4 4 3 3 2 1 2 2 1 2 2 2 1 0 1 3 4 4 3 2 3 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 5 5 4 3 3 3 3 3 3 2 3 2 2 2 3 2 2 1 2 3 4 4 4 3 3 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 2 2 2 2 2 2 2 1 0 0 0 0 0 0 0 1 4 4 4 5 6 5 3 3 3 4 4 3 3 3 2 2 2 2 2 2 3 3 2 3 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 2 3 3 3 3 3 3 2 1 2 2 1 0 0 0 1 4 6 8 9 10 9 5 4 4 4 8 11 14 15 14 9 6 3 3 3 3 3 3 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 -1 3 4 5 5 5 4 3 3 3 4 4 2 0 4 5 6 8 9 8 7 6 5 5 7 12 24 31 37 38 33 25 24 19 13 4 3 2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '1 3 6 7 6 6 6 5 5 5 6 7 8 7 6 5 6 7 8 8 8 8 8 11 14 34 48 76 88 96 103 99 91 86 41 18 8 8 11 6 4 6 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 6 9 9 6 6 6 6 7 7 8 9 8 7 6 5 6 6 6 8 9 12 14 21 30 66 86 114 125 133 147 149 148 142 101 87 69 50 24 15 5 5 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '4 6 8 7 5 5 6 6 8 9 9 9 6 5 6 8 8 10 13 23 30 44 50 68 82 118 135 157 166 174 200 213 234 246 274 285 263 213 95 45 23 17 2 1 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '5 6 7 7 5 5 7 7 8 7 8 7 5 6 8 10 11 19 26 43 50 65 73 95 108 137 153 176 186 196 228 247 278 290 319 336 356 348 205 109 35 29 13 6 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '3 5 8 8 10 11 11 12 9 7 6 6 7 8 10 13 15 28 38 58 64 73 79 101 115 146 162 187 199 209 239 258 295 312 345 363 399 402 256 151 57 45 26 17 6 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 1 4 6 10 12 13 13 9 7 7 7 8 9 10 14 17 26 35 53 60 74 80 98 112 142 158 185 197 206 232 249 290 310 343 361 372 350 214 132 66 54 28 17 7 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 1 7 9 9 9 8 7 7 7 8 9 11 16 18 24 29 44 53 74 81 97 108 136 153 182 195 205 230 245 285 305 340 360 340 277 159 113 70 57 27 15 6 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 1 2 4 4 6 7 6 6 8 10 12 17 20 25 28 37 43 65 76 100 114 143 159 185 197 208 235 251 289 307 332 333 281 207 113 93 57 41 17 9 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 1 5 6 5 5 9 11 13 18 21 27 31 41 47 64 74 102 119 149 163 187 200 213 242 258 293 310 317 289 207 157 77 55 31 24 9 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 1 2 4 5 8 10 12 17 20 28 32 44 50 64 72 95 111 145 161 189 205 220 255 272 301 302 255 208 117 77 34 24 16 11 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 3 5 8 10 12 16 20 27 31 42 48 63 71 92 107 144 163 195 211 226 264 282 301 287 207 163 85 56 31 24 9 3 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 3 4 7 9 11 16 20 27 29 39 47 67 77 105 122 160 179 213 227 241 269 280 275 255 182 146 91 64 36 27 2 -2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 2 4 7 9 11 15 18 24 28 43 55 82 94 123 140 176 194 227 242 254 273 278 266 245 181 152 110 82 45 32 2 -2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 2 3 7 9 11 14 16 22 27 51 67 101 113 138 153 188 207 243 259 271 288 289 269 246 188 164 128 105 61 44 10 1 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 1 0 0 0 1 5 7 9 13 14 17 22 46 63 106 124 152 166 203 225 261 278 292 311 312 284 261 214 193 153 130 83 59 19 5 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 5 6 8 11 12 15 20 40 57 101 121 155 171 207 229 265 283 299 319 317 288 267 224 200 156 133 87 62 16 2 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 4 7 8 11 12 17 22 39 51 89 110 154 172 209 231 272 293 312 330 325 289 263 215 195 149 122 76 55 10 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 2 5 8 11 12 19 24 40 50 83 102 145 166 210 234 279 300 318 336 328 284 258 208 184 140 115 69 51 13 1 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 2 5 7 9 11 16 20 34 44 70 85 126 150 201 229 277 299 317 331 320 268 237 188 169 135 112 69 50 13 2 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 2 4 6 8 9 13 17 28 35 61 77 119 145 198 225 269 289 306 321 308 253 227 187 166 129 108 66 46 10 1 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 0 8 8 13 17 23 28 52 69 113 138 188 214 255 274 288 303 296 247 217 160 147 124 100 56 36 1 -2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 1 3 4 9 9 12 15 24 30 49 60 98 122 175 200 244 265 281 302 300 252 213 145 134 114 91 51 26 -2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 1 8 9 10 10 10 13 17 27 32 46 53 82 105 159 187 233 256 274 308 310 262 224 154 134 100 80 46 23 -2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 6 8 9 9 9 12 17 28 32 44 50 70 88 138 169 221 246 268 310 319 300 276 203 160 90 72 44 13 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 -1 3 7 10 10 9 11 16 27 31 44 51 69 82 127 158 216 243 269 313 324 336 326 252 208 123 84 40 13 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 3 9 10 9 10 16 28 31 43 52 72 84 124 154 213 242 265 311 331 366 380 355 295 158 105 36 9 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 -1 0 4 9 8 9 13 24 27 39 48 71 85 125 153 210 240 264 309 329 370 389 383 328 192 133 47 12 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 7 10 12 21 26 40 50 73 85 116 139 194 229 260 308 325 364 381 382 345 241 184 74 23 -3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 7 12 15 25 32 49 59 82 92 115 132 186 223 254 301 319 357 375 383 354 271 226 103 40 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 7 15 18 30 39 59 68 90 100 120 134 185 218 243 286 307 349 370 390 368 307 275 143 68 11 4 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 12 22 27 37 44 63 73 93 102 121 136 181 207 226 264 289 345 368 389 382 357 342 218 133 30 7 -1 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 10 16 29 33 41 45 59 69 90 98 117 130 170 197 218 258 282 338 361 389 392 368 334 226 163 39 5 -1 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 12 18 30 36 45 49 60 68 84 92 108 119 152 179 204 247 269 322 345 379 393 374 326 235 187 47 4 -2 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 13 17 26 32 43 48 60 66 82 90 107 117 145 168 191 237 259 313 336 368 384 382 352 252 189 47 6 -2 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 -1 1 6 10 11 15 18 29 34 48 56 75 85 105 116 141 158 176 221 244 295 320 351 363 371 355 245 164 20 -3 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 3 6 11 21 27 40 48 70 81 103 115 138 153 167 210 232 276 299 331 338 335 315 225 120 -11 -8 2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 4 15 19 33 41 61 71 88 98 123 139 153 192 212 250 265 285 288 281 270 115 18 -1 7 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 5 13 18 31 39 56 64 79 89 110 124 138 173 193 233 246 253 249 249 239 33 -10 0 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 6 13 18 32 39 53 61 77 86 104 116 127 156 171 204 217 221 214 207 191 1 -13 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 8 13 26 36 57 67 85 92 104 112 121 143 152 166 171 169 158 124 68 -8 -5 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 5 21 33 63 75 89 94 104 111 118 135 142 153 155 148 134 97 51 -6 -3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 15 28 61 74 85 89 104 113 120 130 133 139 140 131 120 90 51 -6 -4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 22 54 69 83 89 104 113 118 124 126 131 132 125 115 82 59 3 -3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 2 9 33 46 71 82 100 108 114 119 119 122 121 104 88 57 39 2 -2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 6 19 28 54 69 95 105 112 116 117 118 114 89 71 25 3 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 9 15 35 53 90 105 113 113 111 111 106 78 48 -7 -2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 7 15 38 56 92 106 113 114 113 108 101 71 33 -5 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 14 49 62 91 101 106 112 114 107 98 60 21 -3 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 16 38 52 60 75 82 88 99 101 93 84 54 25 -4 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 -3 -1 32 45 48 54 63 68 74 83 84 71 62 34 9 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 8 39 39 43 45 48 51 54 56 53 42 30 -4 -2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 -1 1 10 29 32 36 37 40 41 43 42 41 25 11 -2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 12 17 23 27 31 32 33 34 32 10 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 8 16 19 25 27 29 29 26 7 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 8 11 16 19 20 19 17 7 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 0 1 1 2 4 2 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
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
    const tone=mix('566044','888276',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[64,480,2377,10394][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  
  // Foundation breaks for gibraltar-national-museum.
  // Estimated benches from placed footprints and Qualla terrain. Each level shares
  // perimeter samples with the parent grid. Pairs index that grid, triples are local
  // metre controls. Only the enclosed cells are retriangulated around these controls.
  const [border, benches] = [[[],[[[3,3,4,5],[[3,3],[4,3],[3,4],[4,4],[3,5],[4,5],[-1050.7508,9.827,-1470.21],[-1013.6268,9.827,-1481.4594],[-1040.5526,9.827,-1436.5552],[-1003.4286,9.827,-1447.8046]],[7,8,9,7,6,8,7,2,6,6,2,8,9,3,7,7,0,2,2,4,8,8,5,9,9,5,3,4,5,8,1,0,7,3,1,7]]]],[[],[[[6,7,8,9],[[6,7],[7,7],[8,7],[6,8],[8,8],[6,9],[7,9],[8,9],[-1050.7508,9.827,-1470.21],[-1032.1888,9.827,-1475.8347],[-1013.6268,9.827,-1481.4594],[-1045.6517,9.827,-1453.3826],[-1027.0897,9.827,-1459.0073],[-1008.5277,9.827,-1464.632],[-1040.5526,9.827,-1436.5552],[-1021.9906,9.827,-1442.1799],[-1003.4286,9.827,-1447.8046]],[10,12,13,10,9,12,12,15,13,15,16,13,9,11,12,12,14,15,9,8,11,5,14,11,11,14,12,15,6,16,10,3,9,9,3,8,8,3,11,5,6,14,14,6,15,16,4,13,13,4,10,10,1,3,7,4,16,3,5,11,6,7,16,4,1,10,1,0,3,4,2,1]]]],[[],[[[12,16,15,18],[[12,16],[13,16],[14,16],[15,16],[12,17],[15,17],[12,18],[13,18],[14,18],[15,18],[-1050.7508,9.827,-1470.21],[-1032.1888,9.827,-1475.8347],[-1013.6268,9.827,-1481.4594],[-1045.6517,9.827,-1453.3826],[-1027.0897,9.827,-1459.0073],[-1008.5277,9.827,-1464.632],[-1040.5526,9.827,-1436.5552],[-1021.9906,9.827,-1442.1799],[-1003.4286,9.827,-1447.8046]],[17,15,14,17,18,15,15,12,14,12,11,14,14,16,17,8,5,18,13,16,14,11,13,14,11,10,13,13,4,16,15,2,12,12,1,11,11,1,10,3,2,15,2,1,12,8,18,17,18,5,15,10,4,13,16,8,17,0,4,10,5,3,15,1,0,10,7,8,16,4,7,16,8,9,5,4,6,7]]]],[[],[[[25,32,29,35],[[25,32],[26,32],[27,32],[28,32],[29,32],[25,33],[28,33],[29,33],[25,34],[27,34],[28,34],[29,34],[25,35],[26,35],[27,35],[28,35],[29,35],[-1050.7508,9.827,-1470.21],[-1032.1888,9.827,-1475.8347],[-1013.6268,9.827,-1481.4594],[-1045.6517,9.827,-1453.3826],[-1027.0897,9.827,-1459.0073],[-1008.5277,9.827,-1464.632],[-1040.5526,9.827,-1436.5552],[-1021.9906,9.827,-1442.1799],[-1003.4286,9.827,-1447.8046]],[24,23,9,24,21,23,21,20,23,9,25,24,24,22,21,9,10,25,20,8,23,13,14,9,6,22,25,25,22,24,19,18,21,21,18,20,20,5,8,18,17,20,13,9,23,9,14,10,8,13,23,7,6,25,22,19,21,0,5,17,17,5,20,6,19,22,18,1,17,14,15,10,8,12,13,15,11,10,10,11,25,11,7,25,3,2,19,15,16,11,3,19,6,19,2,18,2,1,18,7,3,6,1,0,17,7,4,3]]]]][d];
  for (const [i,j,y] of border) rows[j][i][1]=y;
  const covered=(i,j)=>benches.some(([[l,t,u,v]])=>i>=l&&i<u&&j>=t&&j<v);
  for(const [,points,indices] of benches){
    const vertices=points.map(p=>p.length===2?rows[p[1]][p[0]]:p);
    for(let k=0;k<indices.length;k+=3)face(vertices[indices[k]],vertices[indices[k+1]],vertices[indices[k+2]]);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    if(covered(i,j))continue;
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

const bedColor='64534a';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*2.717,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*11.41;
  y=h<=1?0:Math.max(.36,h+furrows*Math.min(h*.078,7));
  y+=24*bell(x-45,z+1957,154,300)*clamp(y/350);
  return y;
}

export function build(out,d){
  relief(out,d,-7,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-13))/415-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('2b5437','a79e5d',band);
    const cliff=mix('64534a','b1ad96',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('17516b','428f94',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    col=mix(col,'c3bda4',clamp((slope-.44)*2));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

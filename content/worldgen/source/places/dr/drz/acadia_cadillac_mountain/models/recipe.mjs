// Cadillac Mountain. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "acadia_cadillac_mountain",
  "title": "Cadillac Mountain",
  "anchor": [
    -68.227,
    44.352
  ],
  "heading": 0,
  "elevation": 460,
  "groundCutout": {
    "outline": [
      [
        -2194.77,
        -2096.57
      ],
      [
        2194.77,
        -2096.57
      ],
      [
        2194.77,
        2096.57
      ],
      [
        -2194.77,
        2096.57
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "description": "Bare pink granite crest above the wooded flanks of Cadillac Mountain.",
  "estimates": [
    "Fine drainage, bare rock and vegetation boundaries are estimated between measured terrain controls.",
    "Crest height adjusted locally to the story summit at 466 m. The outline and sub-grid crags are approximate."
  ],
  "terrain": "Replace the 4470 × 4270 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {
      "url": "https://qualla.com/acadia-cadillac-mountain/",
      "license": "CC BY-SA 4.0",
      "facts": "Cadillac Mountain location and landscape context. Bare pink granite crest above the wooded flanks of Cadillac Mountain.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2542/2966.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2543/2966.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2544/2966.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2542/2967.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2543/2967.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2544/2967.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2542/2968.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2543/2968.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/2544/2968.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 4470 by 4270 m centred at the model anchor, north up.",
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

const width = 4470, depth = 4270;
const samples = [
  '114 104 93 83 84 84 84 84 84 84 84 84 84 87 89 92 93 97 105 115 124 129 133 135 134 144 148 152 160 173 185 198 203 204 194 175 160 137 117 101 90 83 72 71 77 91 103 106 91 63 39 31 28 24 25 26 27 25 23 22 21 21 19 23 38 55 67 68 67 65 60 54 49',
  '117 105 90 83 84 84 84 84 84 84 84 84 85 91 93 96 95 99 108 119 126 133 137 141 144 146 153 160 165 177 192 206 209 207 197 176 159 135 119 105 91 86 75 72 74 91 108 118 98 64 41 32 27 22 24 23 23 24 23 24 23 23 18 23 31 41 55 58 60 64 60 52 48',
  '114 103 87 84 84 84 84 84 84 84 84 85 90 96 99 101 99 104 114 123 131 139 145 148 151 151 158 168 174 184 198 213 214 208 197 177 161 141 125 106 94 90 78 75 76 92 111 122 107 75 48 35 29 24 21 20 20 19 19 22 25 24 19 21 27 32 41 49 58 64 61 51 45',
  '111 100 84 84 84 84 84 84 84 84 84 86 92 96 100 105 102 105 119 128 138 145 151 155 157 158 163 173 182 191 202 216 217 213 197 177 160 140 125 107 96 91 82 77 76 92 108 124 124 94 53 40 32 24 21 20 20 19 19 19 20 19 18 21 25 28 39 50 60 66 64 51 42',
  '108 92 84 84 84 84 84 84 84 84 84 87 91 98 102 107 104 108 124 132 144 153 159 161 165 165 169 177 186 197 210 222 225 221 201 178 162 141 123 108 97 92 88 85 78 91 104 116 118 107 61 44 35 26 20 20 19 19 19 19 19 19 18 19 23 26 33 49 65 76 79 62 44',
  '94 84 84 84 84 84 84 84 84 84 84 88 95 101 105 108 107 113 129 139 151 160 167 172 174 175 178 186 195 210 219 226 226 213 199 179 164 141 121 109 103 97 93 86 82 87 98 102 108 106 69 51 35 23 21 19 19 19 19 19 19 18 18 19 19 22 30 46 66 73 81 73 52',
  '88 84 84 84 84 84 84 84 84 84 84 90 96 102 105 112 111 119 134 145 161 173 181 185 186 186 188 194 203 218 223 230 221 210 196 176 164 142 122 114 108 101 94 90 84 90 97 99 100 101 84 57 36 24 20 19 19 19 19 19 19 18 18 18 19 19 26 41 66 78 84 72 55',
  '86 84 84 84 84 84 84 84 84 84 84 91 96 103 107 114 117 125 137 151 170 184 195 200 200 199 199 202 211 224 233 234 224 204 192 170 161 141 128 122 111 102 93 98 88 88 95 94 91 90 94 67 43 25 21 19 19 19 19 19 19 19 18 18 19 19 27 46 69 82 83 70 59',
  '87 84 84 84 84 84 84 84 84 84 83 92 98 104 111 116 125 135 148 161 178 193 208 218 217 217 215 218 221 234 241 239 225 201 190 171 160 152 143 129 116 110 97 95 93 95 95 98 94 87 82 71 55 33 22 20 19 19 19 19 19 19 18 18 18 19 30 61 81 85 76 70 60',
  '87 84 84 84 84 84 84 84 84 84 84 93 96 102 107 118 129 140 150 167 184 202 220 231 233 230 232 233 235 244 249 242 222 201 190 174 170 167 156 138 124 115 103 108 95 102 104 103 102 92 86 74 59 41 26 20 19 19 19 19 19 19 18 18 18 19 29 50 79 86 76 68 59',
  '85 84 84 84 84 84 84 84 84 84 84 90 96 104 109 118 131 143 159 175 192 211 232 241 251 247 245 246 249 253 257 238 218 203 195 191 189 181 169 150 131 121 113 114 99 114 118 117 108 98 87 72 63 51 39 20 19 19 19 20 19 19 19 19 19 19 27 39 67 77 74 66 58',
  '85 84 84 84 84 84 84 84 84 84 84 85 96 104 111 118 137 149 169 185 204 227 246 254 265 265 262 260 262 263 259 239 230 221 219 217 208 196 180 165 146 137 129 119 113 131 135 133 126 113 98 83 74 60 51 30 20 19 19 19 19 19 19 19 19 19 25 31 43 60 67 62 57',
  '85 83 84 84 84 84 84 84 84 84 84 84 92 103 112 121 138 152 174 192 211 233 253 261 268 275 270 268 269 264 259 251 247 240 237 230 221 203 186 177 162 147 137 125 128 142 149 148 145 132 117 100 89 71 60 43 23 19 19 19 19 19 19 19 20 21 25 29 33 42 60 58 54',
  '84 84 84 84 84 84 84 84 84 84 84 83 90 100 107 123 138 156 179 198 220 235 259 267 275 277 278 270 267 267 273 269 265 258 252 240 226 209 195 185 171 156 148 135 135 152 160 164 162 153 142 122 106 90 73 54 34 20 19 19 19 19 19 19 20 23 25 28 32 36 45 51 50',
  '86 84 84 84 84 84 84 84 84 84 84 84 84 98 105 121 139 156 180 205 229 243 259 271 278 276 269 262 269 278 289 289 287 277 268 251 235 217 202 194 180 168 153 136 146 162 174 182 180 177 167 150 130 111 94 77 53 28 19 19 19 19 19 20 21 23 26 28 32 35 41 46 47',
  '83 84 84 84 84 84 84 84 84 84 84 84 86 97 99 121 138 154 176 205 228 245 257 267 271 271 262 263 276 290 298 303 300 288 275 258 243 224 216 207 189 178 156 143 153 171 185 194 197 190 184 170 152 129 113 100 72 40 24 19 19 19 20 20 20 23 26 29 34 38 42 45 46',
  '84 84 84 84 84 84 84 84 84 84 84 83 88 92 100 117 139 155 173 199 224 238 248 257 261 257 258 270 281 300 309 324 313 296 284 267 253 236 233 220 198 188 163 152 163 178 196 209 212 207 201 190 171 151 135 114 97 59 34 20 19 20 20 20 21 23 26 30 37 42 45 47 45',
  '84 84 84 84 84 84 84 84 84 84 84 84 86 90 98 114 138 154 172 187 213 223 233 242 245 248 260 277 287 308 317 330 326 307 290 279 270 259 251 236 217 202 180 163 169 190 210 225 235 230 221 210 193 172 159 130 120 82 56 24 19 20 21 21 23 24 27 34 43 49 49 47 46',
  '84 84 84 84 84 84 84 84 84 84 84 84 83 88 96 112 136 151 169 180 199 213 223 231 239 249 263 281 292 312 323 335 335 318 304 293 285 279 271 256 237 219 191 174 171 198 221 236 247 246 239 221 207 187 170 151 139 101 67 35 22 22 23 22 25 24 29 36 48 57 56 50 48',
  '84 84 84 84 84 84 84 84 84 84 84 84 83 86 93 110 129 144 162 172 188 201 210 219 238 249 263 282 295 313 327 339 340 333 321 310 298 297 288 275 254 236 205 188 176 206 230 248 262 262 254 237 221 202 185 163 154 124 80 48 29 25 25 22 29 28 37 36 47 61 62 54 50',
  '84 84 84 84 84 84 84 84 84 84 84 84 84 87 95 108 123 139 152 160 178 193 209 219 233 247 263 279 286 308 325 334 347 347 340 324 321 319 308 298 278 257 231 206 189 212 240 262 280 284 274 258 243 219 202 180 169 152 96 66 34 27 25 26 30 34 37 40 50 63 65 57 51',
  '84 84 84 84 84 84 84 84 84 84 84 84 84 86 98 108 120 134 148 161 179 191 209 216 227 243 259 270 277 304 321 334 345 352 351 338 338 338 324 312 295 276 248 226 209 213 252 278 299 297 293 269 258 236 216 196 183 169 116 77 41 29 24 31 35 36 38 42 52 66 63 54 49',
  '84 84 84 84 84 84 84 84 84 84 84 84 84 88 94 104 120 132 149 161 177 192 208 214 222 237 248 267 276 301 317 332 343 356 359 353 354 351 341 326 305 289 263 245 226 216 262 290 312 310 303 280 266 251 231 210 196 179 140 86 51 30 33 38 45 40 41 43 49 64 58 54 49',
  '83 84 84 84 84 84 84 84 84 84 84 84 84 86 92 104 117 135 153 169 186 194 203 211 217 231 249 264 276 298 312 330 339 358 365 366 370 370 357 342 318 302 284 265 248 231 274 303 327 327 312 298 280 263 246 225 212 180 151 93 57 33 33 38 54 49 47 50 54 57 59 56 53',
  '84 84 84 84 84 84 84 84 84 84 84 84 83 85 89 104 114 132 152 175 191 200 210 212 221 224 243 263 282 304 314 329 336 361 366 373 383 386 372 353 325 312 295 283 262 257 281 314 330 336 327 311 293 273 255 237 220 183 143 99 62 35 30 32 42 57 64 62 60 62 63 63 60',
  '89 84 84 84 84 84 84 84 84 84 84 84 84 85 89 98 111 128 150 172 193 202 218 229 236 242 255 273 289 307 315 330 337 358 367 381 394 398 384 357 331 313 307 295 273 275 289 320 338 346 335 321 308 286 265 245 226 202 171 120 74 32 29 29 34 56 73 71 67 70 74 75 78',
  '96 83 84 84 84 84 84 84 84 84 84 84 84 84 87 95 108 118 144 163 197 213 232 243 254 261 276 292 304 314 322 337 344 361 370 390 404 410 396 364 337 329 324 313 294 291 294 327 349 355 348 331 313 298 276 257 238 217 185 133 82 30 29 29 29 39 58 67 79 91 96 98 100',
  '109 84 84 84 84 84 84 84 84 84 84 84 84 85 88 95 106 115 137 159 196 219 241 254 267 276 292 306 317 326 331 343 352 358 373 395 410 419 404 378 358 346 335 329 312 307 304 333 358 363 362 340 324 308 283 268 247 230 195 143 96 34 29 29 29 39 57 79 101 112 117 122 118',
  '124 89 84 84 84 84 84 84 84 84 84 84 83 86 86 95 107 113 134 152 188 219 244 260 277 288 308 321 330 340 343 349 359 360 375 400 415 423 415 393 372 361 351 346 328 319 310 333 362 370 371 351 334 312 295 274 261 238 204 155 103 50 29 29 29 40 66 94 130 138 146 147 125',
  '149 90 84 84 84 84 84 84 84 84 84 84 84 87 86 89 106 115 131 146 172 207 242 261 281 297 319 333 346 356 359 363 367 376 381 407 421 429 424 404 387 379 369 367 353 334 316 329 365 372 376 360 342 322 307 284 278 249 221 168 118 60 29 29 29 38 76 110 154 164 173 167 144',
  '147 93 84 84 84 84 84 84 84 84 84 83 84 86 85 85 104 115 130 146 169 191 233 258 280 301 321 341 355 366 370 376 378 388 389 413 426 435 432 411 397 393 385 384 367 353 326 317 364 374 379 362 349 329 314 297 286 256 235 176 137 77 30 29 29 31 77 118 170 184 187 170 157',
  '123 89 84 84 84 84 84 84 84 84 84 84 84 85 85 85 97 111 128 145 164 184 217 246 277 297 320 342 362 376 382 389 393 403 405 420 432 441 437 417 409 410 411 403 379 368 340 304 352 374 384 370 356 333 321 305 294 264 244 201 148 93 34 29 29 33 84 124 181 196 199 186 165',
  '111 91 84 84 84 84 84 84 84 84 84 84 84 85 85 85 96 103 124 142 161 178 208 238 270 290 316 340 361 380 390 400 401 411 418 428 436 445 446 430 423 433 432 415 385 368 349 296 343 363 380 376 362 339 328 312 297 266 248 208 155 106 41 29 29 32 83 132 180 200 207 196 177',
  '108 91 84 84 84 84 84 84 84 84 84 83 85 87 85 86 92 102 120 139 160 177 202 230 263 283 311 333 360 384 395 407 411 417 425 436 441 449 452 445 441 443 436 427 382 369 339 280 325 350 367 379 368 344 329 312 301 269 247 211 164 109 56 30 29 32 80 132 177 197 214 209 191',
  '108 95 84 84 84 84 84 84 84 84 83 89 94 92 89 89 87 98 116 135 158 172 194 216 248 275 302 325 353 384 404 420 423 425 435 440 445 453 458 457 457 453 440 418 372 354 310 263 296 329 346 362 371 351 334 318 302 277 251 206 170 119 69 36 30 32 61 110 159 196 211 217 198',
  '104 99 84 84 84 84 84 84 84 84 88 94 98 98 98 94 92 92 113 131 154 169 194 218 249 276 304 333 357 386 407 427 433 436 445 448 451 456 459 458 460 453 440 401 360 326 288 248 273 299 324 346 359 350 336 321 304 280 255 219 172 122 77 44 30 34 51 88 133 169 201 206 190',
  '105 96 83 84 84 84 84 84 84 83 91 98 101 105 106 102 96 93 110 126 151 168 198 223 258 281 310 342 363 391 411 430 442 446 453 453 460 461 456 457 460 449 428 382 343 305 271 236 257 276 306 329 345 349 337 321 305 279 257 227 182 122 83 51 31 37 53 69 106 137 172 184 179',
  '114 97 85 84 84 84 84 84 84 86 91 100 105 111 112 110 100 94 107 122 149 170 201 230 263 289 321 353 374 399 417 433 448 452 458 456 461 464 454 450 449 442 400 376 334 300 255 232 246 264 291 312 332 341 335 318 303 280 258 223 179 122 78 54 37 41 49 60 86 112 141 160 166',
  '129 101 91 84 84 84 83 84 84 88 94 102 109 117 119 117 106 100 100 118 142 169 200 232 267 293 325 358 381 404 420 437 447 457 460 456 453 464 454 442 434 424 385 368 334 303 258 231 231 252 282 300 321 334 331 314 304 280 257 225 177 119 77 51 36 40 45 55 67 89 121 139 153',
  '147 109 91 83 84 83 84 89 87 88 95 107 116 120 124 127 112 103 101 109 135 162 200 231 265 292 325 355 377 405 424 439 450 457 460 456 446 456 453 434 408 408 375 359 334 310 266 228 223 237 257 286 306 323 325 311 303 278 255 223 174 116 74 52 37 39 47 54 63 72 99 117 144',
  '137 113 90 84 84 88 89 96 95 95 96 108 117 126 131 132 116 105 102 105 131 152 186 221 263 289 318 350 370 397 420 439 453 454 460 455 439 443 441 421 401 388 364 348 328 310 272 229 213 233 240 262 280 304 312 305 296 273 251 218 171 113 70 50 38 39 44 51 57 63 81 101 134',
  '121 110 90 85 86 91 96 102 104 101 100 107 119 131 135 129 117 106 101 100 124 149 173 207 257 282 315 345 367 396 419 437 454 453 454 447 431 436 431 413 394 379 357 342 325 308 268 228 208 229 242 253 265 286 301 295 289 270 250 215 167 114 62 46 40 40 43 49 57 63 75 95 120',
  '111 102 90 89 87 92 104 110 112 110 107 107 117 132 132 127 119 107 100 100 117 143 162 195 251 281 316 344 362 390 411 433 444 447 446 443 422 427 424 411 386 370 350 336 319 300 262 230 207 216 232 242 251 271 286 288 280 267 249 208 167 112 60 43 39 40 43 50 59 63 72 93 120',
  '113 100 91 89 89 93 107 117 120 120 117 116 120 128 131 128 119 109 100 100 110 136 155 183 234 268 308 328 353 382 402 421 436 434 438 434 414 415 415 399 358 351 339 328 304 281 252 230 205 187 217 237 247 258 267 280 271 262 239 197 156 107 60 39 39 40 47 54 59 66 77 86 116',
  '116 103 93 89 88 94 106 120 125 127 126 125 127 131 134 133 125 114 100 100 102 127 152 176 218 256 281 307 336 373 393 410 425 433 429 423 416 405 404 390 361 341 318 308 286 269 244 221 198 173 201 229 243 255 264 270 270 251 227 187 149 106 57 39 39 42 46 49 60 67 75 81 114',
  '124 105 98 90 91 95 105 123 130 134 135 134 135 135 140 139 130 118 100 100 100 116 148 169 207 238 264 299 327 361 383 405 416 425 423 418 412 404 394 383 350 322 304 298 279 261 224 203 185 169 187 219 235 245 255 265 264 242 217 177 143 99 55 38 39 44 53 56 62 69 79 87 113',
  '132 117 105 97 94 98 105 121 134 140 144 146 147 146 148 150 139 130 103 100 100 102 141 159 189 216 254 296 324 358 378 399 410 417 419 417 412 396 390 370 340 319 302 294 274 242 205 185 171 166 168 207 221 234 241 251 254 233 206 165 132 92 49 37 39 49 54 57 66 75 86 96 117',
  '145 129 111 104 97 100 106 122 137 146 151 155 157 158 157 161 156 145 111 100 100 100 128 150 182 205 246 298 327 357 377 396 407 413 414 411 408 394 384 363 341 319 301 292 267 231 193 175 156 158 151 196 214 222 231 241 240 219 194 158 127 87 43 37 39 48 59 63 68 77 90 99 114',
  '156 138 117 110 99 101 107 123 139 151 157 163 166 170 171 177 176 164 126 100 100 100 119 144 174 200 251 297 325 353 375 396 405 411 413 407 399 389 388 369 341 321 299 286 257 222 182 167 145 144 142 185 205 200 191 212 226 203 181 153 121 79 41 37 40 53 60 64 70 82 93 102 109',
  '184 154 125 114 104 105 110 125 139 156 166 175 178 183 197 209 203 183 134 106 100 100 114 141 172 206 257 297 326 349 371 392 403 408 406 401 394 377 377 373 347 327 300 280 252 218 176 163 140 130 131 161 190 190 183 189 195 186 169 145 113 72 41 37 40 54 65 67 74 84 96 105 113',
  '196 167 134 119 109 108 113 128 142 160 170 181 187 201 218 230 220 189 141 108 100 100 107 137 173 211 260 298 326 347 370 393 402 404 401 395 387 370 373 366 349 330 302 280 251 214 172 152 133 124 126 145 169 180 177 188 182 173 157 136 107 68 39 37 42 53 66 69 75 85 96 104 117',
  '205 179 139 125 116 112 116 132 146 164 175 188 197 219 239 241 231 191 141 109 100 100 101 125 176 211 260 297 324 348 368 392 401 400 393 387 379 358 366 359 347 331 305 285 256 222 183 158 137 120 118 134 151 159 153 160 159 156 146 129 101 61 38 37 47 51 65 70 73 85 91 103 116',
  '212 186 148 135 124 118 121 133 150 171 182 202 217 242 265 258 235 185 139 112 100 100 100 116 170 210 260 292 319 346 361 381 396 387 365 362 360 344 348 350 342 330 310 292 263 233 189 171 134 120 107 121 124 125 119 120 135 140 131 110 87 51 36 37 46 58 63 67 73 80 89 99 119',
  '215 192 158 140 131 122 125 136 150 170 189 217 234 260 280 272 224 183 138 113 100 100 100 105 160 200 252 290 318 340 357 374 383 380 364 352 345 334 334 339 338 327 310 292 265 241 204 181 141 124 98 111 115 112 105 106 116 130 121 94 78 45 35 38 51 60 67 70 76 79 86 97 120',
  '213 189 164 153 137 127 126 139 153 179 203 225 253 277 296 285 225 190 142 115 100 100 100 102 152 189 245 285 312 334 352 372 375 378 361 344 336 326 325 324 328 323 307 293 269 249 215 186 151 127 97 99 106 101 98 99 102 118 113 88 68 45 35 37 50 62 69 73 81 84 84 98 119',
  '188 194 180 164 145 135 133 146 160 193 219 242 268 293 312 294 233 199 151 125 102 100 100 100 130 176 225 273 300 327 347 363 370 369 361 336 326 306 317 312 313 311 297 284 266 246 210 183 156 128 97 95 89 86 90 84 92 92 103 79 60 43 35 40 49 58 73 78 82 89 87 97 120',
  '197 204 196 171 150 140 138 150 164 200 231 261 276 296 316 304 252 202 160 132 108 100 100 100 118 161 210 251 289 317 338 356 364 364 358 330 312 299 304 305 290 286 280 273 257 230 201 179 154 125 98 85 82 79 74 70 82 87 92 73 58 40 34 41 52 59 72 77 84 88 88 96 121',
  '197 213 211 188 152 141 138 149 174 209 240 272 290 308 318 307 266 219 172 139 115 104 100 100 105 140 192 233 263 298 326 352 358 359 357 331 311 299 296 293 280 270 265 264 243 224 202 181 148 122 100 81 75 74 72 71 72 82 86 69 53 36 35 41 54 62 70 76 81 84 87 99 119',
  '201 215 220 198 147 140 137 152 188 226 257 279 301 318 334 318 280 223 183 146 124 115 105 102 104 112 158 189 220 256 296 337 354 354 356 339 320 305 296 286 269 257 250 242 230 219 199 178 147 120 96 83 75 67 71 70 71 76 76 66 49 37 34 42 54 62 68 75 78 82 85 102 123',
  '191 217 226 200 142 136 135 156 194 242 267 288 313 331 333 324 288 227 187 153 134 122 112 107 106 110 132 152 178 236 274 318 345 351 352 341 324 308 304 291 269 258 243 234 228 215 197 177 148 125 96 83 75 63 69 73 74 74 70 63 48 35 33 42 57 62 65 72 76 77 83 101 116',
  '188 218 231 206 139 130 136 164 203 250 272 300 324 345 342 322 273 235 197 167 146 131 120 115 109 109 113 134 159 209 259 305 332 345 348 337 323 309 303 291 266 253 247 238 224 213 195 177 153 133 104 86 73 61 59 71 72 70 68 63 47 36 31 37 53 66 69 71 73 79 82 98 114',
  '173 212 226 188 132 125 133 174 213 263 287 316 332 353 340 321 286 254 229 201 167 150 132 125 112 110 110 119 141 199 226 282 320 333 329 307 305 299 291 281 267 255 255 245 225 219 203 184 160 133 102 82 68 56 55 61 62 63 66 60 49 33 31 34 49 63 67 71 71 76 80 92 110',
  '152 198 222 168 123 121 137 181 217 270 297 327 344 360 347 326 301 281 242 222 192 166 141 131 119 111 111 118 137 181 211 258 294 301 305 303 300 299 295 291 275 267 259 253 235 226 206 188 161 136 101 78 64 55 53 52 57 57 58 61 47 31 31 34 50 61 66 70 69 71 80 91 110',
  '128 176 177 141 113 119 145 185 223 274 312 341 356 365 357 334 318 299 262 236 217 186 151 136 126 117 113 117 136 169 202 227 263 269 300 302 302 306 306 297 284 278 264 257 240 229 204 189 166 136 100 79 61 53 52 51 53 52 55 59 50 31 32 34 48 58 63 67 68 69 79 91 113',
  '111 148 143 118 106 124 153 193 230 283 324 342 367 371 365 341 329 315 286 258 230 206 163 145 134 126 120 115 123 157 182 214 224 248 285 302 306 321 312 305 292 282 271 262 248 229 193 180 161 127 94 77 61 51 50 49 49 50 51 48 39 29 32 41 56 61 63 65 70 74 85 97 114',
  '104 126 114 100 103 126 151 198 241 286 325 348 366 375 366 345 335 326 300 277 240 217 175 155 139 132 126 121 122 142 163 193 210 233 266 294 302 324 314 309 296 289 275 266 250 235 187 171 144 122 92 76 59 50 49 48 48 51 50 49 39 31 29 35 49 56 57 59 69 76 95 102 109',
  '84 98 92 90 103 126 156 202 246 286 325 354 376 371 368 346 338 328 308 286 252 226 185 157 142 135 128 122 121 136 153 161 184 223 256 283 299 325 314 307 299 288 274 267 253 236 194 169 134 121 91 73 59 49 48 47 50 52 54 50 35 29 29 34 43 53 53 50 60 77 94 104 103',
  '83 82 83 86 102 130 170 214 261 290 316 355 375 373 365 353 337 328 311 297 263 238 202 165 151 140 131 119 119 132 139 153 161 214 238 275 292 318 316 302 298 286 275 267 254 240 210 181 144 126 94 70 60 48 48 46 45 50 54 52 38 29 29 37 46 50 44 46 50 64 84 95 106',
  '83 83 83 83 97 137 174 221 265 293 313 348 374 377 364 353 344 327 316 299 281 252 211 173 150 143 132 118 120 130 135 144 163 205 231 264 286 311 318 302 297 288 278 271 257 242 216 190 162 133 98 71 60 50 47 46 45 49 56 42 34 28 30 37 45 49 42 39 43 50 77 86 99',
  '83 83 83 83 94 137 177 226 265 292 309 338 362 370 366 355 347 328 322 309 287 262 215 185 158 143 132 119 121 131 134 143 168 203 228 255 276 300 316 303 301 291 282 274 257 244 222 199 169 142 103 72 62 54 47 45 44 47 51 39 32 29 31 38 41 47 36 35 40 47 67 81 88',
  '83 83 83 83 87 129 169 217 256 292 303 326 348 366 364 359 341 328 323 311 290 273 220 186 168 148 132 121 114 127 130 137 168 197 221 251 267 288 305 306 299 294 279 269 259 246 224 202 179 155 113 73 64 55 49 45 44 44 51 44 30 28 27 35 37 36 35 30 37 45 62 74 78',
  '83 83 83 83 83 118 151 189 237 282 299 319 340 355 356 357 330 332 321 309 280 249 218 190 170 149 129 119 112 125 129 138 163 194 220 246 262 276 298 301 302 293 273 262 258 246 225 203 185 163 120 76 65 57 50 45 44 43 47 46 30 29 28 33 32 29 33 25 32 43 58 66 75',
  '83 83 83 83 83 104 133 167 208 269 293 309 331 349 345 354 323 321 318 302 265 247 226 194 164 149 128 114 107 120 124 137 155 186 211 238 250 276 287 299 299 292 271 266 256 245 228 204 188 168 127 82 66 59 54 48 46 42 45 32 28 28 31 27 24 22 28 26 33 41 52 61 71',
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
    const tone=mix('4a5945','8a7971',clamp((slope-.18)*1.7));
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

const bedColor='665d57';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*14.625,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*15.61;
  const u=x-(62.08),v=z-(59.31),r=Math.hypot(u,v);
  const core=bell(u,v,156,156);
  y+=(2)*core;
  y=Math.min(y,466-.05*r*core);

  
  return y;
}

export function build(out,d){
  relief(out,d,-20,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(18))/446-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('203c33','5d7950',band);
    const cliff=mix('665d57','b4a998',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad + clamp(.5+(y-369)/62.0));
    let col=mix(grass,cliff,bare);
    
    col=mix(col,mix('956f5d','debda4',band),clamp((y-316)/93+fine*.79));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

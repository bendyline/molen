// The Curve Over the Canyon. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "camera": [-0.45,0.46],
  "id": "james_e_roberts_bridge",
  "title": "The Curve Over the Canyon",
  "anchor": [
    -120.379,
    37.8394
  ],
  "heading": 0,
  "elevation": 241,
  "groundCutout": {
    "outline": [
      [
        -520.46,
        -415.386
      ],
      [
        520.46,
        -415.386
      ],
      [
        520.46,
        415.386
      ],
      [
        -520.46,
        415.386
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -520.46,
          -415.386
        ],
        [
          520.46,
          -415.386
        ],
        [
          520.46,
          415.386
        ],
        [
          -520.46,
          415.386
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Two-lane curved deck, painted steel girders and tapering piers across Don Pedro Reservoir on the Tuolumne.",
  "estimates": [
    "The road arc uses a 1200 ft radius anchored to both mapped endpoints. Approximate 269 m deck elevation follows both approaches. The reservoir rests at the 241 m level sampled in the terrain. Only the exposed portion of the piers is modeled. Deck width, girder spacing, pier positions and colour are estimates."
  ],
  "terrain": "Replace the 1060 × 846 m core patch with absolute elevations and merge over the outer skirt. Keep the local source elevations on all four boundaries.",
  "sources": [
    {"url":"https://www.openstreetmap.org/#map=15/37.8394/-120.379","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.","facts":"Road feature 35184382788379 supplies the end coordinates and sense of curvature. Features 35184403060094 and 35184406712738 show the alignment of both approaches.","date":"2026-12-27"},
    {
      "url": "https://qualla.com/james-e-roberts-bridge/",
      "license": "CC BY-SA 4.0",
      "facts": "The Curve Over the Canyon location and landscape context. Two-lane curved deck, painted steel girders and tapering piers across Don Pedro Reservoir on the Tuolumne.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/5426/12657.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1060 by 846 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/5427/12657.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1060 by 846 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/5426/12658.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1060 by 846 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/5427/12658.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 1060 by 846 m centred at the model anchor, north up.",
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
    "roughness": 0.34,
    "metallic": 0
  }
};

const width = 1060, depth = 846;
const samples = [
  '338 338 339 339 337 335 333 330 327 324 325 324 320 314 308 304 300 293 291 290 288 283 276 273 274 275 273 270 261 254 250 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '343 343 344 344 342 340 338 335 332 328 325 324 324 318 311 306 301 299 297 294 292 287 279 274 273 276 273 272 263 256 250 247 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '349 349 349 349 347 345 343 340 337 333 329 326 324 322 315 309 303 304 302 299 296 290 283 277 272 273 277 272 266 258 253 248 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '355 354 355 354 352 350 349 346 342 338 335 331 326 324 320 313 311 310 307 304 301 294 286 279 272 272 276 272 271 261 256 249 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '360 360 360 359 358 355 354 350 347 344 340 335 330 326 323 320 319 316 312 309 305 298 289 281 276 272 273 274 272 265 257 251 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '366 366 366 365 363 360 359 356 352 349 345 340 335 331 327 325 322 320 318 314 310 301 292 283 279 271 272 278 271 270 261 255 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '372 372 372 371 369 366 364 362 358 353 349 344 340 337 331 330 329 324 321 320 313 303 294 284 283 272 272 276 276 272 264 257 250 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '380 380 380 379 377 374 371 369 364 360 357 351 347 343 338 339 336 332 327 322 314 306 298 290 285 279 270 272 279 271 269 260 253 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '386 386 386 384 383 380 377 375 370 366 362 357 353 349 345 345 343 339 334 327 319 311 302 295 287 283 270 271 279 274 271 262 255 250 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '392 392 392 391 389 387 385 381 376 372 367 363 358 355 352 352 350 345 339 332 324 316 308 300 291 286 272 271 276 275 271 263 257 253 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '399 398 398 397 396 393 391 388 384 378 373 368 364 361 359 359 357 351 345 338 331 322 313 304 295 288 276 270 271 277 271 265 258 254 249 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '407 406 405 403 402 400 398 395 393 385 379 375 370 366 365 365 362 357 351 344 335 326 316 306 297 289 279 270 270 278 270 266 260 254 252 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '413 413 411 410 408 406 405 402 398 392 385 380 376 372 371 371 368 364 356 348 338 328 318 308 298 290 282 269 270 277 270 268 261 255 253 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '419 418 417 416 414 413 411 408 404 397 391 386 382 379 377 375 374 369 359 350 339 329 319 309 299 291 289 271 270 276 271 270 262 255 254 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '425 424 423 423 424 419 418 416 410 403 397 392 387 384 382 380 378 370 361 351 341 331 321 312 304 295 290 276 270 274 274 271 264 257 254 248 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '431 430 429 429 430 427 425 423 418 408 402 397 393 390 388 385 381 371 362 352 344 334 325 316 307 298 292 279 269 271 274 270 266 256 253 248 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '441 439 437 436 437 436 433 432 428 422 410 404 400 400 398 390 384 375 367 358 349 339 330 322 313 303 296 285 269 269 272 270 263 255 250 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241',
  '448 446 444 443 443 441 439 437 431 423 415 409 405 403 400 395 388 380 370 361 352 344 335 328 320 316 302 287 270 269 269 270 261 252 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 243 242 241 241 241 241 241',
  '454 453 451 452 449 446 444 440 433 425 419 413 409 405 402 398 393 383 374 366 358 350 343 333 325 316 306 287 276 269 270 269 260 251 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 246 246 245 244 244 243 241',
  '458 459 462 457 453 450 447 443 434 428 422 417 413 407 402 397 392 386 379 371 361 355 347 333 323 314 307 289 280 269 268 265 259 249 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 248 249 249 247 246 246 245',
  '462 464 464 460 457 454 449 443 436 430 423 416 412 405 400 394 389 384 377 370 359 350 342 331 318 308 302 287 282 269 267 258 252 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 248 251 250 251 251 250 249',
  '464 465 464 461 458 454 449 443 438 431 423 415 408 402 397 390 385 380 374 368 357 346 337 328 319 307 298 288 281 268 262 255 247 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 248 251 253 254 254 253 252',
  '467 465 463 459 456 451 447 442 439 431 423 415 407 398 393 388 382 375 372 363 354 344 333 324 317 305 298 287 276 267 259 250 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 246 250 252 256 257 257 257 256',
  '468 465 462 457 451 446 443 438 435 429 423 415 407 398 389 382 378 371 366 360 352 341 330 322 315 307 299 289 280 269 256 247 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 243 245 247 250 252 255 258 260 260 260 260',
  '468 463 459 454 448 442 438 433 429 426 420 415 407 397 388 380 373 367 360 356 349 338 327 317 312 305 299 291 281 273 259 247 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 246 247 249 250 251 253 256 259 261 263 264 264 264',
  '465 460 455 450 443 437 431 427 422 417 414 410 405 397 387 379 373 365 357 348 341 334 326 316 304 302 293 286 280 272 262 249 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 251 254 256 255 258 260 263 264 266 268 269 269 270',
  '465 458 452 446 440 434 429 422 417 412 407 403 399 394 387 379 373 365 356 348 338 332 324 315 303 294 290 278 275 267 260 250 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 250 255 255 261 263 265 267 269 270 271 273 274 274',
  '463 456 449 442 435 430 424 417 412 405 400 396 393 390 385 377 371 364 355 344 335 325 318 310 301 289 282 277 265 260 254 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 253 255 262 266 269 271 272 274 275 277 278 278',
  '461 454 447 439 430 423 419 412 406 401 395 389 387 387 380 373 369 360 351 343 332 322 313 303 296 290 280 270 263 253 248 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 249 255 260 266 271 273 275 277 279 281 282 283',
  '460 452 444 437 429 422 416 411 406 397 391 383 378 376 373 367 365 358 349 340 333 322 310 300 292 284 278 269 259 249 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 251 255 264 270 274 277 280 283 285 287 287',
  '457 451 447 442 438 429 427 416 410 404 397 387 379 369 364 361 360 354 346 336 328 320 310 300 289 280 272 265 259 250 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 247 254 259 266 272 275 280 284 289 291 291',
  '460 457 452 447 441 437 435 429 417 407 399 391 381 372 362 352 354 349 343 334 324 316 308 298 290 282 275 266 255 249 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 244 243 244 244 246 248 250 253 254 262 273 275 278 284 290 294 292',
  '465 462 457 452 446 441 437 434 430 415 405 394 383 372 363 352 344 342 338 333 325 313 302 296 289 282 277 269 260 251 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 246 249 250 251 251 252 252 253 256 265 275 275 277 282 288 287 281',
  '470 466 462 456 450 443 439 433 426 416 406 394 383 372 363 352 343 334 332 326 322 308 298 290 285 280 276 269 262 254 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 245 251 257 260 259 259 257 257 259 262 270 275 276 277 279 279 278 279',
  '476 471 466 460 451 442 436 429 422 414 405 393 380 370 359 353 348 339 329 319 310 299 290 282 277 273 271 265 259 254 249 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 245 247 251 256 260 263 267 268 268 268 269 271 275 275 276 276 277 277 277 281',
  '479 474 468 458 449 440 433 425 418 409 400 387 379 373 368 361 354 343 332 322 312 304 295 287 277 269 263 261 255 251 249 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 246 250 252 256 260 261 267 272 273 273 274 277 278 276 275 276 276 276 278 285 293',
  '482 475 469 457 448 438 430 421 413 405 397 391 385 382 374 369 358 346 335 326 317 307 298 289 279 268 262 256 252 247 244 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 253 256 259 260 263 267 270 275 278 279 278 276 274 275 275 276 276 281 288 296 303',
  '484 475 468 458 446 438 433 425 417 411 404 398 391 386 380 371 363 350 339 329 319 310 300 291 282 273 266 258 250 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 252 261 262 262 266 270 270 273 278 279 274 273 274 274 275 279 279 283 290 297 303 308',
  '485 476 467 457 450 443 438 430 423 417 411 403 398 392 385 376 367 351 342 332 321 312 303 293 284 275 268 260 250 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 248 258 262 263 268 270 271 273 274 273 272 273 273 274 277 282 282 285 292 293 300 307 313',
  '486 477 469 462 455 448 442 434 428 421 416 409 403 398 388 378 366 353 343 333 324 314 304 294 285 276 270 261 250 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 251 261 265 269 270 270 271 271 271 272 273 274 277 281 285 285 289 293 298 300 303 311 317',
  '489 480 473 467 460 453 448 439 433 425 419 413 405 397 388 376 365 356 347 336 326 316 307 296 287 278 271 262 252 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 253 262 267 270 271 271 271 272 272 275 279 283 287 289 289 292 298 302 306 308 307 308 319',
  '494 492 478 472 465 459 454 447 439 432 423 414 405 397 386 376 366 356 348 340 329 319 309 299 289 279 272 262 253 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 255 262 266 272 272 272 274 277 280 284 287 290 292 293 296 303 305 307 312 314 314 313 318',
  '498 491 484 477 470 463 459 453 445 436 426 413 404 397 389 378 366 358 349 342 332 321 311 300 290 281 274 265 256 248 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 256 265 270 275 284 283 284 286 288 291 294 298 302 305 308 311 316 318 321 322 322 322 322',
  '494 488 483 475 470 464 462 459 446 434 424 412 403 396 387 376 368 359 351 343 331 321 311 301 290 279 272 264 255 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 249 258 267 273 281 288 292 294 295 297 300 303 307 311 313 316 320 323 325 327 328 327 327 325',
  '490 484 479 473 467 463 459 457 446 430 420 410 401 392 384 376 369 359 350 341 330 320 310 300 289 279 272 262 253 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 252 260 268 275 283 290 296 299 302 306 308 312 316 319 322 325 329 332 333 333 334 333 333 331',
  '485 480 474 468 464 460 456 448 440 428 418 408 399 390 381 373 366 356 347 338 329 319 308 298 287 277 271 262 252 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 252 261 270 276 284 292 299 303 306 311 316 320 322 324 329 334 337 339 340 341 340 339 339 336',
  '481 476 469 464 460 456 454 447 436 426 416 406 397 387 378 370 362 353 343 335 327 317 307 297 287 276 269 260 248 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 249 259 268 276 284 294 302 306 309 314 320 323 326 332 337 341 343 344 345 345 345 344 344 342',
  '477 472 466 461 455 450 447 442 437 424 414 405 395 385 376 367 359 349 340 332 323 314 305 295 286 276 269 258 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 249 258 266 275 284 293 301 308 312 318 323 328 334 339 343 346 348 349 350 350 350 350 349 348',
  '473 468 462 458 451 443 440 436 431 421 412 403 394 384 374 365 357 346 336 328 320 311 303 293 283 272 264 254 247 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 249 258 265 275 283 292 300 307 313 320 326 332 338 343 348 351 353 354 355 356 356 356 355 354',
  '471 466 459 451 445 438 435 430 425 417 409 401 392 383 374 364 357 347 337 327 316 308 299 288 279 271 266 260 253 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 253 264 273 281 289 297 305 311 320 328 336 342 348 353 356 358 360 361 361 361 361 361 359',
  '466 463 455 446 440 434 429 423 418 413 406 397 389 380 372 364 355 345 336 327 317 307 297 288 283 277 271 264 258 250 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 252 259 270 276 284 293 304 310 320 329 338 345 351 357 361 363 366 367 367 367 367 367 365',
  '457 454 446 442 436 428 423 417 412 405 399 392 383 375 367 358 351 339 331 324 317 308 301 295 288 281 276 269 264 260 246 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 250 257 263 270 278 285 295 304 311 321 331 340 348 355 362 367 370 372 373 374 375 375 376 375',
  '450 447 441 435 428 424 419 413 405 395 394 385 377 369 360 352 346 337 329 324 316 309 302 296 290 283 279 274 274 261 248 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 253 260 267 273 282 289 296 304 311 322 332 342 351 358 365 372 376 378 379 380 381 382 382 380',
  '441 439 436 431 424 418 412 404 398 386 386 380 371 364 356 348 342 334 327 321 314 308 302 297 290 284 282 280 273 263 251 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 250 255 264 271 278 285 293 300 308 314 322 334 345 354 362 369 376 381 383 384 386 388 388 388 386',
  '436 431 427 425 420 412 408 399 390 381 379 376 369 363 352 345 340 331 322 317 311 305 301 294 288 283 280 274 267 261 248 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 248 256 261 266 274 282 290 298 305 314 320 327 335 346 357 365 373 380 385 389 390 393 394 394 394 394',
  '429 425 421 419 415 409 403 394 389 379 371 371 367 360 352 343 335 328 321 313 306 302 294 290 284 279 275 268 260 251 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 248 252 260 266 271 278 286 295 303 310 320 325 333 340 350 359 368 377 385 390 393 398 400 401 401 400 401',
  '424 421 417 414 411 407 401 393 383 378 369 364 362 357 349 340 333 323 314 308 302 296 290 284 280 275 270 264 254 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 245 252 257 263 270 277 283 291 299 307 315 323 330 337 346 354 361 371 380 388 394 399 404 406 407 408 410 412',
  '420 417 413 410 407 403 398 389 381 373 367 357 355 353 348 339 333 324 314 303 296 292 286 280 273 270 266 260 252 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 247 255 260 267 274 282 288 296 305 312 321 328 334 343 350 359 367 374 384 391 398 405 410 413 414 415 417 420',
  '413 411 409 405 403 399 395 388 379 369 362 355 349 349 349 340 334 325 316 307 296 286 282 275 270 263 261 256 249 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 249 257 263 270 278 286 293 301 308 317 325 333 339 348 357 366 373 380 388 396 403 411 415 419 420 421 423 425',
  '409 405 405 400 398 395 392 385 377 369 359 350 345 344 345 338 332 326 317 307 298 286 276 270 266 259 255 250 245 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 243 250 258 264 271 279 288 296 304 312 321 329 337 343 353 363 370 377 385 393 401 409 417 421 424 426 427 429 431',
  '408 400 397 395 391 389 387 382 375 368 360 351 342 335 336 330 326 322 312 306 297 290 278 267 257 252 246 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 249 256 262 271 280 289 298 307 315 324 333 343 350 365 370 377 384 392 401 409 416 423 428 433 434 436 437 439',
  '406 398 390 391 386 385 383 378 372 366 359 350 341 330 325 322 318 312 307 302 296 289 278 268 258 247 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 254 262 271 280 291 299 308 317 326 336 347 355 365 374 382 390 399 406 415 423 428 433 438 441 442 444 445',
  '404 396 385 385 382 381 379 372 367 363 357 350 341 331 318 312 309 304 301 298 293 288 279 270 261 251 244 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 255 262 272 281 291 301 310 318 327 338 348 355 365 379 386 394 404 414 421 428 434 438 444 447 449 450 452',
  '401 394 386 378 378 376 373 368 363 359 355 350 341 331 319 305 300 298 295 293 290 286 278 270 262 253 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 254 261 272 281 291 300 310 320 329 339 348 357 368 381 388 399 409 419 427 434 440 444 450 453 454 456 457',
  '399 390 383 379 372 371 369 365 359 356 353 349 342 330 318 306 298 291 289 286 284 281 277 269 262 254 249 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 255 262 272 282 292 302 311 321 330 340 350 358 370 381 390 403 415 425 432 440 447 453 455 459 461 462 463',
  '396 390 382 375 370 367 365 361 356 353 351 347 339 329 317 306 299 290 282 276 274 272 268 266 260 252 248 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 256 264 274 284 292 303 312 322 331 342 352 359 372 381 391 403 417 429 437 444 453 458 461 464 468 469 470',
  '392 386 380 373 366 360 360 358 354 351 347 343 336 326 315 306 299 291 286 279 270 266 262 258 254 251 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 247 257 265 276 292 297 305 313 323 333 342 353 362 371 381 392 404 415 427 437 452 460 464 467 469 473 475 477',
  '395 386 380 371 363 358 354 355 351 347 343 341 334 324 314 306 299 291 285 280 270 260 257 250 247 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 245 256 265 281 291 298 304 314 323 334 346 356 362 372 380 394 404 414 425 436 452 461 466 470 475 478 481 482',
  '396 389 381 374 367 358 352 350 347 342 338 334 332 323 314 305 297 288 280 274 267 258 246 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 246 256 263 275 288 293 302 313 323 334 345 357 363 371 381 391 401 411 423 435 447 457 463 471 478 483 486 487',
  '396 388 382 374 367 361 353 343 340 337 331 325 321 318 313 301 294 280 272 268 263 259 252 247 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 247 255 261 271 281 292 304 317 323 333 340 349 356 366 377 388 400 415 424 434 446 455 462 471 480 488 491 494',
  '394 388 381 374 366 359 353 345 336 330 327 321 314 308 305 297 289 284 281 275 269 264 259 254 250 243 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 242 249 257 263 273 283 296 304 316 326 334 344 353 360 369 378 390 403 417 428 439 451 460 465 472 481 489 496 499',
  '392 386 380 373 367 360 355 348 341 334 323 317 309 304 298 293 291 288 282 278 272 267 264 258 253 246 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 244 251 258 264 275 289 299 308 318 326 335 347 354 360 373 382 393 403 416 429 440 454 462 468 475 483 492 498 502',
  '389 383 378 372 366 361 356 349 343 336 329 321 317 311 302 298 295 291 284 280 276 271 264 258 253 247 242 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 241 248 255 263 269 277 289 299 307 315 326 336 345 354 364 376 385 395 407 423 432 442 453 463 469 478 487 497 502 506',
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
  const n = [10,32,72,144][d];
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='rrrrr..rrrrdd.d................ss.ddrd...rrrrrrr...rrr.d.d..............g..g.d.rrrr.rrrrd.dddd.rrr.d....................drrrddrrr.rrrrddddd........................d.g..d.d.rrrrrddddddg..........................dddddrrrr.d...d.d.........................ddddddrrrr.r.s...d........................gddddd.rrrrrr....dg.......................gddd.rdrrrrr.d..d..dddd...................gdr..dddrrrrrdddddrsdd....................drr.dgdggdd..dd...rrg.....................rrddgdddgggddddrs.rsd.....................ddddddddggggdd.rrr.s......................dddddddddggggdrrr..ssd....................ddddddddddggddrrr...rd............dddggd..ddddddddddddd.rrrr.rsg.........d...rrs..dgdddddddr.d...r...ssrd.........g.rrrrrrrrs.rdddddrrrrrrd..rr..sg..d.......dddddddddddrdddr.rrr.r.....r..sd..d....d.rddddd.sddddrrdddddddddd.....rrd.d.d...gdd.drddd..ddddrrrdddddddr.dd....r.ggd...dddddd.ddddddgggrrrrrrddddddddd..dsd.dgggdddddddddddddggggrrrrrrrddddd.dd.ddsg....g..dddddggdddgggggrrrrrrrrrr.rr.rrrrsg.....ddddddgggggggggggrrrrrrrrrrrrrrrrrr........rdddggggggggggggrrrrrrrrrrrrrrrrrd.d....gdddddggggggggggggrrrrrrrrrrrrrrrrrrsd...gddgdddggggggggggggrrrrrrrrrrrrrr.rrr.....d.dddddgddddddgggggrrrrrrrrrrrrrr...sd...dg..dddddddddddgggddrrrrrrrrrrrr...srs.....g.dddddddddddggggddrrrrrrrrrrrrrr.rsd.....g.ddddddddddggggdddrrrrrrrrrrrrrddd..d....d.rddddddrrdgggddddrrrrrrrrrrr....dr......dd.ddddrr.rddddddddrrrrrr..dd.rrrrrrd....dddddddd.rrdrrdddrddrrrrrrddddrrrrrrsd....dd.dr..ddrdddr.rrddgrrrrrrddd.rrrrsr.d....d....rdddddddddrrdggrrrrrrrr.r.rrrrsg.....g.r.rdddddrdddrrrdggrrr.rrrrr.ddrrr.g.....dddd.dddddr..r.rrddgr.r.rrrrssdd.rrrdd...ddddddrdddrrrr...drddrrrrrrrrr.ddd.s.g....dddddddd.rr.rr.dddrrdrrrrrrrrrd....g.....gddddggdddrddddddddrrr.rrrrrrrs....g.....ddddddgdggddddddddddrrr', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/1680)*size-.5,v=clamp(.5+z/1680)*size-.5;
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
    const tone=mix('975e41','76402e',clamp((slope-.18)*1.7));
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
  const cells=[], limit=[64,208,588,6604][d];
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

const bedColor='744e36';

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

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*15.158,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*3.71;
  if(h<242)y=241;
  else y=Math.max(y,242);
  const a=reach(x,z,[[-95,-185],[-121,-273],[-165,-389],[-203,-443]])[0];
  const b=reach(x,z,[[237,45],[295,43],[361,27],[532,-41]])[0];
  if((a<19&&z<-185)||(b<19&&x>237))y+=(269-y)*clamp(1-Math.min(a,b)/19);
  return y;
}

export function build(out,d){
  relief(out,d,227,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(241))/265-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('5b5d2d','d9b265',band);
    const cliff=mix('744e36','c99463',index);
    const bare=clamp((slope-0.42)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=241.02)return ['water',mix('214761','438389',.53+.38*broad+.15*fine)];
    if(y<247)col=mix(col,'bcb6a0',.8);
    if(reach(x,z,[[-95,-185],[-121,-273],[-165,-389],[-203,-443]])[0]<8||reach(x,z,[[237,45],[295,43],[361,27],[532,-41]])[0]<8)col=rgb('696865');
    return ['rock',col];
  });
  // Constant-radius curve pinned to both mapped ends of the span.
  const radius=365.76, chord=Math.hypot(332,230);
  const heading=Math.atan2(230,332),sweep=Math.asin(.5*chord/radius);
  const offset=radius*Math.cos(sweep),cx=71+offset*Math.sin(heading),cz=-70-offset*Math.cos(heading);
  const axis=t=>heading+(1-2*t)*sweep;
  const at=(t,w,y)=>[cx-(radius+w)*Math.sin(axis(t)),y,cz+(radius+w)*Math.cos(axis(t))];
  const beam=(w0,w1,y0,y1,col)=>{
    const n=[9,20,40,90][d];
    const points=Array.from({length:n+1},(_,k)=>{
      const t=k/n+(1-2*k/n)*(w0+7)*.00033;
      return [at(t,w0,y0),at(t,w1,y0),at(t,w1,y1),at(t,w0,y1)];
    });
    solid(out,'rock',points,col);
  };
  beam(-6.7,6.7,26.52,28.02,'646261');
  for(let side of [-1,1]){
    const w=side*5.4;
    beam(w-.48,w+.48,23,26.74,'874432');
    if(d>0)beam(side*6.4-.28,side*6.4+.28,27.96,29.18,'ddd5c6');
    if(d>1){
      beam(side*2.04-.34,side*2.04+.34,23.2,26.68,'735041');
      beam(side*5.72-.09,side*5.72+.09,27.98,28.1,'eee4d4');
    }
  }
  if(d>1)beam(-.16,.16,27.99,28.12,'fcbd37');
  for(let t of [.175,.395,.605,.825]){
    const [x,,z]=at(t,-1.2,0),angle=axis(t);
    pillar(out,'rock',x,z,6,[[-3.11,3.86],[2,3.21],[6,3.1]],'9b9387',angle);
    pillar(out,'rock',x,z,3,[[5.8,4.5],[17,6.38],[22.9,8.99]],'bfb3a1',angle);
    block(out,'rock',x,z,angle,[[22.3,2.3,7.2,0,1.2],[23.4,2.55,7.5,0,1.2]],'a89a89');
  }
  for(let t of [0,1]){
    const [x,,z]=at(t,0,0);
    block(out,'rock',x,z,axis(t),[[.6,6.3,8.45],[26.79,5.2,8.1]],'c5bdb0');
  }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

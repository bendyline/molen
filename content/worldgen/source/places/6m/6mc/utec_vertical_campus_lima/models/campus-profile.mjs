/** Plan and sections of the 2015 campus: x runs along the building, z toward Barranco. */

/** Foot of the building over the Armendáriz ravine, from OpenStreetMap way 437212067. */
export const northFoot = [
  [-59.6, -0.6],
  [-57.6, -4],
  [-51.1, -10.8],
  [-32.3, -19.5],
  [-1.9, -25.5],
  [21.7, -27.4],
  [60.4, -29.5],
];

/** The stepped street side of the same outline, west to east: x0, x1, z. */
export const southLine = [
  [-51, -40, 24.2],
  [-40, -29.1, 24.2],
  [-29.1, -15.4, 26.6],
  [-15.4, -1.7, 26.6],
  [-1.7, 13.5, 21],
  [13.5, 24.1, 18.3],
  [24.1, 28.2, 12.6],
  [28.2, 38.9, 21.5],
  [38.9, 49, 15],
  [49, 59, 15],
];

/** Top of the concrete plinth, one storey, and the underside of the canopy, meters. */
export const PLINTH = 8;
export const STOREY = 4.15;
export const CANOPY = 41.8;
/** How far the walls lean out over the ravine at the canopy. */
export const LEAN = 4.5;

/** How far each storey above the plinth stands back from the street line. */
export const setbacks = [4.5, 0, 0.7, 6.5, 7.4, 13, 18, 25];

/** Cross walls of the ravine side: a single leaning one, then four pairs. */
export const pairs = [
  [-28.3, -23.2],
  [-0.2, 4.2],
  [26.8, 31.2],
  [54, 59.3],
];
export const LEANING_WALL = -49.5;

/** West end wall, z and y: upright foot, step over the ravine, long slope to the street. */
export const endWall = [
  [0.2, 7.9],
  [0.2, 21.5],
  [-4.1, 22.6],
  [-4.9, 43],
  [4.2, 43],
  [13, 14.6],
  [13, 12.8],
  [8.4, 12.8],
  [8.4, 7.9],
];

/** Closed rooms that stand forward between the cross walls: x0, x1, y0, y1, set-back, glazed. */
export const rooms = [
  [-48.2, -28.8, 7.9, 14.2, 1.9, true],
  [-44, -29.6, 33, 37.6, 2.4, true],
  [-22.7, -11.5, 22.4, 29.6, 3.4, false],
  [-11.5, -0.7, 22.4, 29.6, 2, false],
  [4.7, 26.3, 21.6, 28.8, 2.4, false],
  [9.5, 26.3, 7.9, 16.4, 1.9, false],
  [32, 42.5, 24, 30.8, 1.6, false],
  [34, 50.5, 7.9, 16.6, 1.6, false],
];

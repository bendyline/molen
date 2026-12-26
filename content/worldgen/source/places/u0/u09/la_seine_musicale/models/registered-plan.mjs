/**
 * Plan and roof heights of the venue in the model frame (meters; Y = 0 is the forecourt, 36 m above sea level).
 * Edges follow the mapped outline (OpenStreetMap way 547024399); every height was read from the open IGN laser survey.
 */
/** Station, left (west) edge, right (east) edge. */
const EDGES = [
  [-159, -8.6, 8.5], [-124, -16.7, 7.4], [-97.5, -22.9, 6.5], [-71.7, -27.4, 6.6], [-42, -32, 13.2],
  [-13, -36.6, 19.4], [16.7, -40.2, 25.8], [34.3, -42.3, 29.5], [65, -45.1, 36.1], [94.5, -47.2, 42.4],
  [112.5, -48.3, 46.2], [144.5, -48.7, 52.9], [158, -49.6, 55],
];
/** Top of the west and the east wall along the hull: level round the auditorium, then a long S up to the garden. */
const WEST_TOP = [[-97.5, 6.25], [-14, 6.4], [-6, 7.5], [0, 9.5], [6, 12.5], [12, 15.5], [18, 17.4], [24, 18], [158, 18]];
const EAST_TOP = [[-97.5, 6.25], [-30, 6.3], [-20, 6.7], [-12, 8.4], [-6, 11.3], [0, 14.7], [6, 17.2], [12, 17.8], [24, 18], [158, 18]];

function between(rows, z, column) {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < z) i++;
  const [a, b] = [rows[i - 1], rows[i]];
  const t = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  return a[column] + (b[column] - a[column]) * t;
}
export const west = (z) => between(EDGES, z, 1);
export const east = (z) => between(EDGES, z, 2);
export const westTop = (z) => between(WEST_TOP, z, 1);
export const eastTop = (z) => between(EAST_TOP, z, 1);

/** Garden heights: station, then twelve points from the west to the east wall. */
const ACROSS = [0, 0.06, 0.13, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const GARDEN = [
  [-24, 6.3, 6.3, 6.3, 6.3, 6.3, 6.3, 6.3, 6.3, 6.3, 6.4, 6.4, 6.6],
  [-12, 6.7, 6.5, 6.4, 6.3, 6.3, 6.3, 6.3, 6.3, 6.4, 6.5, 7, 8.4],
  [-6, 7.5, 7.4, 7.2, 7, 6.8, 6.6, 6.5, 6.5, 6.7, 7.3, 9.7, 11.3],
  [0, 9.5, 9.4, 9.3, 9.1, 8.9, 8.7, 8.6, 8.6, 8.8, 10.3, 12.9, 14.7],
  [6, 12.5, 12.3, 12.2, 11.9, 11.7, 11.5, 11.2, 11.2, 12, 13.6, 15.5, 17.2],
  [12, 15.5, 15.3, 15, 14.7, 14.6, 14.5, 14.5, 14.5, 14.8, 15.8, 17, 17.8],
  [18, 17.4, 17, 16.7, 16.6, 17, 17.2, 17.4, 17.3, 17.4, 17.6, 17.9, 17.9],
  [22, 17.9, 17.7, 17.8, 18.8, 19.1, 19.4, 19.6, 19.9, 19.9, 18.8, 18.2, 18],
  [27, 18, 18, 18.5, 19.4, 20.7, 21, 20.8, 20.5, 20.3, 19.9, 18.7, 18],
  [33, 18, 18.3, 20.4, 22.1, 23.3, 23.3, 22.5, 21.9, 21.2, 20.7, 19.4, 18],
  [40, 18, 19, 22.3, 24.2, 24.8, 24.5, 23.5, 22.8, 22, 21.7, 20.4, 18],
  [48, 18, 19.8, 23.8, 25, 25.2, 24.8, 23.7, 23, 22.4, 21.8, 20.6, 18],
  [56, 18, 20.1, 24.1, 25.1, 25.2, 24.6, 23.7, 22.8, 22.1, 21.3, 19.8, 18],
  [64, 18, 20.2, 24.1, 25, 24.8, 24.2, 23.4, 22.2, 21.6, 20.7, 19.3, 18],
  [72, 18, 20.2, 24, 24.8, 24.6, 24, 22.9, 21.6, 20.4, 19.4, 18.4, 18],
  [79, 18, 19.8, 23.6, 24.3, 24.2, 23.4, 21.9, 20.1, 19.2, 18.7, 18.2, 18],
  [85, 18, 18.8, 21.6, 22.1, 22.3, 21.8, 19.8, 19.2, 19, 18.6, 18.1, 18],
  [91, 18, 18, 18.3, 18.6, 18.6, 18.6, 18.6, 18.5, 18.4, 18.2, 18.1, 18],
  [98, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18],
  [112.5, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18],
];
export const gardenStations = GARDEN.map((row) => row[0]);
export const gardenShares = ACROSS;
export function garden(x, z) {
  const share = Math.max(0, Math.min(1, (x - west(z)) / (east(z) - west(z))));
  let k = 1;
  while (k < ACROSS.length - 1 && ACROSS[k] < share) k++;
  const t = (share - ACROSS[k - 1]) / (ACROSS[k] - ACROSS[k - 1]);
  return between(GARDEN, z, k) * (1 - t) + between(GARDEN, z, k + 1) * t;
}
/** The walk round the hill: x, z and height of its middle line, closed. */
export const walk = [
  [-42, 35, 18.1], [-36, 27, 18.4], [-28, 22, 18.9], [-18, 19.4, 19.3], [-8, 19.2, 19.7], [2, 21.5, 20.1],
  [11, 26.5, 20.5], [18, 33, 20.9], [22.7, 42, 21.3], [24.3, 50, 21.4], [23, 58.5, 21.1], [20.5, 65, 20.8],
  [17, 70.2, 20.4], [10, 77.2, 20], [0, 84.7, 19.5], [-10, 89.2, 19], [-20, 91.7, 18.8], [-33, 92.7, 18.4],
  [-40, 89, 18.3], [-43, 81, 18.2], [-44, 68, 18.2], [-43.6, 50, 18.2],
];
/** Shrubs that stand out in the survey: x, z, height. */
export const shrubs = [
  [12, 35, 4], [18, 47, 2.8], [15, 58, 4.4], [27, 62, 2.8], [21, 72, 2.6], [13, 87, 3.4], [2, 91, 3], [-7, 91.5, 3],
  [24, 92, 2.8], [19, 98, 3.2], [-32, 99, 3.6], [29, 84, 2.4], [30, 104, 2.6], [8, 47, 2],
];

/** The auditorium: center, half axes, turn and the widest level; the shell is cut off at the terrace. */
export const shell = { center: [-10.5, -41], half: [22.5, 33.5], turn: -0.06, middle: 16.3, rise: 18.2, power: 0.62 };

/** The sail turns round this point on a rail; the survey caught it on the south-west side. */
export const pivot = [-12, -25];
export const pit = 29;
/** Radius from the pivot, height, and the two edges in degrees from +X toward +Z. */
export const sail = [
  [1.1, 44.6, 104, 186], [3, 44.25, 109, 178], [5, 43.65, 111, 174], [7, 42.9, 111, 173], [9, 42.05, 111, 173],
  [11, 41.05, 111, 173], [13, 39.9, 111, 173], [15, 38.55, 111, 173], [17, 37, 111, 174], [19, 35.2, 111, 175],
  [21, 33.1, 110, 177.5], [23, 30.3, 110, 181], [24.6, 27.2, 110, 185], [25.6, 23, 109, 188], [25.9, 18.5, 109, 190],
  [25.6, 13.5, 109, 190], [24.8, 8.6, 109, 190],
];

/** Entrance block with the big screen: corners from the north-west, clockwise seen from above. */
export const block = [[-29.7, 97.4], [15.4, 88.2], [21.2, 117.7], [-22.9, 127.2]];
/** The two arms of the garden that hold the forecourt between them. */
export const arms = [
  [[-48.3, 112.5], [-41.5, 112.5], [-34.2, 155], [-49.6, 158]],
  [[33.5, 112.5], [46.2, 112.5], [52.9, 144.5], [39.7, 148]],
];
/** Outdoor stair between the west arm and the block: station and height of flights and landings. */
export const flights = [[112.5, 18], [118, 14.35], [121, 14.35], [126.3, 11.1], [129, 11.1], [139, 5.9], [141, 5.9], [153.5, 0.02]];
export const tipFlights = [[-155.2, 0.9], [-160, -1.8], [-163.5, -1.8], [-174, -7.2]];

/** Local building controls read from the georeferenced aerial and the native mapped outline. */
export const deckSections = [
  // Longitudinal station, left and right edge, and the roof heights at those edges.
  [-159, -8.5, 8.2, 0.15, 0.15],
  [-124, -17.1, 7.1, 0.18, 0.18],
  [-97.5, -23, 6.5, 0.22, 0.22],
  [-71.7, -27.4, 9.1, 3.7, 1.0],
  [-42, -32.4, 13.4, 5.1, 2.5],
  [-13, -36.6, 19.5, 7.1, 4.4],
  [16.7, -41, 26.6, 13.4, 8.3],
  [34.3, -42.3, 29.5, 17.8, 11.9],
  [65, -45.1, 35.9, 18.1, 14.4],
  [94.5, -47.1, 42.5, 18.1, 14.8],
  [103.5, -47.7, 44.5, 18.0, 14.4],
  [105.5, -47.8, 44.9, 17.7, 14.1],
  [116.7, -48.5, 47.2, 13.3, 11.8],
  [143.6, -48.8, 52.9, 3.0, 6.8],
];

export const entranceStairs = [
  { left: -34, right: -17.6, lowerZ: 143.9, upperZ: 103.5, lower: 0.14, upper: 17.95 },
  { left: 26.4, right: 38.6, lowerZ: 143.9, upperZ: 105.5, lower: 0.14, upper: 13.6 },
];

export const auditoriumShell = {
  center: [-10.4, -34.0],
  width: 45,
  length: 70,
  base: 5.0,
  height: 27.5,
  rotation: 0.143,
};

// Mapped museum outline (OSM way 405955548) in model metres, and the entrance measured in an open photograph.
export const outline = [
  [26.298, 28.9587],
  [-56.6605, 28.9587],
  [-56.6054, 25.9655],
  [-79.4449, 26.0149],
  [-79.3686, 9.1075],
  [-70.2074, 8.9826],
  [-70.2413, -1.9383],
  [-61.7876, -1.9002],
  [-61.7509, -3.8957],
  [-48.3085, -3.7657],
  [-48.288, -14.4508],
  [-42.0657, -14.395],
  [-42.1893, -30.0143],
  [60.1438, -30.0101],
  [59.9249, -24.4953],
  [75.0726, -24.5101],
  [74.8876, -8.0745],
  [61.681, -8.2588],
  [61.5843, 19.3336],
  [47.906, 19.258],
  [47.8142, 24.2468],
  [26.2084, 24.2602],
];
// Walls go 0.3 m and more below the lowest ground along the rim.
export const footing = -2.7;
/** Heights above the museum floor. */
export const levels = { floor: 2.57, brick: 11, roof: 13 };
/** The entrance stands in the middle of the projecting east front. */
export const entrance = {
  centre: -15,
  lower: { half: 9.2, top: 3.9 },
  upper: { half: 13.05, floor: 4.6, lintel: 6.6, top: 7.1 },
  columns: [-5.85, -1.95, 1.95, 5.85],
  piers: [-9.7, 9.7],
};
/** Forecourt, central steps and the two paved slopes beside them, down to the mapped edge of the grounds. */
export const forecourt = {
  half: 13,
  front: 60,
  steps: { half: 3.75, foot: 71, count: 16 },
  slopes: { half: 9.75, foot: 74 },
  toe: -1.3,
};

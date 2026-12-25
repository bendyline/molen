/** Plan of the terminal: corners of OpenStreetMap way 38934051 in the model frame, metres. */
/** Front wall line facing the car park. */
export const front = -10.611;
/** Garden wall line of the long hall. */
export const rear = 10.35;
/** Entrance floor and foundation bottom. The ground along the walls runs from -1.86 to 1.59. */
export const floor = -0.45;
export const base = -2.9;
/**
 * Round end of the south wing, from the porch to the garden side. The mapped chord leaves the front
 * at x = 24.6; the photographs show the porch straight as far as its pillar, up to 0.6 m outside it.
 */
export const southEnd = [
  [27.6, -10.611],
  [31.9, -9.3],
  [37.534, -3.724],
  [37.92, 6.857],
  [35.773, 12.527],
  [29.74, 16.573],
  [21.794, 16.568],
  [17.594, 14.367],
  [15.386, 10.328],
];
/** Round north end. */
export const northEnd = [
  [-15.882, 0.285],
  [-20.28, 0.74],
  [-21.989, 2.274],
  [-22.764, 5.245],
  [-22.363, 8.173],
  [-20.546, 9.579],
  [-18.162, 10.375],
];
/** Ground along the garden wall, a straight fall to the south. */
export const rearGround = (x) => 1.33 - ((x + 15.1) * 1.6) / 30.5;

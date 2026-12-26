/** Measured plan of the museum: mapped outline and dome, and the ten rays picked in an open photograph. */
export const outline = [
  [-11.3946, 34.9718],
  [-13.35, 42.9735],
  [-55.2404, 34.5068],
  [-53.4235, 18.9423],
  [-43.2972, 4.2645],
  [-38.2514, -14.0744],
  [-28.0012, -21.541],
  [-16.3232, -32.7632],
  [-0.392, -39.0579],
  [2.8003, -42.7109],
  [18.7311, -44.7814],
  [28.4534, -43.7776],
  [31.9964, -38.9966],
  [33.6439, -41.7052],
  [43.6957, -41.2432],
  [46.0675, -39.2297],
  [51.7924, -37.0036],
  [45.7954, -24.6095],
  [54.1997, -21.4388],
  [43.8243, -4.2864],
  [34.1955, 13.891],
  [36.3771, 15.5604],
  [28.9452, 27.3101],
  [24.2015, 23.2831],
  [18.6157, 20.1711],
  [7.6635, 19.2185],
  [-0.507, 21.6703],
  [-7.4772, 27.5925],
];

export const dome = { center: [15.9, -25.8], radius: 11.4, spring: 9.7, apex: 19 };
export const foundation = -6.5;
/**
 * Ground at each corner of the outline: the terrace before the rays lies 1 m over the model's zero, the
 * park entrance a storey lower, 3.5 m under the terrace. From two open photographs of the main front (corners
 * 22 to 19 and 1 to 2) and the open bare-earth model GEDTM30 (the rest).
 */
export const land = [1, 1, -1, -0.7, -0.5, -0.6, -1, -1.6, -2.2, -2.3, -2.5, -2.6, -2.6, -2.6, -2.6, -2.6, -2.7, -2.7, -2.55, -2.7, -1.3, -1.1, 1, 1, 1, 1, 1, 1];
/** Sill of the park entrance. */
export const parkDoor = -2.5;

/**
 * The rays from left to right as seen from the obelisk. `base` is the foot on the ground, `along` the
 * direction of the ray's face to the viewer's right; corners are [u, y] at top left, top right, bottom
 * right and bottom left. `gold` is the part of the width covered with golden glass.
 */
export const rays = [
  { base: [-10.82, 34.39], along: [0.715, -0.7], face: [[-11.2, 9.8], [-8.7, 9.5], [0.7, 0.8], [-0.2, 0.8]], gold: [0, 0.28] },
  { base: [-9.99, 32.54], along: [0.745, -0.668], face: [[-9.1, 9.5], [-5.9, 9.2], [1.1, 0.8], [0.1, 0.8]], gold: [0, 0.2] },
  { base: [-6.23, 27.14], along: [0.832, -0.555], face: [[-11.1, 9.4], [-6.7, 9.1], [1.3, 0.8], [0.4, 0.8]], gold: [0, 0.41] },
  { base: [-4.45, 25.43], along: [0.86, -0.51], face: [[-7.4, 9.1], [-4.9, 9], [1.2, 0.8], [0.4, 0.8]], gold: [0, 0.06] },
  { base: [-2.44, 23.87], along: [0.887, -0.463], face: [[-6.1, 9], [0.2, 8.9], [1.3, 0.8], [-0.4, 0.8]], gold: [0.71, 1] },
  { base: [2.96, 21.11], along: [0.94, -0.343], face: [[-0.2, 8.8], [2.6, 8.8], [0.4, 0.8], [-0.8, 0.8]], gold: [0, 0.25] },
  { base: [5.62, 20.34], along: [0.958, -0.286], face: [[0.9, 8.8], [6.2, 9], [0.4, 0.8], [-1.5, 0.8]], gold: [0.95, 1] },
  { base: [9.73, 19.79], along: [0.98, -0.199], face: [[4.8, 9.2], [10.6, 9.3], [0.1, 0.8], [-2.5, 0.8]], gold: [0.68, 1] },
  { base: [15.78, 20.32], along: [0.998, -0.069], face: [[5.8, 9.3], [9, 9.6], [-0.3, 0.8], [-1.2, 0.8]], gold: [0.93, 1] },
  { base: [18.22, 21], along: [1, -0.015], face: [[7.9, 9.4], [11, 10], [-0.3, 0.8], [-1.5, 0.8]], gold: [0.9, 1] },
];

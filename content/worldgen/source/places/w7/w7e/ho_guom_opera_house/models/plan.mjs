export const outline = [
  [18.5731, -48.9788],
  [18.8257, -9.0152],
  [24.5083, -9.1677],
  [24.4415, 49.45],
  [-24.4415, 49.45],
  [-24.3748, -9.1677],
  [-17.4814, -9.0247],
  [-17.6053, -25.8625],
  [-20.7183, -25.7243],
  [-20.6373, -49.1837],
];
export const stair = {
  xs: [-17.5, -12, -6, 0, 6, 12, 17.5],
  deckZ: 47.34,
  edgeZ: 49.45,
  toes: [0.4644, 0.2974, 0.1118, -0.0607, -0.3314, -0.6142, -0.8045],
};
/** Porch measures in model metres, fitted to street photographs with the mapped frontage as scale. */
export const porch = {
  floor: 0.76,
  back: 28.4,
  body: 24.76,
  flat: 18.39,
  head: 10.36,
  reach: 3.5,
  glazed: { x: 17, z: 40.5 },
  /** Inset from the mapped edge, underside and top of every step of the roof edge. */
  cornice: [
    [0.42, 18.39, 18.6],
    [0.28, 18.6, 18.84],
    [0.14, 18.84, 19.08],
    [0, 19.08, 19.66],
  ],
};

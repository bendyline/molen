/** Original venue podium, entry, wing and roof-garden controls from the retained OpenStreetMap and Protomaps data. */
export const hallOutline = [
  [-271.874, -140.152],
  [-256.388, -153.092],
  [-173.616, -156.976],
  [-82.083, -164.569],
  [93.715, -169.506],
  [187.748, -156.705],
  [192.265, 19.395],
  [191.464, 108.042],
  [159.792, 111.611],
  [58.982, 97.303],
  [-89.568, 80.911],
  [-161.667, 87.323],
  [-233.159, 85.697],
  [-270.741, 60.533],
];
export const entryDeck = [
  [-280.008, 157.747],
  [-244.979, 156.22],
  [-243.136, 173.915],
  [-169.843, 173.623],
  [-167.265, 109.689],
  [-199.286, 84.3],
  [-246.074, 83.7],
];
export const canopy = [
  [-235.066, 72.801],
  [-194.039, 70.799],
  [-191.177, 121.033],
  [-232.684, 123.694],
];
// Roof gardens are the OpenStreetMap landuse=grass ways 582138512 (west) and 1016020304
// (east), read on 2026-12-16 and expressed in model axes.
export const gardenBeds = [
  [
    [-254.9, -135.767],
    [-253.972, 40.352],
    [-232.777, 40.937],
    [-232.07, 70.428],
    [-195.317, 68.233],
    [-173.783, 67.838],
    [-174.828, 50.947],
    [-177.621, -1.336],
    [-179.428, -42.907],
    [-180.842, -86.576],
    [-181.455, -116.995],
    [-181.293, -138.506],
  ],
  [
    [-96.807, -133.06],
    [-91.17, 15.615],
    [-74.762, 16.413],
    [-74.551, 33.542],
    [1.129, 38.664],
    [0.101, 19.71],
    [16.329, 18.217],
    [16.488, 40.674],
    [66.029, 46.179],
    [91.066, 52.337],
    [89.472, 11.694],
    [97.344, 14.271],
    [92.573, -112.231],
    [92.106, -132.801],
  ],
];
// Generic aperture rule on the ribbon centreline (midway between the two mapped gardens):
// the glazed dome opening is 0.9 x the published 30 m dome radius at the ribbon's highest
// station (z = -111); four 12 m x 18 m openings are evenly spaced from 15 m beyond the dome
// opening to 20 m before the ribbon's south end.
export const shellApertures = [
  [-138.6, -111, 27, 27],
  [-137.01, -69, 6, 9],
  [-135.15, -20.2, 6, 9],
  [-133.3, 28.6, 6, 9],
  [-131.45, 77.4, 6, 9],
];
export const towerWings = [
  {
    bounds: [-255, -171, -187, -139],
    height: 80.5,
  },
  {
    bounds: [-89, -170, -7, -135],
    height: 64,
  },
  {
    bounds: [0, -169, 82, -135],
    height: 84.4,
  },
  {
    bounds: [92, -170, 172, -137],
    height: 99.95,
  },
];

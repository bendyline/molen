/**
 * Plan of the National Theatre in the model frame (meters, +X Danube side, +Z pond), turned from
 * OpenStreetMap way 127065014 (building) and way 469353070 (pond with the prow's notch).
 */
export const mappedPlan = [[-12.7443,10.7118],[-22.7649,10.6701],[-25.2293,-36.9641],[24.2739,-38.2135],[26.0787,10.6701],[19.3007,10.9712],[19.4192,13.7726],[23.6968,20.368],[18.8621,22.6081],[20.7452,27.2543],[21.1464,29.5203],[20.9179,31.6821],[25.9353,33.4185],[25.414,36.5669],[24.3573,39.4325],[22.7652,42.0154],[20.7219,44.5883],[17.6919,46.8685],[13.4027,48.9402],[9.5846,50.1195],[5.3353,50.3863],[0.9276,49.6566],[-2.295,48.4114],[-5.8646,46.5266],[-9.1514,44.1063],[-11.3473,41.349],[-13.5332,38.1406],[-14.6383,35.0465],[-15.3122,32.8647],[-10.329,32.0724],[-10.6701,27.0992],[-8.8395,21.9034],[-15.6216,18.3221],[-12.8886,13.1463]];

/** Rear wing: front corner east, front corner river, back corner river, back corner east. */
export const blockPlan = [
  [-22.89, 10.65],
  [26.16, 10.74],
  [24.25, -38.12],
  [-25.24, -36.9],
];
/** Circle through the mapped drum, and the radii of hall glass, columns, canopy edge and entrance. */
export const drum = { center: [5.3, 29.2], radius: 15.8 };
export const bow = { glass: 18.5, columns: 19.6, canopy: 21.6, entrance: 23.6 };

/** Sides of the pond's notch, which is the ship's plan, from the forecourt to the common tip. */
export const prowEast = [
  [-26.21, 44.22],
  [-22.82, 54.67],
  [-19.18, 62.99],
  [-14.39, 70.48],
  [2.25, 96.33],
  [5.15, 102.67],
  [7.53, 109.74],
];
export const prowRiver = [
  [24.68, 74.55],
  [22.61, 76.54],
  [13.08, 91.68],
  [9.21, 101.6],
  [7.53, 109.74],
];

/** Placed from the front and river photographs, not mapped: pylon beside the river end of the hall. */
export const pylonRiver = [
  [26.8, 45.2],
  [32.3, 36.8],
  [29.6, 35],
  [24.1, 43.4],
];
export const statueColumns = [
  [38, 47],
  [-27.4, 47],
];
/** The old theatre's sunken front, in the pond's city-side arm; its place there is approximate. */
export const oldFront = { center: [-11.5, 91], along: [-0.976, 0.218], width: 9.5, length: 13 };

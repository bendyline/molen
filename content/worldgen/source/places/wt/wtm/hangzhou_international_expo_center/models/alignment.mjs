/** Plan controls from OpenStreetMap (read 2026-12-25) and heights measured in open photographs, in model axes. */
/** Ground floor and set-back glass line behind the galleries, after ways 582242842, 582090764 and 582090766. */
export const core = [
  [-268, -156.2],
  [-254, -156.2],
  [-254, -150],
  [-181, -150],
  [-181, -166.5],
  [-102, -166.5],
  [-102, -148],
  [172.6, -151.8],
  [185, -152],
  [189.4, 102.4],
  [178.7, 101.5],
  [-99, 74.3],
  [-172.9, 83.5],
  [-193.4, 82.7],
  [-194.1, 71.1],
  [-235.1, 73.2],
  [-235.2, 54.4],
  [-265.2, 53.6],
];
/** Outer edge of the roof and gallery floors: the west and east sides stand in front of the glass. */
export const floorPlate = [
  [-275.9, -156.9],
  [-254, -157.1],
  [-254, -150.6],
  [-181.4, -150.6],
  [-181.4, -167],
  [-101.6, -167],
  [-101.6, -148.6],
  [172.6, -152.3],
  [192.1, -152.9],
  [196.8, 103.2],
  [178.7, 101.9],
  [-99, 74.7],
  [-172.9, 83.9],
  [-193.8, 83.1],
  [-194.5, 71.5],
  [-234.7, 73.6],
  [-234.8, 54.8],
  [-272.7, 53.7],
];
/** The metal-clad upper storey on the south side ends on the line of the ribbon's falling front. */
export const southBox = [
  [-172.9, 82],
  [-172.9, 87],
  [-92, 95],
  [178.7, 123.5],
  [196.8, 125.4],
  [196.8, 100.6],
  [178.7, 99.8],
  [-99, 72.6],
];
export const entryDeck = [
  [-280.008, 157.747],
  [-244.979, 156.22],
  [-243.136, 173.915],
  [-169.843, 173.623],
  [-167.265, 109.689],
  [-172.9, 82],
  [-194, 70],
  [-246.074, 70],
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
// The five openings of the ribbon are the ways 582138507 to 582138511 of OpenStreetMap relation
// 13341418: center x, center z and the two half axes of the ellipse that fits each outline.
export const shellApertures = [
  [-135.2, -108.9, 25, 26.5],
  [-134.3, -60.8, 5.6, 7],
  [-134.8, -22, 11.4, 17],
  [-117.7, 19.9, 7.6, 10.9],
  [-115.7, 44.5, 3.1, 4.1],
];
// Edge height of the ribbon at each station of its west edge, measured with a camera fitted to the
// photograph from across the river; the north end comes from the photograph of the northwest corner.
export const ribbonSection = [
  [-168, 57],
  [-156, 67.2],
  [-141, 74.6],
  [-122, 78.2],
  [-103, 77.3],
  [-85, 73.6],
  [-66, 67.6],
  [-48, 63.6],
  [-29, 64.7],
  [-11, 67.4],
  [2, 68],
  [19.5, 67.1],
  [37.5, 63.2],
  [55, 57.6],
  [70, 50.8],
  [80, 44.6],
  [86, 38.4],
  [89.3, 31],
  [90.6, 21.7],
];
// White arches under both edges: apex station and half span, measured in the same photograph for the
// west edge; the east edge repeats them.
export const arches = [
  [-141.5, 16.2],
  [-86.2, 19.2],
  [-30.7, 16.6],
  [18.9, 15.4],
];
/** Office and hotel wings: mapped rectangles x0, z0, x1, z1 and the height of the level ridge. */
export const towerWings = [
  { bounds: [-254.4, -169.2, -186.2, -138.4], height: 96 },
  { bounds: [-88.6, -169.5, -6.5, -134.6], height: 51 },
  { bounds: [0.7, -168.3, 82.4, -134.6], height: 83 },
  { bounds: [92.4, -170.2, 172.6, -137.2], height: 99.95 },
];

/** Centers of the glass slabs and terrace limits derived from OpenStreetMap at Jiangbeizui. */
// Stone deck: the six principal corners of OSM pedestrian area 964676433 (relation 12969832),
// omitting its small west-edge jogs.
export const perimeter = [
  [100.03, -79.66],
  [98.9, 131.22],
  [21.24, 179.04],
  [-80.78, 120.92],
  [-82.06, -127.89],
  [-33.47, -164.31],
];

// Eleven parallel slabs centred in equal strips across the OSM theatre outline (way 486221629),
// from north to south. Dark joints of 1.27 m part them, as read from the photographs.
export const slabCenters = [36.912, 27.744, 18.576, 9.409, 0.241, -8.927, -18.094, -27.262, -36.429, -45.597, -54.765];
export const SLAB_WIDTH = 7.9;

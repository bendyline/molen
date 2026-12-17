/** Glass folds and terrace limits derived from OpenStreetMap at Jiangbeizui. */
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

// Generic rule: eleven parallel folds centred in equal strips across the OSM theatre outline
// (way 486221629), each running between that outline's ends at the strip centre.
export const folds = [
  {
    width: 8.06,
    tips: [
      [36.912, -37.007],
      [36.912, 52.21],
    ],
    foldHeightAdjustments: [-5.8, -3.9],
  },
  {
    width: 8.68,
    tips: [
      [27.744, -72.989],
      [27.744, 83.14],
    ],
    foldHeightAdjustments: [-2.4, -1.8],
  },
  {
    width: 7.44,
    tips: [
      [18.576, -116.131],
      [18.576, 95.011],
    ],
    foldHeightAdjustments: [0.4, 0.9],
  },
  {
    width: 8.06,
    tips: [
      [9.409, -127.055],
      [9.409, 103.679],
    ],
    foldHeightAdjustments: [1.3, 1.8],
  },
  {
    width: 8.68,
    tips: [
      [0.241, -133.68],
      [0.241, 108.273],
    ],
    foldHeightAdjustments: [2.6, 3.2],
  },
  {
    width: 8.06,
    tips: [
      [-8.927, -133.619],
      [-8.927, 108.43],
    ],
    foldHeightAdjustments: [3.2, 2.4],
  },
  {
    width: 8.68,
    tips: [
      [-18.094, -133.558],
      [-18.094, 108.586],
    ],
    foldHeightAdjustments: [1.7, 1.5],
  },
  {
    width: 6.82,
    tips: [
      [-27.262, -133.496],
      [-27.262, 104.5],
    ],
    foldHeightAdjustments: [-0.4, 0.8],
  },
  {
    width: 8.06,
    tips: [
      [-36.429, -128.271],
      [-36.429, 97.363],
    ],
    foldHeightAdjustments: [-2.8, -1.8],
  },
  {
    width: 7.44,
    tips: [
      [-45.597, -74.361],
      [-45.597, 84.85],
    ],
    foldHeightAdjustments: [-4.8, -3.4],
  },
  {
    width: 9.92,
    tips: [
      [-54.765, -36.746],
      [-54.765, 51.937],
    ],
    foldHeightAdjustments: [-6.3, -4],
  },
];

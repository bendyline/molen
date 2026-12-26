/**
 * KAPSARC research centre, Riyadh. The model keeps the map's directions: +X is east, +Z is south.
 * Each roof cell is [name, rim height, ring, holes]. A ring point is [x, z, edge, coarse]: `edge` tells
 * what lies beyond the edge to the next point (1 open ground, 2 a low canopy, 0 another tall cell) and
 * `coarse` marks the points that the far level keeps. A hole point is [x, z, rise above the rim].
 * Names that start with L are the low canopies over the public court.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.78, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shaded court glazing',
    roughness: 0.3,
    metallic: 0,
  },
};

const ROOF = ['f1eee5', 'ebe8de', 'f4f2ea', 'e7e4da', 'eeebe2'].map(rgb),
  MARGIN = rgb('e8e5db'),
  SOLAR = rgb('6b7074'),
  WALL = rgb('e3e0d6'),
  LINER = rgb('d6d2c7'),
  GROOVE = rgb('45443f'),
  JOINT = rgb('77756e'),
  HOLE = rgb('24272a'),
  GLASS = rgb('4b5a5f'),
  FLOOR = rgb('8f8a78'),
  CANOPY = ['f6f4ee', 'f0eee6', 'f8f6f0'].map(rgb),
  MEMBRANE = rgb('e4e1d9'),
  STEEL = rgb('4a4c50'),
  PAVING = rgb('c3bcab');

/** Foot of the paving slab, below every open ground height found under the outline. */
const FOOT = -5;

/** The mapped outline, OpenStreetMap way 327776820, without one narrow notch. */
const OUTLINE = [
  [-104.9, 117.2],
  [-97.9, 124.6],
  [-86.1, 119.2],
  [-68.0, 94.2],
  [-58.6, 87.6],
  [-54.7, 90.3],
  [-68.8, 120.4],
  [-42.2, 137.5],
  [-17.9, 126.2],
  [10.7, 133.6],
  [45.2, 91.1],
  [60.5, 89.2],
  [81.3, 70.4],
  [87.6, 70.4],
  [88.8, 63.0],
  [92.7, 63.0],
  [94.2, 52.9],
  [115.8, 52.5],
  [114.6, 38.4],
  [126.4, 27.5],
  [136.2, 37.7],
  [149.9, 26.7],
  [148.3, 9.6],
  [135.8, -11.9],
  [131.1, -33.3],
  [114.6, -46.6],
  [109.1, -66.1],
  [90.7, -74.7],
  [84.4, -94.6],
  [64.1, -110.6],
  [51.9, -110.6],
  [31.1, -123.8],
  [17.4, -123.1],
  [-5.3, -138.3],
  [-19.4, -135.6],
  [-3.0, -107.5],
  [-13.2, -104.0],
  [-25.3, -107.5],
  [-29.6, -104.0],
  [-43.0, -108.2],
  [-45.3, -103.6],
  [-35.5, -94.6],
  [-60.6, -91.9],
  [-93.1, -88.3],
  [-85.3, -70.4],
  [-118.2, -62.2],
  [-115.1, -48.6],
  [-146.9, -42.3],
  [-141.8, -23.2],
  [-115.5, -18.5],
  [-117.1, -9.2],
  [-104.5, -7.2],
  [-104.1, -2.9],
  [-92.0, -3.3],
  [-91.2, 3.3],
  [-104.5, 6.4],
  [-123.7, 6.4],
  [-124.1, 1.8],
  [-140.6, 1.8],
  [-148.8, 5.3],
  [-148.4, 14.3],
  [-137.4, 13.9],
  [-137.4, 22.0],
  [-131.6, 20.9],
  [-130.0, 44.3],
  [-104.9, 43.5],
  [-103.3, 54.8],
  [-133.5, 79.8],
  [-132.0, 95.4],
  [-145.7, 107.1],
  [-142.5, 130.9],
];

const TABLE = [
  [
    'E1',
    21,
    [
      [134, -20.5, 0, 1],
      [123.5, -11, 0, 0],
      [101.5, -3.5, 0, 1],
      [99, 14.5, 0, 1],
      [108.5, 22.5, 0, 0],
      [109.5, 32, 0, 0],
      [114.5, 39, 1, 1],
      [126, 27.5, 1, 1],
      [136.5, 37.5, 1, 1],
      [150, 27, 1, 1],
      [148.5, 9.5, 1, 0],
      [135.5, -12, 1, 0],
    ],
    [
      [
        [124.8, 19.6, 1.3],
        [112.7, 12.8, 4.5],
        [111.9, -1.9, 1.3],
        [124.1, -3, 1.3],
      ],
    ],
  ],
  [
    'E2',
    21,
    [
      [111.5, -57, 0, 1],
      [102, -47, 0, 0],
      [79, -39.5, 0, 1],
      [86, -32.5, 0, 1],
      [71.5, -14, 0, 1],
      [75.5, -12, 0, 1],
      [101.5, -3.5, 0, 1],
      [123.5, -11, 0, 0],
      [134, -20.5, 1, 1],
      [131, -33.5, 1, 0],
      [114.5, -46.5, 1, 0],
    ],
    [
      [
        [101.1, -15.2, 1.3],
        [84.9, -19.4, 4.5],
        [90.9, -34.4, 1.3],
        [98, -36.7, 1.3],
        [96.9, -26.2, 1.3],
      ],
    ],
  ],
  [
    'E3',
    21,
    [
      [87.5, -85, 0, 1],
      [82, -77.5, 0, 0],
      [72, -74, 0, 1],
      [69.5, -66, 0, 0],
      [58.5, -52, 0, 1],
      [67, -50, 0, 0],
      [79, -39.5, 0, 1],
      [102, -47, 0, 0],
      [111.5, -57, 1, 1],
      [109, -66.5, 1, 0],
      [90.5, -74.5, 1, 0],
    ],
    [
      [
        [83.7, -51, 1.3],
        [73.2, -57.7, 4.5],
        [78.7, -67.2, 1.3],
        [81.6, -67.6, 1.3],
        [81.4, -60.2, 1.3],
      ],
    ],
  ],
  [
    'E4',
    21,
    [
      [54, -92.5, 0, 0],
      [49, -81.5, 0, 1],
      [49, -81, 0, 1],
      [72, -74, 0, 1],
      [82, -77.5, 0, 0],
      [87.5, -85, 1, 1],
      [84.5, -94.5, 1, 0],
      [66, -109.5, 1, 0],
      [54.5, -110.5, 0, 1],
    ],
    [
      [
        [74.6, -82.8, 1.3],
        [67.3, -88.5, 4.5],
        [65.4, -106.9, 1.3],
        [68.7, -106.4, 1.3],
        [72, -95.3, 1.3],
      ],
    ],
  ],
  [
    'E5',
    20.5,
    [
      [25, -97.5, 0, 1],
      [26.5, -92, 0, 0],
      [33.5, -87.5, 0, 1],
      [49, -81.5, 0, 1],
      [54, -92.5, 0, 0],
      [54.5, -110.5, 1, 1],
      [31.5, -124, 1, 0],
      [27, -123.5, 0, 1],
    ],
    [
      [
        [48.2, -89.6, 1.3],
        [42.8, -98.2, 4.5],
        [38.2, -118.3, 1.3],
        [41.3, -118.4, 1.3],
      ],
    ],
  ],
  [
    'E6',
    20,
    [
      [27, -123.5, 1, 1],
      [17, -123, 1, 0],
      [-4.5, -138, 1, 0],
      [-18.5, -136, 1, 1],
      [-5.5, -112, 0, 1],
      [-5, -114.5, 0, 0],
      [25, -97.5, 0, 1],
    ],
    [
      [
        [24.5, -103.1, 1.3],
        [17, -112.5, 4.5],
        [14.2, -126.7, 1.3],
        [16.8, -126.7, 1.3],
        [20.7, -116.4, 1.3],
      ],
    ],
  ],
  [
    'M1',
    22,
    [
      [99, 14.5, 0, 1],
      [94.5, 16.5, 0, 0],
      [74.5, 12, 0, 0],
      [67.5, 16.5, 0, 1],
      [62, 34, 0, 1],
      [71, 42.5, 2, 1],
      [77, 44.5, 2, 0],
      [86.5, 53.5, 2, 0],
      [90, 63, 1, 1],
      [93, 62.5, 1, 0],
      [94, 53, 1, 1],
      [116, 52.5, 1, 1],
      [114.5, 39, 0, 1],
      [109.5, 32, 0, 0],
      [108.5, 22.5, 0, 0],
    ],
    [
      [
        [95.7, 38.8, 1.3],
        [80.5, 26.6, 4.5],
        [81.5, 13, 1.3],
        [85.4, 15.1, 1.3],
        [94.8, 30.9, 1.3],
      ],
    ],
  ],
  [
    'Q1',
    20,
    [
      [75.5, -12, 0, 1],
      [72, -10.5, 0, 0],
      [71, 4.5, 0, 0],
      [67, 7.5, 0, 1],
      [67.5, 16.5, 0, 1],
      [74.5, 12, 0, 0],
      [94.5, 16.5, 0, 0],
      [99, 14.5, 0, 1],
      [101.5, -3.5, 0, 1],
    ],
    [
      [
        [99, 15.1, 1.3],
        [81.2, 6.8, 4.5],
        [79, -4.4, 1.3],
        [86, -5.4, 1.3],
        [91, -0.1, 1.3],
        [100.2, -2.7, 1.3],
        [99, 8, 1.3],
      ],
    ],
  ],
  [
    'M2',
    21,
    [
      [35, -16.5, 2, 1],
      [37, -10, 2, 0],
      [34.5, -5, 2, 0],
      [37, -3.5, 0, 1],
      [48.5, 1.5, 0, 1],
      [67, 7.5, 0, 1],
      [71, 4.5, 0, 0],
      [72, -10.5, 0, 0],
      [75.5, -12, 0, 1],
      [71.5, -14, 0, 1],
      [54, -20.5, 0, 0],
      [35, -17.5, 2, 1],
    ],
    [
      [
        [73, 4.5, 1.3],
        [50.6, -11.4, 4.5],
        [55.9, -20.4, 1.3],
        [58.9, -18.9, 1.3],
        [65.6, -13.5, 1.3],
        [74.4, -13.5, 1.3],
      ],
    ],
  ],
  [
    'M3',
    21,
    [
      [57, -51, 0, 1],
      [44.5, -31, 0, 0],
      [32.5, -27, 2, 1],
      [35, -17.5, 0, 1],
      [54, -20.5, 0, 0],
      [71.5, -14, 0, 1],
      [86, -32.5, 0, 1],
      [79, -39.5, 0, 1],
      [67, -50, 0, 0],
      [58.5, -52, 0, 1],
    ],
    [
      [
        [75.7, -19.3, 1.3],
        [53.9, -29.6, 4.5],
        [62.4, -44.3, 1.3],
        [65.7, -44.2, 1.3],
        [69.7, -37.5, 1.3],
      ],
    ],
  ],
  [
    'M4',
    19.5,
    [
      [36.5, -53, 0, 1],
      [26.5, -51, 2, 1],
      [26, -49.5, 2, 1],
      [27.5, -42.5, 2, 0],
      [23.5, -38.5, 2, 0],
      [25.5, -34.5, 2, 1],
      [32.5, -27, 0, 1],
      [44.5, -31, 0, 0],
      [57, -51, 0, 1],
      [42.5, -54.5, 0, 0],
    ],
    [
      [
        [46.1, -34.7, 1.3],
        [39.9, -42.2, 4.5],
        [47.1, -51.6, 1.3],
        [48.5, -50.8, 1.3],
        [45.1, -42.7, 1.3],
      ],
    ],
  ],
  [
    'M5',
    20,
    [
      [49.5, -72, 0, 0],
      [36.5, -58, 0, 0],
      [36.5, -53, 0, 1],
      [42.5, -54.5, 0, 0],
      [57, -51, 0, 1],
      [58.5, -52, 0, 1],
      [69.5, -66, 0, 0],
      [72, -74, 0, 1],
      [49, -81, 0, 1],
    ],
    [
      [
        [59.5, -56.4, 1.3],
        [50.5, -61.5, 4.5],
        [54.8, -72.2, 1.3],
        [56.8, -72.5, 1.3],
        [58.5, -68.3, 1.3],
      ],
    ],
  ],
  [
    'M6',
    19,
    [
      [32.5, -81.5, 0, 0],
      [20.5, -65.5, 0, 0],
      [21.5, -61.5, 2, 1],
      [26, -59, 2, 0],
      [26.5, -51, 0, 1],
      [36.5, -53, 0, 1],
      [36.5, -58, 0, 0],
      [49.5, -72, 0, 0],
      [49, -81, 0, 1],
      [49, -81.5, 0, 1],
      [33.5, -87.5, 0, 1],
    ],
    [
      [
        [40.5, -63.2, 1.3],
        [33.7, -69.1, 4.5],
        [35.9, -80.2, 1.3],
        [37.8, -79.5, 1.3],
        [36.6, -70.6, 1.3],
      ],
    ],
  ],
  [
    'M7',
    19,
    [
      [-3, -107.5, 1, 0],
      [-6.5, -106, 2, 1],
      [-8, -101.5, 2, 1],
      [-5, -93, 2, 1],
      [-2.5, -77, 2, 1],
      [2.5, -71.5, 2, 1],
      [9, -65, 2, 0],
      [21.5, -61.5, 0, 1],
      [20.5, -65.5, 0, 0],
      [32.5, -81.5, 0, 0],
      [33.5, -87.5, 0, 1],
      [26.5, -92, 0, 0],
      [25, -97.5, 0, 1],
      [-5, -114.5, 0, 0],
      [-5.5, -112, 1, 1],
    ],
    [
      [
        [24.8, -73.1, 1.3],
        [14.1, -83, 4.5],
        [10.4, -100.3, 1.3],
        [16, -93.9, 1.3],
        [27.6, -86.5, 1.3],
        [21.3, -81.8, 1.3],
      ],
    ],
  ],
  [
    'S0',
    25,
    [
      [1, 46.5, 2, 1],
      [-8, 52, 2, 1],
      [-12, 57, 2, 1],
      [-28, 75, 2, 1],
      [-33, 84.5, 2, 0],
      [-41, 89.5, 2, 1],
      [-49, 101.5, 2, 0],
      [-62, 106, 1, 1],
      [-69, 120.5, 1, 1],
      [-43.5, 137, 1, 1],
      [-20, 127, 0, 1],
      [-12, 108, 0, 1],
      [-17.5, 91.5, 0, 1],
      [8.5, 46.5, 0, 1],
    ],
    [
      [
        [-31.1, 97.6, 4.5],
        [-6.3, 58.9, 1.3],
        [5.6, 54.6, 1.3],
        [-14.4, 90, 1.3],
      ],
    ],
  ],
  [
    'S1',
    23,
    [
      [20, 40, 0, 1],
      [14.5, 45.5, 0, 0],
      [8.5, 46.5, 0, 1],
      [-17.5, 91.5, 0, 1],
      [-12, 108, 0, 1],
      [-20, 127, 1, 1],
      [11, 133.5, 1, 1],
      [31, 108.5, 0, 1],
      [30.5, 91.5, 0, 0],
      [22, 82.5, 0, 1],
      [29.5, 61, 0, 0],
      [29.5, 49.5, 0, 1],
    ],
    [
      [
        [1.9, 88.1, 4.5],
        [33, 47.9, 1.3],
        [30, 60.7, 1.3],
        [29.9, 72.2, 1.3],
      ],
    ],
  ],
  [
    'S2',
    22,
    [
      [62, 34, 0, 1],
      [57, 35, 0, 0],
      [37.5, 53, 0, 1],
      [29.5, 49.5, 0, 1],
      [29.5, 61, 0, 0],
      [22, 82.5, 0, 1],
      [30.5, 91.5, 0, 0],
      [31, 108.5, 1, 1],
      [45, 91, 1, 1],
      [60, 89, 2, 1],
      [53, 85.5, 2, 1],
      [68.5, 73, 2, 1],
      [70.5, 45, 2, 0],
      [67.5, 42, 2, 0],
      [71, 42.5, 0, 1],
    ],
    [
      [
        [33.3, 76.1, 4.5],
        [44, 55.1, 1.3],
        [41.1, 61.1, 1.3],
        [41.2, 72.7, 1.3],
        [31.2, 76, 1.3],
      ],
    ],
  ],
  [
    'S3',
    21,
    [
      [20, 40, 0, 1],
      [29.5, 49.5, 0, 1],
      [37.5, 53, 0, 1],
      [57, 35, 0, 0],
      [62, 34, 0, 1],
      [67.5, 16.5, 0, 1],
      [67, 7.5, 0, 1],
      [48.5, 1.5, 0, 1],
    ],
    [
      [
        [36.3, 34.4, 4.5],
        [48, 11.7, 1.3],
        [50.4, 13.1, 1.3],
        [43.1, 28.9, 1.3],
      ],
    ],
  ],
  [
    'S4',
    19,
    [
      [37, -3.5, 2, 1],
      [21, 6.5, 2, 1],
      [1, 25, 2, 1],
      [1, 25.5, 2, 1],
      [-8.5, 37, 2, 1],
      [1, 46.5, 0, 1],
      [8.5, 46.5, 0, 1],
      [14.5, 45.5, 0, 0],
      [20, 40, 0, 1],
      [48.5, 1.5, 0, 1],
    ],
    [
      [
        [17.9, 32.6, 1.3],
        [9.1, 31.8, 4.5],
        [24.3, 17.3, 1.3],
        [23.2, 22, 1.3],
      ],
    ],
  ],
  [
    'W1',
    20,
    [
      [-50.5, 70, 0, 1],
      [-66, 62.5, 0, 1],
      [-100.5, 82.5, 0, 1],
      [-125, 73, 1, 1],
      [-133.5, 79.5, 1, 0],
      [-132, 95.5, 1, 0],
      [-145.5, 106.5, 1, 1],
      [-142.5, 131, 1, 1],
      [-106.5, 117.5, 1, 0],
      [-102.5, 119.5, 2, 1],
      [-79, 107.5, 2, 1],
      [-82, 96, 2, 0],
      [-77, 93, 2, 1],
      [-56, 76.5, 2, 1],
    ],
    [],
  ],
  [
    'W2',
    18,
    [
      [-29, 28, 2, 0],
      [-38.5, 33, 2, 0],
      [-51.5, 29, 2, 0],
      [-61.5, 33.5, 2, 1],
      [-79.5, 42, 2, 0],
      [-95, 55, 2, 1],
      [-101, 47.5, 0, 1],
      [-104, 49, 1, 1],
      [-103.5, 55, 1, 0],
      [-125, 73, 0, 1],
      [-100.5, 82.5, 0, 1],
      [-66, 62.5, 0, 1],
      [-50.5, 70, 2, 1],
      [-40.5, 62.5, 2, 1],
      [-27, 49, 2, 1],
      [-19, 39.5, 2, 1],
      [-14, 30.5, 2, 0],
      [-20.5, 25, 2, 1],
      [-30.5, 24.5, 2, 1],
    ],
    [
      [
        [-49.1, 53.3, 4.5],
        [-33.8, 36.4, 1.3],
        [-29.8, 35.3, 1.3],
        [-40, 47.3, 1.3],
      ],
    ],
  ],
  [
    'C1',
    15,
    [
      [-78.5, -0.5, 2, 1],
      [-91, 3, 1, 1],
      [-103, 6, 2, 1],
      [-118, 16, 2, 1],
      [-117.5, 32.5, 2, 1],
      [-126.5, 28, 2, 1],
      [-131, 27.5, 1, 1],
      [-130, 44.5, 1, 1],
      [-105, 43.5, 1, 0],
      [-104, 49, 0, 1],
      [-101, 47.5, 2, 1],
      [-102, 38, 2, 1],
      [-63, 28, 0, 1],
      [-60.5, 9, 0, 1],
      [-76, 3.5, 0, 0],
    ],
    [
      [
        [-86.7, 16.5, 4.5],
        [-80.6, 10.6, 1.3],
        [-72.4, 13.3, 1.3],
        [-74.9, 17.5, 1.3],
      ],
    ],
  ],
  [
    'C2',
    15,
    [
      [-34.5, 1, 0, 1],
      [-60.5, 9, 0, 1],
      [-63, 28, 2, 1],
      [-53, 28, 2, 0],
      [-32, 20, 2, 1],
      [-27, 17, 2, 1],
      [-21.5, 6, 0, 1],
    ],
    [
      [
        [-47, 12.6, 4.5],
        [-43.4, 5.8, 1.3],
        [-35.5, 6.2, 1.3],
        [-42.2, 11.7, 1.3],
      ],
    ],
  ],
  [
    'C3',
    15,
    [
      [-40, -14, 0, 1],
      [-77, -9, 2, 1],
      [-78.5, -0.5, 0, 1],
      [-76, 3.5, 0, 0],
      [-60.5, 9, 0, 1],
      [-34.5, 1, 0, 1],
      [-27.5, -13.5, 2, 1],
    ],
    [
      [
        [-61.2, -1.8, 4.5],
        [-66, -6.1, 1.3],
        [-50.9, -8.4, 1.3],
        [-42.6, -6.1, 1.3],
        [-45.7, -2.2, 1.3],
      ],
    ],
  ],
  [
    'C4',
    15,
    [
      [-14, -19, 2, 1],
      [-23.5, -15.5, 2, 1],
      [-27.5, -13.5, 0, 1],
      [-34.5, 1, 0, 1],
      [-21.5, 6, 2, 1],
      [-9, 1, 2, 1],
      [-1, -2.5, 2, 1],
      [2.5, -4.5, 2, 0],
      [4, -14, 2, 1],
      [2.5, -16.5, 2, 1],
      [2, -16.5, 2, 1],
    ],
    [
      [
        [-19.6, -6.8, 4.5],
        [-20.4, -10.5, 1.3],
        [-7.6, -12.8, 1.3],
        [-6.8, -7.9, 1.3],
      ],
    ],
  ],
  [
    'N1',
    18,
    [
      [-75, -39.5, 0, 1],
      [-97.5, -22.5, 2, 1],
      [-86, -11.5, 2, 0],
      [-77, -9, 0, 1],
      [-40, -14, 2, 1],
      [-34, -27, 0, 1],
      [-43.5, -32, 0, 0],
    ],
    [
      [
        [-64.4, -25.4, 1.3],
        [-80.3, -29, 4.5],
        [-73.5, -35.1, 1.3],
        [-64.2, -37.4, 1.3],
      ],
    ],
  ],
  [
    'N2',
    19,
    [
      [-24.5, -65.5, 0, 1],
      [-56.5, -58.5, 0, 1],
      [-75, -39.5, 0, 1],
      [-43.5, -32, 0, 0],
      [-34, -27, 2, 1],
      [-30, -28, 2, 1],
      [-8.5, -37.5, 2, 1],
      [-10.5, -47, 2, 1],
      [-14, -57, 2, 0],
      [-22, -64, 2, 1],
    ],
    [
      [
        [-29.4, -43, 1.3],
        [-57.9, -45, 4.5],
        [-50.6, -52.7, 1.3],
        [-35.7, -55, 1.3],
      ],
    ],
  ],
  [
    'N3',
    19,
    [
      [-39, -90.5, 1, 0],
      [-61.5, -92, 1, 0],
      [-86.5, -89, 0, 1],
      [-77, -76.5, 0, 0],
      [-77, -63.5, 0, 1],
      [-56.5, -58.5, 0, 1],
      [-24.5, -65.5, 2, 1],
      [-19.5, -84, 2, 1],
      [-32, -93, 2, 1],
      [-35.5, -95, 1, 1],
    ],
    [
      [
        [-43.4, -74.2, 1.3],
        [-59.4, -79.2, 4.5],
        [-54.9, -87.9, 1.3],
        [-42.8, -90.4, 1.3],
        [-38, -82.4, 1.3],
      ],
    ],
  ],
  [
    'N4',
    18,
    [
      [-86.5, -89, 1, 1],
      [-93, -87.5, 1, 1],
      [-86, -70, 1, 1],
      [-118, -62.5, 1, 1],
      [-115, -48.5, 1, 1],
      [-147, -42.5, 1, 1],
      [-142, -23, 1, 1],
      [-115.5, -18.5, 2, 1],
      [-104.5, -25, 2, 0],
      [-97.5, -22.5, 0, 1],
      [-75, -39.5, 0, 1],
      [-56.5, -58.5, 0, 1],
      [-77, -63.5, 0, 1],
      [-77, -76.5, 0, 0],
    ],
    [
      [
        [-89.5, -37.9, 1.3],
        [-95.6, -42.8, 4.5],
        [-101.5, -45.3, 1.3],
        [-94.3, -43.2, 1.3],
      ],
      [
        [-79.4, -58.8, 1.3],
        [-89.3, -61.4, 4.5],
        [-82.5, -70.8, 1.3],
        [-70.5, -69.9, 1.3],
      ],
    ],
  ],
  [
    'L0',
    12.5,
    [
      [-77, 93, 2, 1],
      [-82, 96, 2, 0],
      [-79, 107.5, 2, 1],
      [-102.5, 119.5, 1, 1],
      [-97, 124.5, 1, 0],
      [-86, 119.5, 1, 1],
      [-71, 98, 2, 1],
    ],
    [],
  ],
  [
    'L1',
    12.5,
    [
      [-56, 76.5, 2, 1],
      [-77, 93, 2, 1],
      [-71, 98, 1, 1],
      [-59, 87.5, 1, 0],
      [-55.5, 89.5, 1, 1],
      [-62, 106, 2, 1],
      [-49, 101.5, 2, 0],
      [-41, 89.5, 2, 1],
    ],
    [],
  ],
  [
    'L2',
    12.5,
    [
      [-40.5, 62.5, 2, 1],
      [-50.5, 70, 2, 1],
      [-56, 76.5, 2, 1],
      [-41, 89.5, 2, 1],
      [-33, 84.5, 2, 0],
      [-28, 75, 2, 1],
    ],
    [],
  ],
  [
    'L3',
    12.5,
    [
      [-27, 49, 2, 1],
      [-40.5, 62.5, 2, 1],
      [-28, 75, 2, 1],
      [-12, 57, 2, 1],
    ],
    [],
  ],
  [
    'L4',
    12.5,
    [
      [-19, 39.5, 2, 1],
      [-27, 49, 2, 1],
      [-12, 57, 2, 1],
      [-8, 52, 2, 1],
    ],
    [],
  ],
  [
    'L5',
    12.5,
    [
      [-14, 30.5, 2, 0],
      [-19, 39.5, 2, 1],
      [-8, 52, 2, 1],
      [1, 46.5, 2, 1],
      [-8.5, 37, 2, 1],
      [1, 25.5, 2, 1],
      [-20.5, 25, 2, 1],
    ],
    [],
  ],
  [
    'L6',
    12.5,
    [
      [-5.5, 13, 2, 1],
      [-27, 17, 2, 1],
      [-32, 20, 2, 1],
      [-30.5, 24.5, 2, 1],
      [-20.5, 25, 2, 1],
      [1, 25.5, 2, 1],
      [1, 25, 2, 1],
      [-5, 13.5, 2, 1],
    ],
    [],
  ],
  [
    'L7',
    12.5,
    [
      [-9, 1, 2, 1],
      [-21.5, 6, 2, 1],
      [-27, 17, 2, 1],
      [-5.5, 13, 2, 1],
    ],
    [],
  ],
  [
    'L8',
    12.5,
    [
      [-32, 20, 2, 1],
      [-53, 28, 2, 0],
      [-63, 28, 2, 1],
      [-61.5, 33.5, 2, 1],
      [-51.5, 29, 2, 0],
      [-38.5, 33, 2, 0],
      [-29, 28, 2, 0],
      [-30.5, 24.5, 2, 1],
    ],
    [],
  ],
  [
    'L9',
    12.5,
    [
      [-63, 28, 2, 1],
      [-102, 38, 2, 1],
      [-101, 47.5, 2, 1],
      [-95, 55, 2, 1],
      [-79.5, 42, 2, 0],
      [-61.5, 33.5, 2, 1],
    ],
    [],
  ],
  [
    'L10',
    12.5,
    [
      [-5, 13.5, 2, 1],
      [1, 25, 2, 1],
      [21, 6.5, 2, 1],
      [10.5, 1.5, 2, 1],
    ],
    [],
  ],
  [
    'L11',
    12.5,
    [
      [-1, -2.5, 2, 1],
      [-9, 1, 2, 1],
      [-5.5, 13, 2, 1],
      [-5, 13.5, 2, 1],
      [10.5, 1.5, 2, 1],
      [8.5, -1, 2, 1],
    ],
    [],
  ],
  [
    'L12',
    12.5,
    [
      [2.5, -4.5, 2, 0],
      [-1, -2.5, 2, 1],
      [8.5, -1, 2, 1],
      [10, -10, 2, 1],
      [4, -14, 2, 1],
    ],
    [],
  ],
  [
    'L13',
    12.5,
    [
      [-7, -25.5, 2, 1],
      [-14, -19, 2, 1],
      [2, -16.5, 2, 1],
    ],
    [],
  ],
  [
    'L14',
    12.5,
    [
      [-8.5, -37.5, 2, 1],
      [-30, -28, 2, 1],
      [-23.5, -15.5, 2, 1],
      [-14, -19, 2, 1],
      [-7, -25.5, 2, 1],
      [-6.5, -35, 2, 1],
    ],
    [],
  ],
  [
    'L15',
    12.5,
    [
      [-30, -28, 2, 1],
      [-34, -27, 2, 1],
      [-40, -14, 2, 1],
      [-27.5, -13.5, 2, 1],
      [-23.5, -15.5, 2, 1],
    ],
    [],
  ],
  [
    'L16',
    12.5,
    [
      [-103, 6, 1, 1],
      [-118.5, 6.5, 2, 1],
      [-126.5, 28, 2, 1],
      [-117.5, 32.5, 2, 1],
      [-118, 16, 2, 1],
    ],
    [],
  ],
  [
    'L17',
    12.5,
    [
      [-118.5, 6.5, 1, 1],
      [-123.5, 6.5, 1, 0],
      [-124, 2, 1, 0],
      [-141.5, 2, 1, 0],
      [-149, 5.5, 1, 1],
      [-148.5, 14, 1, 0],
      [-137.5, 14, 1, 0],
      [-137.5, 22, 1, 0],
      [-131.5, 21, 1, 0],
      [-131, 27.5, 2, 1],
      [-126.5, 28, 2, 1],
    ],
    [],
  ],
  [
    'L18',
    12.5,
    [
      [-97.5, -22.5, 2, 1],
      [-104.5, -25, 2, 0],
      [-115.5, -18.5, 1, 1],
      [-117, -9, 1, 1],
      [-105, -7.5, 1, 0],
      [-104, -3, 1, 0],
      [-92, -3.5, 1, 0],
      [-91, 3, 2, 1],
      [-78.5, -0.5, 2, 1],
      [-77, -9, 2, 1],
      [-86, -11.5, 2, 0],
    ],
    [],
  ],
  [
    'L19',
    12.5,
    [
      [35, -16.5, 2, 1],
      [10, -10, 2, 1],
      [8.5, -1, 2, 1],
      [10.5, 1.5, 2, 1],
      [21, 6.5, 2, 1],
      [37, -3.5, 2, 1],
      [34.5, -5, 2, 0],
      [37, -10, 2, 0],
    ],
    [],
  ],
  [
    'L20',
    12.5,
    [
      [15.5, -31.5, 2, 1],
      [2.5, -16.5, 2, 1],
      [4, -14, 2, 1],
      [10, -10, 2, 1],
      [35, -16.5, 2, 1],
      [35, -17.5, 2, 1],
      [32.5, -27, 2, 1],
      [25.5, -34.5, 2, 1],
    ],
    [],
  ],
  [
    'L21',
    12.5,
    [
      [-7, -25.5, 2, 1],
      [2, -16.5, 2, 1],
      [2.5, -16.5, 2, 1],
      [15.5, -31.5, 2, 1],
      [-6.5, -35, 2, 1],
    ],
    [],
  ],
  [
    'L22',
    12.5,
    [
      [26, -49.5, 2, 1],
      [-10.5, -47, 2, 1],
      [-8.5, -37.5, 2, 1],
      [-6.5, -35, 2, 1],
      [15.5, -31.5, 2, 1],
      [25.5, -34.5, 2, 1],
      [23.5, -38.5, 2, 0],
      [27.5, -42.5, 2, 0],
    ],
    [],
  ],
  [
    'L23',
    12.5,
    [
      [-10.5, -47, 2, 1],
      [26, -49.5, 2, 1],
      [26.5, -51, 2, 1],
      [26, -59, 2, 0],
      [21.5, -61.5, 2, 1],
      [9, -65, 2, 0],
      [2.5, -71.5, 2, 1],
    ],
    [],
  ],
  [
    'L24',
    12.5,
    [
      [-2.5, -77, 2, 1],
      [-22, -64, 2, 1],
      [-14, -57, 2, 0],
      [-10.5, -47, 2, 1],
      [2.5, -71.5, 2, 1],
    ],
    [],
  ],
  [
    'L25',
    12.5,
    [
      [-5, -93, 2, 1],
      [-19.5, -84, 2, 1],
      [-24.5, -65.5, 2, 1],
      [-22, -64, 2, 1],
      [-2.5, -77, 2, 1],
    ],
    [],
  ],
  [
    'L26',
    12.5,
    [
      [-8, -101.5, 2, 1],
      [-18.5, -100.5, 2, 1],
      [-32, -93, 2, 1],
      [-19.5, -84, 2, 1],
      [-5, -93, 2, 1],
    ],
    [],
  ],
  [
    'L27',
    12.5,
    [
      [-28.5, -104.5, 1, 1],
      [-43.5, -107.5, 1, 1],
      [-45, -103, 1, 0],
      [-35.5, -95, 2, 1],
      [-32, -93, 2, 1],
      [-18.5, -100.5, 2, 1],
    ],
    [],
  ],
  [
    'L28',
    12.5,
    [
      [-6.5, -106, 1, 1],
      [-14, -104, 1, 0],
      [-25.5, -107.5, 1, 0],
      [-28.5, -104.5, 2, 1],
      [-18.5, -100.5, 2, 1],
      [-8, -101.5, 2, 1],
    ],
    [],
  ],
  [
    'L30',
    12.5,
    [
      [71, 42.5, 2, 1],
      [67.5, 42, 2, 0],
      [70.5, 45, 2, 0],
      [68.5, 73, 2, 1],
      [53, 85.5, 2, 1],
      [60, 89, 1, 1],
      [81, 70.5, 1, 0],
      [87.5, 70.5, 1, 0],
      [90, 63, 2, 1],
      [86.5, 53.5, 2, 0],
      [77, 44.5, 2, 0],
    ],
    [],
  ],
];

/** How far the upper rim stands back from the lower edge over open ground. */
const SETBACK = {
  W1: 12,
  W2: 12,
  N4: 15,
  C1: 9,
  S0: 9,
  S1: 9,
  S2: 8,
  M1: 6,
  E1: 7,
  E2: 9,
  E3: 7,
  E4: 5,
  E5: 3,
  E6: 4,
  N3: 4,
};
const COURT = [7, 10];

const cells = TABLE.map(([name, h, ring, holes], index) => {
  const low = name[0] === 'L',
    n = ring.length;
  const cx = ring.reduce((s, p) => s + p[0], 0) / n,
    cz = ring.reduce((s, p) => s + p[1], 0) / n;
  const reach = Math.hypot(cx - COURT[0], cz - COURT[1]) || 1,
    slope = low ? 0 : name[0] === 'S' ? 0.07 : 0.035;
  /** Tall roofs rise a little away from the court. */
  const lift = (x, z) =>
    (slope * ((x - cx) * (cx - COURT[0]) + (z - cz) * (cz - COURT[1]))) / reach;
  // Seen from the ground, the points of the light courts stand about 6 m above the rims.
  const high = holes.map((hole) => hole.map(([x, z, rise]) => [x, z, rise * 1.3]));
  return { name, index, low, ring, holes: high, h, cx, cz, rim: (x, z) => h + lift(x, z) };
});

const area2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** True when two sides of a ring cut each other. */
function crosses(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [pts[i], pts[i + 1], pts[j], pts[(j + 1) % n]];
      if (area2(a, b, c) * area2(a, b, d) < 0 && area2(c, d, a) * area2(c, d, b) < 0) return true;
    }
  return false;
}

/** Move every edge i of a ring inward by d[i]; edges that would turn round move less. */
function inset(ring, d) {
  const n = ring.length,
    dist = d.slice();
  for (let pass = 0; pass < 14; pass++) {
    const line = ring.map((a, i) => {
      const b = ring[(i + 1) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        ux = (b[0] - a[0]) / l,
        uz = (b[1] - a[1]) / l;
      return [a[0] + uz * dist[i], a[1] - ux * dist[i], ux, uz];
    });
    const pts = ring.map((_, i) => {
      const a = line[(i + n - 1) % n],
        b = line[i],
        det = a[2] * b[3] - a[3] * b[2];
      if (Math.abs(det) < 0.2) return [b[0], b[1]];
      const t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / det;
      return [a[0] + a[2] * t, a[1] + a[3] * t];
    });
    let bad = false;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = ring[i],
        b = ring[j],
        run = (pts[j][0] - pts[i][0]) * (b[0] - a[0]) + (pts[j][1] - pts[i][1]) * (b[1] - a[1]);
      if (run > 0.15 * ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)) continue;
      bad = true;
      for (const k of [(i + n - 1) % n, i, j]) dist[k] *= 0.75;
    }
    if (!bad && crosses(pts)) {
      bad = true;
      for (let k = 0; k < n; k++) dist[k] *= 0.6;
    }
    if (!bad) return pts;
  }
  const cx = ring.reduce((s, p) => s + p[0], 0) / n,
    cz = ring.reduce((s, p) => s + p[1], 0) / n;
  return ring.map((p) => [p[0] + (cx - p[0]) * 0.08, p[1] + (cz - p[1]) * 0.08]);
}

/** Triangles of a ring with holes, with long thin faces turned into even ones. */
function facets(ring, holes) {
  const pts = [...ring, ...holes.flat()],
    starts = [];
  let at = ring.length;
  for (const hole of holes) {
    starts.push(at);
    at += hole.length;
  }
  const flat = earcut(pts.flat(), starts, 2),
    faces = [];
  for (let i = 0; i < flat.length; i += 3) faces.push([flat[i], flat[i + 1], flat[i + 2]]);
  const fixed = new Set();
  const loop = (from, n) => {
    for (let i = 0; i < n; i++) {
      const a = from + i,
        b = from + ((i + 1) % n);
      fixed.add(`${Math.min(a, b)}_${Math.max(a, b)}`);
    }
  };
  loop(0, ring.length);
  holes.forEach((hole, i) => loop(starts[i], hole.length));
  const d2 = (a, b) => (pts[a][0] - pts[b][0]) ** 2 + (pts[a][1] - pts[b][1]) ** 2;
  for (let pass = 0; pass < 8; pass++) {
    let turned = false;
    for (let i = 0; i < faces.length; i++)
      for (let j = i + 1; j < faces.length; j++) {
        const both = faces[i].filter((p) => faces[j].includes(p));
        if (both.length !== 2) continue;
        const [a, b] = both,
          c = faces[i].find((p) => !both.includes(p)),
          d = faces[j].find((p) => !both.includes(p));
        if (fixed.has(`${Math.min(a, b)}_${Math.max(a, b)}`) || d2(c, d) >= d2(a, b) * 0.98)
          continue;
        const s1 = area2(pts[c], pts[d], pts[a]),
          s2 = area2(pts[c], pts[d], pts[b]);
        if (s1 * s2 >= -1e-3) continue;
        faces[i] = [c, d, a];
        faces[j] = [c, d, b];
        turned = true;
      }
    if (!turned) break;
  }
  return { pts, faces };
}

/** A face that looks up. Corners are [x, y, z]. */
function up(out, slot, a, b, c, color) {
  const turn = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (turn > 0) tri(out, slot, a, c, b, color);
  else tri(out, slot, a, b, c, color);
}
const at = (p, y) => [p[0], y, p[1]];
/** Band between two rings with the same number of points; `y0`, `y1` give the heights. */
function band(out, slot, a, y0, b, y1, color, only = () => true) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    if (!only(i)) continue;
    tri(out, slot, at(a[i], y0(i)), at(a[j], y0(j)), at(b[j], y1(j)), color);
    tri(out, slot, at(a[i], y0(i)), at(b[j], y1(j)), at(b[i], y1(i)), color);
  }
}
/** Holes run clockwise seen from above, so that their walls face the opening. */
const holeRing = (hole) => {
  const ring = outwardRing(hole);
  return ring.reverse();
};
const pull = (hole, t) => {
  const x = hole.reduce((s, p) => s + p[0], 0) / hole.length,
    z = hole.reduce((s, p) => s + p[1], 0) / hole.length;
  return hole.map((p) => [x + (p[0] - x) * t, z + (p[1] - z) * t, ...p.slice(2)]);
};
const within = (p, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (
      a[1] > p[1] !== b[1] > p[1] &&
      p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      hit = !hit;
  }
  return hit;
};

/** Dark openings of one wall panel, as polygons in panel coordinates from 0 to 1. */
const CUTS = [
  [
    [
      [0.08, 0.36],
      [0.62, 0.1],
      [0.92, 0.5],
      [0.34, 0.92],
    ],
    [
      [0.07, 0.07],
      [0.42, 0.07],
      [0.08, 0.24],
    ],
    [
      [0.93, 0.66],
      [0.93, 0.93],
      [0.56, 0.92],
    ],
  ],
  [
    [
      [0.08, 0.08],
      [0.92, 0.08],
      [0.16, 0.62],
    ],
    [
      [0.93, 0.2],
      [0.92, 0.92],
      [0.4, 0.56],
    ],
    [
      [0.08, 0.72],
      [0.3, 0.62],
      [0.62, 0.92],
    ],
  ],
  [
    [
      [0.08, 0.88],
      [0.52, 0.12],
      [0.88, 0.6],
    ],
    [
      [0.62, 0.08],
      [0.93, 0.08],
      [0.93, 0.46],
    ],
  ],
  [
    [
      [0.08, 0.1],
      [0.5, 0.18],
      [0.62, 0.62],
      [0.14, 0.82],
    ],
    [
      [0.62, 0.08],
      [0.93, 0.08],
      [0.74, 0.52],
    ],
    [
      [0.3, 0.92],
      [0.92, 0.62],
      [0.92, 0.92],
    ],
  ],
];
const chanceOf = (seed) => (k) => Math.abs(Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453) % 1;
const PANEL = [2.9, 2.6];

/**
 * Slanted panels of a leaning wall: joints, and patches of panels cut into dark triangles.
 * The wall runs from its foot a-b up to c (above b) and d (above a), drawn as two triangles.
 */
function panels(out, a, b, c, d, seed, detail) {
  const len = Math.hypot(c[0] - d[0], c[2] - d[2]),
    tallness = (c[1] + d[1]) / 2 - a[1];
  if (len < 3 || tallness < 4) return;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const out1 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    size = Math.hypot(...out1);
  /** Point of the wall at s along it and t up it, lifted off its face. */
  const P = (s, q, lift) => {
    const y = q / tallness,
      k = s / len;
    const [m, n] = k >= y ? [k - y, y] : [y - k, k],
      e = k >= y ? u : w;
    return [0, 1, 2].map((i) => a[i] + e[i] * m + v[i] * n + (out1[i] / size) * lift);
  };
  const poly = (points, lift, color) => {
    const ring = points.map(([s, q]) => P(s, q, lift));
    for (let i = 1; i + 1 < ring.length; i++)
      tri(out, 'glass', ring[0], ring[i], ring[i + 1], color);
  };
  const chance = chanceOf(seed),
    cols = Math.max(1, Math.round(len / PANEL[0])),
    wide = len / cols,
    slope = 0.28,
    row = (j, s) => (j - 1 + chance(1)) * PANEL[1] + slope * (s - len / 2);
  const rows = Math.ceil((tallness + slope * len) / PANEL[1]) + 2;
  if (detail > 1) {
    for (let i = 1; i < cols; i++) {
      const s = i * wide;
      poly(
        [
          [s - 0.03, 0.1],
          [s + 0.03, 0.1],
          [s + 0.03, tallness],
          [s - 0.03, tallness],
        ],
        0.03,
        JOINT,
      );
    }
    for (let j = -Math.ceil((slope * len) / 2 / PANEL[1]); j < rows; j++) {
      // One row line, cut off at the foot and at the dark band.
      let from = 0,
        to = len;
      const at0 = row(j, 0);
      if (at0 < 0.1) from = Math.max(from, (0.1 - at0) / slope);
      if (at0 + slope * len > tallness) to = Math.min(to, (tallness - at0) / slope);
      if (to - from < 1) continue;
      const y0 = row(j, from),
        y1 = row(j, to);
      poly(
        [
          [from, y0 - 0.03],
          [to, y1 - 0.03],
          [to, y1 + 0.03],
          [from, y0 + 0.03],
        ],
        0.03,
        JOINT,
      );
    }
  }
  for (let i = 0; i < cols; i++)
    for (let j = -Math.ceil((slope * len) / 2 / PANEL[1]); j < rows; j++) {
      const s = i * wide,
        k = i * 31 + j * 7 + 300;
      const y = row(j, s);
      if (y < 0.5 || y + slope * wide + PANEL[1] > tallness - 2.2) continue;
      const patch = 0.62 + 0.38 * Math.sin((s + seed * 9) * 0.23);
      if (chance(k) > 1.1 * (1 - y / tallness) * (0.45 + 0.75 * patch)) continue;
      const cuts = CUTS[Math.floor(chance(k + 1) * CUTS.length)],
        turned = chance(k + 2) < 0.5;
      for (const cut of detail > 1 ? cuts : cuts.slice(0, 1)) {
        const ring = cut.map(([m, n]) => {
          const e = turned ? 1 - m : m;
          return [s + e * wide, row(j, s + e * wide) + n * PANEL[1]];
        });
        poly(turned ? ring.reverse() : ring, 0.045, HOLE);
      }
    }
}

/** Panel joints on a roof facet: two families of thin lines, clipped to the triangle. */
function seams(out, corners, turn) {
  const [a, b, c] = corners;
  const det = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
  if (Math.abs(det) < 6) return;
  const height = (x, z) => {
    const m = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / det,
      n = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / det;
    return a[1] + (b[1] - a[1]) * m + (c[1] - a[1]) * n;
  };
  for (const angle of [turn, turn + 1.15]) {
    const nx = Math.cos(angle),
      nz = Math.sin(angle),
      off = corners.map((p) => p[0] * nx + p[2] * nz);
    for (let k = Math.ceil(Math.min(...off) / 3.6); k * 3.6 < Math.max(...off); k++) {
      const ends = [];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3,
          [p, q] = [off[i] - k * 3.6, off[j] - k * 3.6];
        if (p > 0 === q > 0) continue;
        const m = p / (p - q);
        ends.push([
          corners[i][0] + (corners[j][0] - corners[i][0]) * m,
          corners[i][2] + (corners[j][2] - corners[i][2]) * m,
        ]);
      }
      if (ends.length !== 2) continue;
      const [p, q] = ends;
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1) continue;
      const at4 = [
        [p[0] - nx * 0.035, p[1] - nz * 0.035],
        [q[0] - nx * 0.035, q[1] - nz * 0.035],
        [q[0] + nx * 0.035, q[1] + nz * 0.035],
        [p[0] + nx * 0.035, p[1] + nz * 0.035],
      ].map(([x, z]) => [x, height(x, z) + 0.05, z]);
      up(out, 'metal', at4[0], at4[1], at4[2], JOINT);
      up(out, 'metal', at4[0], at4[2], at4[3], JOINT);
    }
  }
}

/** Outer walls lean out by this much for every meter of height; walls of the court by less. */
const LEAN = [0, 0.26, 0.12];

function tall(out, cell, detail) {
  const { ring, rim, name, index } = cell,
    n = ring.length,
    base = ring.map((p) => [p[0], p[1]]);
  const back = (i) => (ring[i][2] === 1 ? (SETBACK[name] ?? 5) : ring[i][2] === 2 ? 2 : 1.1);
  const top = inset(
    base,
    ring.map((_, i) => back(i)),
  );
  const drop = (i) => {
    const open = Math.max(back(i), back((i + n - 1) % n));
    return open > 3 ? 3.4 + open * 0.12 : open > 1.5 ? 2.4 : 1.7;
  };
  const yTop = (i) => rim(top[i][0], top[i][1]),
    yEdge = (i) => rim(base[i][0], base[i][1]) - drop(i);
  // The steep southern margins of the southern cells carry dark solar panels.
  const south = (i) => {
    const [a, b] = [base[i], base[(i + 1) % n]];
    return (
      'SW'.includes(name[0]) &&
      ring[i][2] > 0 &&
      (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.35 &&
      back(i) > 7
    );
  };
  band(out, 'roof', base, yEdge, top, yTop, MARGIN, (i) => !south(i));
  band(out, 'roof', base, yEdge, top, yTop, SOLAR, south);
  if (detail > 1)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (!ring[i][2]) continue;
      const q = [
        at(base[i], yEdge(i)),
        at(base[j], yEdge(j)),
        at(top[j], yTop(j)),
        at(top[i], yTop(i)),
      ];
      seams(out, [q[0], q[1], q[2]], index * 0.7);
      seams(out, [q[0], q[2], q[3]], index * 0.7);
    }
  const holes = [];
  for (const hole of cell.holes) {
    let ringIn = holeRing(hole);
    for (let k = 0; k < 24 && !ringIn.every((p) => within(p, top)); k++)
      ringIn = pull(ringIn, 0.95);
    if (ringIn.every((p) => within(p, top))) holes.push(ringIn);
  }
  const { pts, faces } = facets(
    top,
    holes.map((h) => h.map((p) => [p[0], p[1]])),
  );
  const heights = [
    ...top.map((_, i) => yTop(i)),
    ...holes.flat().map((p) => rim(p[0], p[1]) + p[2]),
  ];
  faces.forEach((f, i) => {
    const [a, b, c] = f.map((k) => at(pts[k], heights[k]));
    up(out, 'roof', a, b, c, ROOF[(i * 2 + index) % ROOF.length]);
    if (detail > 1) seams(out, [a, b, c], index * 0.7);
  });
  for (const hole of holes) {
    const yHole = (i) => rim(hole[i][0], hole[i][1]) + hole[i][2],
      floor = Math.max(0.4, cell.h - 13),
      sill = (i) => floor + (yHole(i) - floor) * 0.42;
    if (detail) {
      band(out, 'glass', hole, () => floor, hole, sill, GLASS);
      band(out, 'wall', hole, sill, hole, yHole, LINER);
    } else band(out, 'wall', hole, () => floor, hole, yHole, LINER);
    const lid = facets(
      hole.map((p) => [p[0], p[1]]),
      [],
    );
    for (const f of lid.faces) up(out, 'ground', ...f.map((k) => at(lid.pts[k], floor)), FLOOR);
  }
  // A dark recessed band under the roof edge, then the wall, leaning in to its foot.
  const slim = (i) => (ring[i][2] ? 0.3 : 0.8),
    recess = inset(
      base,
      ring.map((_, i) => slim(i)),
    ),
    crown = inset(
      base,
      ring.map((_, i) => slim(i) - 0.22),
    ),
    foot = inset(
      base,
      ring.map((p, i) => slim(i) - 0.22 + LEAN[p[2]] * Math.min(yEdge(i), yEdge((i + 1) % n))),
    );
  const yBand = (i) => yEdge(i) - 0.85;
  if (detail) {
    band(out, 'wall', recess, yEdge, base, yEdge, GROOVE);
    band(out, 'wall', recess, yBand, recess, yEdge, GROOVE);
    band(out, 'wall', crown, yBand, recess, yBand, WALL);
    band(out, 'wall', foot, () => -0.3, crown, yBand, WALL);
  } else band(out, 'wall', foot, () => -0.3, base, yEdge, WALL);
  if (!detail) return;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (ring[i][2])
      panels(
        out,
        at(foot[i], -0.3),
        at(foot[j], -0.3),
        at(crown[j], yBand(j)),
        at(crown[i], yBand(i)),
        index * 5 + i,
        detail,
      );
  }
}

/** The point of a ring that lies farthest from its sides, with that distance. */
function heart(ring) {
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1]);
  let best = [ring[0][0], ring[0][1], 0];
  for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x += 1)
    for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z += 1) {
      if (!within([x, z], ring)) continue;
      let d = Infinity;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          u = b[0] - a[0],
          v = b[1] - a[1],
          t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)));
        d = Math.min(d, Math.hypot(x - a[0] - u * t, z - a[1] - v * t));
      }
      if (d > best[2]) best = [x, z, d];
    }
  return best;
}

/** Straight steel arm of square section from p to q. */
function strut(out, p, q, w0, w1) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(d[0], d[2]) || 1,
    side = [-d[2] / l, 0, d[0] / l],
    full = Math.hypot(...d),
    rise = [(-d[0] * d[1]) / l / full, l / full, (-d[2] * d[1]) / l / full];
  const ring = (c, w) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([m, n]) => c.map((x, i) => x + (side[i] * m + rise[i] * n) * w));
  const a = ring(p, w0),
    b = ring(q, w1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'metal', a[j], a[i], b[i], b[j], STEEL);
  }
}

/**
 * A white canopy between dark steel beams. Its ceiling rises to a framed opening, and a steel
 * trunk with three arms carries it beside the low point of the frame.
 */
function canopy(out, cell, detail) {
  const { ring, index } = cell,
    n = ring.length,
    base = ring.map((p) => [p[0], p[1]]),
    [cx, cz, room] = heart(ring),
    h = cell.h - 0.5 + 0.5 * Math.sin(index * 2.4);
  const top = inset(
      base,
      ring.map(() => 0.8),
    ),
    under = inset(
      base,
      ring.map(() => 0.5),
    );
  const r = Math.min(2.6, room * 0.36),
    turn = index * 1.3;
  let eye = holeRing(
    [0, 1, 2, 3].map((k) => [
      cx + r * (k === 0 ? 1.5 : 0.9) * Math.cos(turn + (k * Math.PI) / 2),
      cz + r * (k === 0 ? 1.5 : 0.9) * Math.sin(turn + (k * Math.PI) / 2),
      k === 0 ? 2.1 : 1,
    ]),
  );
  const open = detail > 0 && eye.every((p) => within(p, top));
  if (!open) eye = [];
  band(
    out,
    'roof',
    base,
    () => h - 0.55,
    top,
    () => h,
    MARGIN,
  );
  const { pts, faces } = facets(top, open ? [eye.map((p) => [p[0], p[1]])] : []);
  const heights = [...top.map(() => h), ...eye.map((p) => h + p[2])];
  faces.forEach((f, i) => {
    up(out, 'roof', ...f.map((k) => at(pts[k], heights[k])), CANOPY[(i + index) % 3]);
  });
  const soffit = inset(
    base,
    ring.map(() => 1.05),
  );
  band(
    out,
    'wall',
    under,
    () => h - 1.3,
    base,
    () => h - 0.55,
    MARGIN,
  );
  // Beams along the edges of the cell, seen from below, and the ceiling between them.
  const down = (slot, a, b, c, color) => {
    const sign = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (sign > 0) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  };
  if (!open) {
    const flat = facets(under, []);
    for (const f of flat.faces)
      down('wall', ...f.map((k) => at(flat.pts[k], h - 1.3)), detail ? MEMBRANE : MARGIN);
  } else {
    band(
      out,
      'metal',
      soffit,
      () => h - 1.3,
      under,
      () => h - 1.3,
      STEEL,
    );
    band(
      out,
      'metal',
      soffit,
      () => h - 0.95,
      soffit,
      () => h - 1.3,
      STEEL,
    );
    let frame = pull(eye, 1.22);
    if (!frame.every((p) => within(p, soffit))) frame = pull(eye, 1.05);
    const hang = (i) => h + eye[i][2] * 0.35 - 0.75,
      lip = (i) => hang(i) - (i === 0 ? 0.5 : 0.9);
    band(out, 'metal', eye, lip, eye, (i) => h + eye[i][2], STEEL);
    band(out, 'metal', frame, lip, eye, lip, STEEL);
    band(out, 'metal', frame, hang, frame, lip, STEEL);
    const ceiling = facets(soffit, [frame.map((p) => [p[0], p[1]])]);
    const heightsBelow = [...soffit.map(() => h - 0.95), ...frame.map((_, i) => hang(i))];
    for (const f of ceiling.faces)
      down('wall', ...f.map((k) => at(ceiling.pts[k], heightsBelow[k])), MEMBRANE);
  }
  if (!detail) return;
  const reachOut = open ? r * 0.95 + 0.7 : 0;
  let post = [cx + reachOut * Math.cos(turn + Math.PI), cz + reachOut * Math.sin(turn + Math.PI)];
  if (!within(post, soffit)) post = [cx, cz];
  lathe(
    out,
    'metal',
    post,
    [
      [-0.3, 0.62, 0.62],
      [h - 5, 0.44, 0.44],
      [h - 3.9, 0.55, 0.55],
    ],
    6,
    STEEL,
  );
  const heads = soffit
    .map((p) => [p, Math.hypot(p[0] - post[0], p[1] - post[1])])
    .filter(([, d]) => d > 2 && d < 14)
    .sort((p, q) => p[1] - q[1]);
  for (const [p] of heads.slice(0, detail > 1 ? 4 : 3))
    strut(out, at(post, h - 4.5), at(p, h - 1.05), 0.34, 0.24);
}

/** The paved base: the mapped outline from below the ground up to the court level. */
function base(out) {
  extrude(out, 'ground', OUTLINE, FOOT, 0, PAVING, { top: false });
  const flat = facets(OUTLINE, []);
  for (const f of flat.faces) up(out, 'ground', ...f.map((k) => at(flat.pts[k], 0)), PAVING);
}

/** Far level: one closed block per tall cell with a roof that rises to one point. */
function buildFar(out) {
  for (const cell of cells) {
    let ring = cell.ring.filter((p) => p[3]);
    if (ring.length < 3) ring = cell.ring;
    const n = ring.length;
    if (cell.low) {
      const flat = facets(
        ring.map((p) => [p[0], p[1]]),
        [],
      );
      for (const f of flat.faces)
        up(out, 'roof', ...f.map((k) => at(flat.pts[k], cell.h - 0.4)), CANOPY[1]);
      band(
        out,
        'wall',
        ring,
        () => 0,
        ring,
        () => cell.h - 0.4,
        WALL,
        (i) => ring[i][2] === 1,
      );
      continue;
    }
    const y = (i) => cell.rim(ring[i][0], ring[i][1]) - (ring[i][2] === 1 ? 2.6 : 1);
    let peak = [cell.cx, cell.cz];
    const hole = cell.holes[0];
    if (hole) {
      const best = hole.reduce((p, q) => (q[2] > p[2] ? q : p));
      peak = [(best[0] + cell.cx) / 2, (best[1] + cell.cz) / 2];
    }
    if (!within(peak, ring)) peak = [cell.cx, cell.cz];
    const top = [peak[0], cell.h + (hole ? 2.6 : 0.6), peak[1]];
    for (let i = 0; i < n; i++)
      up(out, 'roof', at(ring[i], y(i)), at(ring[(i + 1) % n], y((i + 1) % n)), top, FAR[i % 2]);
    band(
      out,
      'wall',
      ring,
      () => FOOT * (ring.some((p) => p[2] === 1) ? 0.6 : 0),
      ring,
      y,
      FAR_WALL,
    );
  }
}
const FAR_WALL = rgb('c4c1b8');
const FAR = ['e6e3d9', 'dcd9cf'].map(rgb);

function build(out, detail) {
  base(out);
  for (const cell of cells) (cell.low ? canopy : tall)(out, cell, detail);
}
export function buildSkyline(out) {
  buildFar(out);
}
export function buildDistrict(out) {
  build(out, 0);
}
export function buildStreet(out) {
  build(out, 1);
}
export function buildCloseup(out) {
  build(out, 2);
}

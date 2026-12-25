/**
 * Parque Biblioteca Santo Domingo Savio (long known as Parque Biblioteca España), Medellín: three
 * faceted blocks clad in split slate on a steep hillside, joined by a wood-decked square. The model
 * shows the building as photographed from 2007 to 2011, before its cladding was renewed.
 * Metres on the map: x to the east, z to the south, y 0 is the deck of the square. Corners and
 * window panes were measured by fitting eleven openly licensed photographs to each other; the blocks'
 * centres and the cable car line on the map tie that measurement to its place. Sides that no open
 * photograph shows (the north of the classrooms, the roofs) are representative.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  slate: { graph: 'slate', slot: 'wall', roughness: 0.82 },
  flecks: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.94 },
  stone: { graph: 'stone_drywall', slot: 'foundation', roughness: 0.95 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92 },
  deck: { graph: 'wood_plain', slot: 'roof', roughness: 0.9 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.3 },
  glass: { localRef: 'palette:#ffffff', name: 'Window glazing', slot: 'window', roughness: 0.2 },
};
const C = {
  slate: rgb('57504e'),
  cap: rgb('3a3637'),
  flecks: ['7d6250', '796d63', '8a7c6e', '3f3a3b', '6b6563', '8a664e'].map(rgb),
  roof: rgb('8d8f8c'),
  stone: rgb('7d766a'),
  concrete: rgb('b9b6ac'),
  lip: rgb('dcdad3'),
  deck: rgb('7c6656'),
  glass: rgb('7b8c97'),
  dark: rgb('2b3236'),
  skylight: rgb('8fa6a8'),
  frame: rgb('dedfdc'),
  steel: rgb('b4b8b8'),
  slat: rgb('c9c9c5'),
  panel: rgb('4b423c'),
  green: rgb('5f9a1f'),
  orange: rgb('d9791b'),
  yellow: rgb('e8bd17'),
  red: rgb('b3231d'),
};
const FOOT = -30;

/** Corners. M: library, N: classrooms, S: auditorium. */
const V = {
  // Library: roof edge from the west corner round by south and east to north.
  M1: [-6.4, 17.7, 1.3],
  M2: [-4.7, 17.5, 5.8],
  M3: [2.35, 17.3, 13.1],
  MP: [14.1, 17.7, 5.7],
  M9: [17.65, 18.9, 0.1],
  M8: [15.9, 18.75, -3.1],
  M4: [6.9, 18.1, -14.6],
  M5: [4.15, 10.8, 14.75],
  M6: [4.4, 0.35, 14.65],
  M7: [-7, -10.1, 1.95],
  MT: [-6.6, -3.1, 2.9],
  M13: [6.2, -8.6, 13.9],
  MB: [-4, -15.4, 1.9],
  MC: [5.4, -15.4, 11.6],
  M10: [18.4, 15.6, 0.9],
  MF: [17.6, 0, 0.2],
  MG: [16.6, -8.6, 0.6],
  MH: [16.4, -15.4, 0.6],
  M4B: [7.4, 12, -15.4],
  // Recess at the entrance: lip, foot and back.
  ML: [14.14, 2.5, -5.13],
  MLF: [14.14, 0, -5.13],
  MO: [7.25, 3.9, -15.1],
  MJ: [6.2, 3.45, -13.9],
  MJF: [6.2, 0, -13.9],
  MR: [12.55, 2.5, -4.1],
  MRF: [12.55, 0, -4.1],
  MK: [5.2, -8.6, -12.7],
  MKB: [5.2, -15.4, -12.7],
  // Classrooms.
  N1: [-2.8, 16.3, -18.2],
  N4: [12, 18.4, -23.1],
  N5: [10.7, 18.6, -36.5],
  N2: [-5.3, 17.2, -37.1],
  N3: [-6.9, 17, -33.9],
  N6: [-4.3, -1.1, -17.6],
  NF: [-9.3, -6.8, -27],
  NQ: [-8, 3, -36.4],
  NS: [-2.8, -5.9, -18.1],
  NW: [-7.9, -6.2, -36.1],
  NE: [13.6, 4.2, -21.6],
  NG: [12.7, -5.9, -21.9],
  NH: [12.6, 3.5, -38],
  NI: [12, -6.2, -37.7],
  // Entrance in the southeast corner: ends of the lip, their feet, the back and its foot.
  NL: [8, 3, -20.35],
  NLF: [8, 0, -20.35],
  NJ: [13.5, 3.3, -22.9],
  NJF: [13.2, 0, -22.9],
  NR: [8.3, 3, -21.7],
  NRF: [8.3, 0, -21.7],
  // Auditorium.
  S7: [16.6, 11.1, 17.5],
  S8: [17.3, 10.75, 13.8],
  SB: [17, 9.7, 15.5],
  S6: [33.15, 11.9, 14.7],
  SQ: [30.9, 11.6, 9.5],
  SP: [24.8, 11.4, 7.6],
  S5: [30, 11.2, 23.9],
  S2: [23.3, 10.65, 28.7],
  S1: [21, 10.8, 27.9],
  S4: [14.4, 5.25, 25.2],
  S3: [28.1, 3.6, 30.1],
  ST: [34, 5, 9.5],
  SE: [34.75, 2.1, 10.1],
  SF: [18.2, -4.7, 15],
  S4F: [16, -7.5, 27.4],
  S3F: [28.3, -9.9, 31.9],
  SEF: [33.9, -3.2, 9.2],
  S9: [21, 4.2, 4.5],
  SL: [21, 3.7, 4.8],
  SJ: [20.75, 3.5, 5.9],
  SJF: [20.75, 0, 5.9],
  SM: [29.3, 2.6, 7.9],
  SMF: [29.3, 0, 7.9],
  SR: [28.75, 2.6, 9.3],
  SRF: [28.75, 0, 9.3],
  SEG: [34.3, 0, 9.7],
  SU: [27.6, -3.2, 7.4],
};

/** Skin of each block as triangles; every line is one flat face or one with a slight fold. */
const SKIN = {
  library: [
    ['M1 M2 MT'],
    ['M2 M3 M5', 'M2 M5 M6', 'M2 M6 MT', 'MT M6 M7'],
    ['M7 M6 M13'],
    ['M3 MP M5'],
    ['MP M9 M10', 'M5 MP M10', 'M5 M10 MF', 'M5 MF M6', 'M6 MF MG', 'M6 MG M13'],
    ['M9 M8 M10'],
    ['M8 M4 M4B'],
    ['M10 M8 MF', 'M8 MLF MF', 'M8 ML MLF', 'M8 MO ML', 'M8 M4B MO'],
    ['M4 M1 MT', 'M4 MT M7', 'M4 M7 MJ', 'M4 MJ MO', 'M4 MO M4B', 'M7 MJF MJ', 'M7 MK MJF'],
    ['ML MO MR', 'MO MJ MR'],
  ],
  classrooms: [
    ['N3 N1 N6', 'N3 N6 NF', 'N3 NF NQ', 'NQ NF NW'],
    ['N6 NS NF'],
    ['N2 N3 NQ'],
    ['N1 N4 NE', 'N1 NE NL', 'N1 NL N6', 'N6 NL NLF', 'N6 NLF NS', 'NLF NG NS'],
    ['N4 N5 NH', 'N4 NH NE', 'NE NH NJ', 'NJ NH NI', 'NJ NI NJF', 'NJF NI NG'],
    ['N5 N2 NQ', 'N5 NQ NH', 'NH NQ NW', 'NH NW NI'],
    ['NL NE NR', 'NE NJ NR'],
  ],
  auditorium: [
    ['S8 S7 SB', 'SB S7 S4', 'SB S4 S4F', 'SB S4F SF'],
    ['S7 S1 S4'],
    ['S4 S1 S2', 'S4 S2 S3', 'S4 S3 S3F', 'S4 S3F S4F'],
    ['S2 S5 S3'],
    ['S3 S5 S6', 'S3 S6 ST', 'S3 ST SE', 'S3 SE SEF', 'S3 SEF S3F'],
    ['S6 SQ ST'],
    ['SP S8 S9'],
    [
      'SQ SP S9',
      'SQ S9 SM',
      'SQ SM ST',
      'ST SM SE',
      'SM SMF SE',
      'SMF SEG SE',
      'S9 SL SM',
      'SE SEG SEF',
      'SEG SMF SU',
      'SEG SU SEF',
    ],
    ['S8 SB S9', 'SB SF S9', 'S9 SF SJ', 'S9 SJ SL', 'SF SJF SJ'],
    ['SL SJ SM', 'SJ SR SM'],
  ],
};
/** Walls of the recesses, in the colours of the three entrances, and where they look (x, z). */
const RECESS = [
  ['green', 'ML MR MRF MLF', -1, -1],
  ['green', 'MR MJ MJF MRF', 1, -1],
  ['orange', 'SM SMF SRF SR', -1, 0],
  ['orange', 'SR SRF SJF SJ', 1, -1],
  ['red', 'NL NR NRF NLF', 1, 0],
  ['red', 'NR NJ NJF NRF', 0, 1],
];
const ROOFS = [
  { ring: 'M1 M2 M3 MP M9 M8 M4', y: 16.4, sky: true },
  { ring: 'N1 N4 N5 N2 N3', y: 15.4, sky: true },
  { ring: 'S1 S2 S5 S6 SQ SP S8 S7', y: 9.9, sky: false },
];

/**
 * Middle of every window pane as measured in the photographs, with its size: s, m or l. The panes
 * stand on their corners, turned 34 degrees; `long` tells which way the longer side runs.
 */
const SIZE = { s: 0.5, m: 0.95, l: 1.86 };
const PANES = {
  n: [
    [-5.16, 7.61, -23.95, 's'],
    [-5.1, 6.68, -23.4, 's'],
    [-6.52, -0.58, -26.16, 's'],
    [-6.78, -1.06, -26.95, 's'],
    [-7.11, -1.73, -27.94, 's'],
    [-6.46, -1.67, -25.55, 's'],
    [-6.14, -1.06, -24.55, 's'],
    [-5.77, -0.99, -23.18, 's'],
    [-5, -0.6, -20.41, 's'],
    [-5.06, 4.82, -22.58, 'm'],
    [-5.38, 4.13, -23.53, 'm'],
    [-5.68, 3.58, -24.49, 'm'],
    [-5.67, 2.84, -24.18, 'm'],
    [-4.92, 2.74, -21.3, 'm'],
    [-5.26, 2.05, -22.37, 'm'],
    [-5.61, 1.37, -23.43, 'm'],
    [-5.94, 0.69, -24.43, 'm'],
    [-6.27, 0.02, -25.43, 'm'],
    [-4.84, 1.64, -20.64, 'm'],
    [-5.89, -0.46, -23.82, 'm'],
    [-5.5, -0.45, -22.34, 'm'],
    [-4.73, -0.06, -19.61, 'm'],
    [-5.26, 5.59, -23.62, 'l'],
    [-5.12, 3.88, -22.47, 'l'],
    [-6.15, 1.88, -25.66, 'l'],
    [-5.33, 0.69, -22.13, 'l'],
    [-4.95, 0.7, -20.7, 'l'],
  ],
  nw: [
    [-2.55, 11.11, -3.32, 'm'],
    [-1.55, 10.62, -4.52, 'm'],
    [-0.99, 10.44, -5.19, 'm'],
    [-0.32, 10.18, -5.99, 'm'],
    [0.36, 9.98, -6.8, 'm'],
    [1.05, 9.71, -7.62, 'm'],
    [1.85, 9.37, -8.58, 'm'],
    [2.54, 9.42, -9.41, 's'],
    [-2.84, 9.73, -2.98, 'm'],
    [-2.01, 9.11, -3.97, 'l'],
    [-1.23, 9.15, -4.9, 'm'],
    [-0.62, 8.67, -5.63, 'l'],
    [0.06, 8.47, -6.44, 'm'],
    [0.85, 8.12, -7.39, 'm'],
    [-3.24, 7.83, -2.5, 'l'],
    [-2.36, 7.35, -3.55, 'm'],
    [-1.64, 7.29, -4.41, 'l'],
    [-0.98, 6.84, -5.21, 'm'],
    [-0.25, 6.53, -6.08, 'm'],
    [0.49, 6.97, -6.96, 's'],
    [-3.53, 6.11, -2.16, 'm'],
    [-2.6, 5.65, -3.27, 'm'],
    [-2, 5.42, -3.99, 'm'],
    [-1.22, 5.31, -4.92, 'l'],
    [-0.5, 5, -5.79, 'l'],
    [0.36, 6.04, -6.82, 's'],
    [-3.87, 4.5, -1.76, 'm'],
    [-2.89, 4, -2.93, 'm'],
    [-2.29, 3.76, -3.65, 'l'],
    [-1.52, 3.47, -4.57, 'l'],
    [-0.85, 3.19, -5.36, 's'],
    [-4.26, 2.46, -1.29, 'm'],
    [-3.29, 2.02, -2.45, 'm'],
    [-2.75, 1.75, -3.1, 'm'],
    [-4.71, 0.3, -0.76, 'm'],
    [-3.69, -0.07, -1.98, 'm'],
    [-3.15, -0.33, -2.63, 'm'],
    [-5.09, -1.64, -0.31, 'm'],
    [-4.14, -2.09, -1.46, 'm'],
    [-5.42, -3.3, 0.08, 'm'],
    [-4.41, -3.62, -1.13, 'm'],
    [-5.69, -3.93, 0.4, 's'],
    [-4.69, -4.43, -0.8, 's'],
    [-4.8, -5.12, -0.67, 's'],
    [-6.01, -5.69, 0.78, 's'],
  ],
  sw: [
    [-1.34, 7.66, 8.95, 's'],
    [-0.97, 6.87, 9.31, 's'],
    [-0.53, 6.02, 9.73, 's'],
    [-0.24, 5.2, 10, 'm'],
    [0.25, 4.19, 10.47, 'm'],
    [0.63, 3.32, 10.84, 'm'],
    [1.08, 2.43, 11.28, 'm'],
    [1.56, 1.45, 11.74, 'm'],
    [2.35, -0.15, 12.5, 'l'],
    [-1.17, 5.22, 9.04, 's'],
    [-0.81, 4.39, 9.39, 's'],
    [-0.48, 3.53, 9.69, 'm'],
    [-0.03, 2.64, 10.14, 'm'],
    [0.39, 1.67, 10.53, 'm'],
    [0.84, 0.75, 10.97, 'm'],
    [1.32, -0.12, 11.43, 'm'],
    [1.78, -1.17, 11.88, 'm'],
    [-0.07, 0.55, 10.02, 'l'],
    [0.9, -1.63, 10.96, 'l'],
    [-0.54, -0.8, 9.48, 's'],
    [-0.16, -1.64, 9.85, 'm'],
    [0.28, -2.63, 10.27, 'm'],
    [-0.83, -2.09, 9.14, 's'],
    [-0.4, -3.22, 9.55, 'm'],
    [-0.87, -4, 9.03, 's'],
  ],
  low: [
    [0.84, -3.64, 10.49, 's'],
    [0.1, -4.17, 9.71, 's'],
    [-0.36, -4.56, 9.21, 's'],
    [0.72, -5, 10.03, 'm'],
    [0.16, -5.37, 9.45, 's'],
    [1.69, -4.93, 10.91, 'l'],
    [1.2, -5.95, 10.21, 'm'],
    [2.24, -4.19, 11.58, 'l'],
    [2.71, -3.34, 12.21, 'm'],
    [3.19, -2.63, 12.82, 's'],
    [3.18, -4.11, 12.42, 's'],
    [2.62, -6.26, 11.37, 'm'],
    [-1.08, -5.36, 8.37, 's'],
    [-0.61, -6.12, 8.58, 's'],
  ],
  s: [
    [19.52, -3.09, 26.62, 'l'],
    [20.77, -2.22, 27.12, 'm'],
    [21.4, -1.65, 27.38, 's'],
    [22.53, -2.26, 27.76, 'l'],
    [21.49, -3.01, 27.34, 'm'],
    [20.51, -3.68, 26.95, 'm'],
    [19.41, -4.25, 26.51, 's'],
    [18.7, -4.84, 26.22, 's'],
    [20.67, -4.45, 26.97, 's'],
    [22.16, -3.55, 27.55, 'l'],
    [23.4, -2.65, 28.06, 'm'],
    [24.32, -2.05, 28.42, 'm'],
    [25.03, -1.55, 28.71, 's'],
    [24.34, -3.42, 28.35, 'l'],
  ],
  se: [
    [6.71, -2.86, 12.99, 's'],
    [7.36, -2.34, 12.27, 's'],
    [8.07, -1.8, 11.49, 's'],
    [8.51, -1.26, 10.99, 'm'],
    [9.67, -0.35, 9.73, 'l'],
    [10.96, 0.66, 8.31, 'l'],
    [11.9, 1.29, 7.29, 'm'],
    [9.77, 0.82, 9.54, 's'],
    [10.49, 1.35, 8.76, 's'],
    [11.07, 1.8, 8.12, 's'],
    [11.45, 2.37, 7.68, 'm'],
    [12.67, 2.99, 6.37, 'm'],
    [13.6, 3.87, 5.34, 'l'],
    [11.92, 3.61, 7.11, 's'],
    [12.48, 4.03, 6.5, 's'],
    [13.04, 4.5, 5.88, 's'],
    [7.81, -3.36, 11.87, 's'],
    [8.48, -2.84, 11.13, 's'],
    [9.12, -2.27, 10.43, 's'],
    [9.62, -1.76, 9.87, 'm'],
    [10.66, -0.83, 8.72, 'l'],
    [11.64, -0.21, 7.65, 's'],
    [12.19, 0.17, 7.05, 's'],
    [13.12, 2.16, 5.95, 'm'],
    [13.84, 2.83, 5.15, 'm'],
    [8.69, -3.46, 10.95, 's'],
    [9.29, -3.05, 10.3, 'm'],
    [10.14, -2.49, 9.38, 'm'],
    [10.79, -1.59, 8.64, 'l'],
    [11.88, -1.06, 7.46, 'm'],
    [10.57, -3.56, 9, 'm'],
    [11.14, -3.05, 8.37, 's'],
    [11.73, -2.58, 7.72, 's'],
    [11.47, -3.83, 8.08, 's'],
  ],
};
const CLUSTERS = [
  { panes: 'n', long: 34, skin: 'classrooms', faces: [0], through: 'N3 N1 N6' },
  { panes: 'nw', long: -56, skin: 'library', faces: [8, 0], through: 'M4 M1 M7' },
  { panes: 'sw', long: -56, skin: 'library', faces: [1], through: 'M2 M5 M6' },
  { panes: 'low', long: -56, skin: 'library', faces: [2], through: 'M7 M6 M13' },
  { panes: 's', long: 34, skin: 'auditorium', faces: [2], through: 'S4 S1 S3' },
  { panes: 'se', long: 34, skin: 'library', faces: [4], through: 'M5 M9 M13' },
];
/** Upright windows: left and right edge along the wall, foot and head, from a corner at height 0. */
const UPRIGHT = [
  {
    // To the square: five columns on one grid.
    skin: 'library',
    faces: [7],
    from: [18, 0.45],
    normal: [0.829, -0.559],
    boxes: [
      [4.75, 17.25, 5.25, 17.75],
      [5.75, 14.95, 6.5, 15.9],
      [5.75, 13.8, 6.5, 14.75],
      [7.05, 14.95, 7.8, 15.9],
      [7.05, 13, 7.8, 14.7],
      [7.05, 10.7, 7.8, 12.75],
      [7.05, 8.4, 7.8, 10.45],
      [8.37, 14.95, 9.12, 15.9],
      [8.37, 13, 9.12, 14.7],
      [8.37, 11.87, 9.12, 12.82],
      [8.37, 10.7, 9.12, 11.65],
      [8.37, 9.45, 9.12, 10.45],
      [8.37, 8.55, 9.12, 9.2],
      [8.37, 6.25, 9.12, 7.2],
      [8.62, 5.32, 9.12, 5.82],
      [8.62, 4.18, 9.12, 4.68],
      [9.65, 14.95, 10.4, 15.9],
      [9.65, 13, 10.4, 14.65],
      [9.65, 10.87, 10.4, 12.8],
      [9.75, 8.7, 10.25, 9.2],
      [9.85, 6.7, 10.35, 7.2],
      [9.85, 5.35, 10.35, 5.85],
      [10.75, 13, 11.5, 14.6],
      [10.8, 10.65, 11.55, 11.6],
      [10.8, 9.4, 11.55, 10.4],
      [10.85, 8.7, 11.35, 9.2],
      [12, 11.8, 12.75, 12.8],
      [12.05, 11.1, 12.55, 11.6],
    ],
  },
  {
    // Classrooms, south side.
    skin: 'classrooms',
    faces: [3],
    from: [-2.8, -18.2],
    normal: [0.29, 0.957],
    boxes: [
      [4.45, 11.85, 4.95, 12.9],
      [5.75, 11.75, 6.4, 13.1],
      [7.05, 12.2, 7.7, 13.6],
      [8.35, 12.5, 9, 14],
      [4.5, 10, 4.95, 10.5],
      [5.75, 9.9, 6.4, 11.1],
      [7.05, 10.2, 7.7, 11.7],
      [8.35, 10.6, 9, 11.7],
      [5.75, 8.75, 6.4, 9.6],
      [7.05, 8.8, 7.7, 9.8],
      [8.35, 8.8, 9, 10.2],
      [5.85, 7.45, 6.35, 7.95],
      [7.05, 6.6, 7.7, 7.9],
      [8.35, 6.9, 9, 8.3],
      [8.35, 4.9, 9, 6.4],
      [8.45, 3.9, 8.95, 4.4],
    ],
  },
  {
    // Classrooms, to the street: five columns.
    skin: 'classrooms',
    faces: [4],
    from: [12, -23.1],
    normal: [0.995, -0.1],
    boxes: [
      [6.95, 11.85, 7.65, 13.8],
      [6.95, 10.5, 7.65, 11.5],
      [6.95, 9.65, 7.65, 10.2],
      [7.95, 12.95, 8.65, 13.9],
      [7.95, 11.8, 8.65, 12.7],
      [7.95, 10.6, 8.65, 11.4],
      [7.95, 9.8, 8.65, 10.4],
      [8.95, 11.85, 9.65, 13.8],
      [8.95, 9.45, 9.65, 11.4],
      [8.95, 8.65, 9.65, 9.1],
      [8.95, 7.65, 9.65, 8.1],
      [9.95, 12.9, 10.65, 13.85],
      [9.95, 11.7, 10.65, 12.7],
      [9.95, 10.5, 10.65, 11.5],
      [9.95, 9.4, 10.65, 10.3],
      [9.95, 7.8, 10.65, 8.85],
      [9.95, 5.95, 10.65, 6.9],
      [10.95, 12.95, 11.65, 13.95],
      [10.95, 11.8, 11.65, 12.75],
      [10.95, 10.6, 11.65, 11.6],
      [10.95, 9.5, 11.65, 10.4],
      [10.95, 6.55, 11.65, 7.45],
      [10.95, 5.2, 11.65, 5.7],
      [10.95, 4.5, 11.65, 4.95],
    ],
  },
];

/**
 * The square on the map (way 186331145), carried on between the blocks to the valley side. Its arm in
 * the southeast is left out: in the photographs that is a path below the deck.
 */
const EDGES = [
  [
    [-0.9, -18.1],
    [3.1, -9.9],
  ],
  [
    [13.6, 4.8],
    [19.2, 9.3],
  ],
];
const SQUARE = [
  EDGES[0][1],
  EDGES[0][0],
  [0, -20],
  [11, -24],
  [11, -38],
  [23, -38],
  [23, -21],
  [27, -23],
  [40, -8],
  [32, -3],
  [32, 11],
  [28, 10.6],
  [21.6, 8.4],
  EDGES[1][1],
  EDGES[1][0],
  [14.4, 1.4],
  [12, -3],
  [5.4, -12],
];
/** Steel railings along the street, with a gap at the way in. */
const RAILS = [
  [
    [23, -37.9],
    [23, -21.4],
  ],
  [
    [27.3, -22.7],
    [33.6, -15.3],
  ],
  [
    [36.4, -12.1],
    [39.8, -8.1],
  ],
  [
    [31.9, 0.6],
    [31.9, 8.1],
  ],
];
const SEATS = [
  [21.5, -7],
  [23.4, -4.2],
  [25.3, -1.4],
  [15.6, -14.5],
  [17.5, -17.3],
];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b, t) => a.map((v, i) => v + b[i] * t);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const l = Math.sqrt(dot(a, a));
  return a.map((v) => v / l);
};
const corners = (names) => names.split(' ').map((n) => V[n]);
const centre = (name) => {
  const p = Object.entries(V).filter(([n]) => n[0] === name[0]);
  return p.reduce((s, [, q]) => add(s, q, 1 / p.length), [0, 0, 0]);
};
const MIDDLE = { library: centre('M'), classrooms: centre('N'), auditorium: centre('S') };
/** A repeatable number from 0 to 1 for a set of whole numbers. */
const chance = (...keys) => {
  let h = 2166136261;
  for (const k of keys) h = Math.imul(h ^ (k + 1009), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Normal of a face through three points, away from the middle of its block. */
function normalOf(points, skin) {
  const n = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
  const c = MIDDLE[skin];
  return dot(n, sub(points[0], [c[0], points[0][1], c[2]])) < 0 ? n.map((v) => -v) : n;
}

/** A flat polygon turned so that it looks along `way`. */
function facing(out, slot, points, way, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, slot, dot(n, way) < 0 ? [points[0], ...points.slice(1).reverse()] : points, color);
}

/** Move every edge of a ring inward by one distance. */
function inset(ring, d) {
  const n = ring.length;
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % n];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const lines = ring.map((p, i) => {
    const q = ring[(i + 1) % n];
    const [dx, dz] = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(dx, dz) * Math.sign(area);
    return { p: [p[0] - (dz / l) * d, p[1] + (dx / l) * d], d: [dx, dz] };
  });
  return ring.map((p, i) => {
    const a = lines[(i + n - 1) % n];
    const b = lines[i];
    const det = a.d[0] * b.d[1] - a.d[1] * b.d[0];
    if (Math.abs(det) < 1e-6) return b.p;
    const t = ((b.p[0] - a.p[0]) * b.d[1] - (b.p[1] - a.p[1]) * b.d[0]) / det;
    return [a.p[0] + a.d[0] * t, a.p[1] + a.d[1] * t];
  });
}

/** Where a line along `n` through `p` meets some faces: how far out, and the slope there. */
function onSkin(p, n, skin, faces) {
  let best;
  for (const f of faces)
    for (const names of SKIN[skin][f]) {
      const [a, b, c] = corners(names);
      const m = cross(sub(b, a), sub(c, a));
      const along = dot(n, m);
      if (Math.abs(along) < 1e-6) continue;
      const t = dot(sub(a, p), m) / along;
      const q = add(p, n, t);
      const inside = [
        [a, b],
        [b, c],
        [c, a],
      ].every(([s, e]) => dot(cross(sub(e, s), sub(q, s)), m) >= -1e-3 * dot(m, m));
      if (inside && Math.abs(t) < 2 && (!best || t > best.t)) best = { t, m, along };
    }
  return best;
}

/** One window on the skin: glass and, near by, its white metal frame. */
function pane(out, level, at, a, b, n, skin, faces) {
  // Lay the pane into the face under its middle, then lift it clear of a fold beside it.
  const seat = onSkin(at, n, skin, faces);
  const [o, h, v] = seat
    ? [
        add(at, n, seat.t),
        add(a, n, -dot(a, seat.m) / seat.along),
        add(b, n, -dot(b, seat.m) / seat.along),
      ]
    : [at, a, b];
  const point = (x, y) => add(add(o, h, x), v, y);
  let lift = 0;
  for (const x of [-1, 0, 1])
    for (const y of [-1, 0, 1]) lift = Math.max(lift, onSkin(point(x, y), n, skin, faces)?.t ?? 0);
  const place = (x, y, d) => add(point(x, y), n, lift + d);
  const plate = (x0, x1, y0, y1, d, slot, color) =>
    quad4(out, slot, place(x0, y0, d), place(x1, y0, d), place(x1, y1, d), place(x0, y1, d), color);
  if (level < 2) return plate(-1, 1, -1, 1, 0.1, 'glass', C.glass);
  const [f, g] = [0.075 / Math.sqrt(dot(a, a)), 0.075 / Math.sqrt(dot(b, b))];
  plate(-1, 1, -1, 1, 0.06, 'glass', C.glass);
  plate(-1 - f, 1 + f, 1, 1 + g, 0.1, 'metal', C.frame);
  plate(-1 - f, 1 + f, -1 - g, -1, 0.1, 'metal', C.frame);
  plate(-1 - f, -1, -1, 1, 0.1, 'metal', C.frame);
  plate(1, 1 + f, -1, 1, 0.1, 'metal', C.frame);
}

/** Every window as its middle, half sides and wall. */
function windows() {
  const all = [];
  for (const { panes, long, skin, faces, through } of CLUSTERS) {
    const n = normalOf(corners(through), skin);
    const h = unit(cross([0, 1, 0], n));
    const v = cross(n, h);
    const dir = (deg, half) => {
      const r = (deg * Math.PI) / 180;
      return add(
        h.map((c) => c * Math.cos(r) * half),
        v,
        Math.sin(r) * half,
      );
    };
    for (const [x, y, z, size] of PANES[panes])
      all.push({
        at: [x, y, z],
        a: dir(long, SIZE[size] / 2),
        b: dir(long + 90, size === 's' ? 0.25 : 0.3),
        n,
        skin,
        faces,
        size,
      });
  }
  for (const { skin, faces, from, normal, boxes } of UPRIGHT) {
    const l = Math.hypot(...normal);
    const n = [normal[0] / l, 0, normal[1] / l];
    const h = cross([0, 1, 0], n);
    for (const [u0, y0, u1, y1] of boxes) {
      const at = add([from[0], (y0 + y1) / 2, from[1]], h, (u0 + u1) / 2);
      const a = h.map((c) => (c * (u1 - u0)) / 2);
      all.push({
        at,
        a,
        b: [0, (y1 - y0) / 2, 0],
        n,
        skin,
        faces,
        size: y1 - y0 < 0.6 ? 's' : 'm',
      });
    }
  }
  return all;
}
const WINDOWS = windows();

/** Rusty, tan and grey pieces among the dark slate, thrown over a face by a fixed rule. */
function flecks(out, points, skin, key, level) {
  const n = normalOf(points, skin);
  if (Math.abs(n[1]) > 0.8) return;
  const h = unit(cross([0, 1, 0], n));
  const v = cross(n, h);
  const o = points[0];
  const flat = points.map((p) => [dot(sub(p, o), h), dot(sub(p, o), v)]);
  // Whether the outline runs left or right round the face, as seen from outside.
  const turn = Math.sign(
    (flat[1][0] - flat[0][0]) * (flat[2][1] - flat[0][1]) -
      (flat[1][1] - flat[0][1]) * (flat[2][0] - flat[0][0]),
  );
  const inside = (x, y) =>
    flat.every((a, i) => {
      const b = flat[(i + 1) % 3];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) * turn > 0.1 * l;
    });
  const [dx, dy] = level === 3 ? [1.2, 0.72] : [2.4, 1.5];
  const [x0, x1] = [Math.min(...flat.map((p) => p[0])), Math.max(...flat.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...flat.map((p) => p[1])), Math.max(...flat.map((p) => p[1]))];
  for (let j = 0; y0 + j * dy < y1; j++)
    for (let i = 0; x0 + i * dx < x1; i++) {
      const [w, t] = [0.3 + 0.55 * chance(key, i, j, 1), 0.11 + 0.08 * chance(key, i, j, 2)];
      const x = x0 + (i + chance(key, i, j, 3)) * dx;
      const y = y0 + (j + chance(key, i, j, 4)) * dy;
      const box = [
        [x, y],
        [x + w, y],
        [x + w, y + t],
        [x, y + t],
      ];
      if (!box.every(([a, b]) => inside(a, b))) continue;
      const P = ([a, b]) => add(add(add(o, h, a), v, b), n, 0.035);
      const c = P([x + w / 2, y + t / 2]);
      if (WINDOWS.some((q) => Math.hypot(...sub(q.at, c)) < (q.size === 'l' ? 1.5 : 1.1))) continue;
      const tint = C.flecks[Math.floor(chance(key, i, j, 5) * C.flecks.length)];
      quad4(out, 'flecks', ...box.map(P), tint);
    }
}

function skins(out, level) {
  for (const [skin, faces] of Object.entries(SKIN)) {
    faces.forEach((face, f) =>
      face.forEach((names, k) => {
        const points = corners(names);
        // Lips of the three recesses look down, everything else away from the block.
        const lip = points.every(([, y], i) => y < 4.3 && y > 2.4 && f > 0 && i < 3);
        facing(out, 'slate', points, lip ? [0, -1, 0] : normalOf(points, skin), C.slate);
        if (lip) return;
        if (level > 1) flecks(out, points, skin, skin.length * 97 + f * 11 + k, level);
      }),
    );
  }
  for (const [color, names, dx, dz] of RECESS)
    facing(out, 'concrete', corners(names), [dx, 0, dz], C[color]);
  for (const w of WINDOWS) {
    if (level === 0 && w.size !== 'l') continue;
    pane(out, level, w.at, w.a, w.b, w.n, w.skin, w.faces);
  }
}

/** Slate skirt from a line of corners straight down, with a dark band of panels at its head. */
function skirt(out, skin, from, to, bottom, level, band) {
  const [a, b] = [V[from], V[to]];
  const F = wallFace([a[0], a[2]], [b[0], b[2]]);
  const y = (u) => a[1] + ((b[1] - a[1]) * u) / F.length;
  const L = F.length;
  const face = (slot, u0, u1, drop, d, color) =>
    quad4(
      out,
      slot,
      F.P(u0, bottom, d),
      F.P(u1, bottom, d),
      F.P(u1, y(u1) - drop, d),
      F.P(u0, y(u0) - drop, d),
      color,
    );
  face('slate', 0, L, 0, 0, C.slate);
  if (level > 1) {
    const corner = (u, top) => F.P(u, top ? y(u) - (band ? 1.7 : 0) : bottom, 0);
    const key = Math.round(L * 100);
    flecks(out, [corner(0), corner(L), corner(L, true)], skin, key, level);
    flecks(out, [corner(0), corner(L, true), corner(0, true)], skin, key + 1, level);
  }
  if (!band || level < 1) return;
  const strip = (u0, u1, top, drop, d, slot, color) =>
    quad4(
      out,
      slot,
      F.P(u0, y(u0) - drop, d),
      F.P(u1, y(u1) - drop, d),
      F.P(u1, y(u1) - top, d),
      F.P(u0, y(u0) - top, d),
      color,
    );
  strip(0.15, L - 0.15, 0.08, 1.55, 0.05, 'metal', C.panel);
  if (level < 2) return;
  const count = Math.round(L / 1.9);
  for (let i = 0; i < count; i += 1)
    strip(
      0.3 + (i * (L - 0.6)) / count,
      0.2 + ((i + 1) * (L - 0.6)) / count,
      0.45,
      1.35,
      0.09,
      'glass',
      C.dark,
    );
}

function feet(out, level) {
  skirt(out, 'library', 'M7', 'M13', -15.4, level, true);
  skirt(out, 'library', 'M13', 'MG', -15.4, level, false);
  skirt(out, 'library', 'MG', 'MK', -15.4, level, false);
  skirt(out, 'library', 'MK', 'M7', -15.4, level, false);
  skirt(out, 'classrooms', 'NS', 'NG', -10.5, level, false);
  skirt(out, 'classrooms', 'NG', 'NI', -10.5, level, false);
  skirt(out, 'classrooms', 'NI', 'NW', -10.5, level, false);
  skirt(out, 'classrooms', 'NW', 'NF', -10.5, level, true);
  skirt(out, 'classrooms', 'NF', 'NS', -10.5, level, true);
  skirt(out, 'auditorium', 'S4F', 'S3F', -10.5, level, false);
  skirt(out, 'auditorium', 'S3F', 'SEF', -10.5, level, false);
  skirt(out, 'auditorium', 'SF', 'S4F', -10.5, level, false);
  skirt(out, 'auditorium', 'SEF', 'SU', -10.5, level, false);
  // Retaining walls of stone below the slate, down into the slope.
  const ring = (names) => outwardRing(corners(names).map(([x, , z]) => [x, z]));
  extrude(out, 'stone', inset(ring('M7 M13 MG MK'), -0.2), FOOT, -15.2, C.stone);
  extrude(out, 'stone', inset(ring('NS NG NI NW NF'), -0.2), FOOT, -10.3, C.stone);
  extrude(out, 'stone', inset(ring('SF S4F S3F SEF SU SJF'), -0.2), FOOT, -10.3, C.stone);
}

/** Roof: the skin stands up as a parapet round the skylights and the flat top of the core. */
function roofs(out, level) {
  for (const { ring, y, sky } of ROOFS) {
    const rim = corners(ring);
    const flat = rim.map(([x, , z]) => [x, z]);
    const inner = inset(flat, 0.4);
    const n = rim.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p = [inner[i][0], rim[i][1], inner[i][1]];
      const q = [inner[j][0], rim[j][1], inner[j][1]];
      facing(out, 'slate', [rim[i], rim[j], q], [0, 1, 0], C.cap);
      facing(out, 'slate', [rim[i], q, p], [0, 1, 0], C.cap);
      const inward = [q[2] - p[2], 0, p[0] - q[0]];
      facing(out, 'slate', [[q[0], y, q[2]], [p[0], y, p[2]], p, q], inward, C.cap);
    }
    const skylit = sky && level > 0;
    const core = inset(inner, skylit ? 0.95 : 0.01);
    if (skylit)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const [a, b, c, d] = [inner[i], inner[j], core[j], core[i]].map((p) => [p[0], y, p[1]]);
        facing(out, 'glass', [a, b, c, d], [0, 1, 0], C.skylight);
        if (level < 2) continue;
        const count = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6));
        for (let k = 1; k < count; k++) {
          const [s, e] = [mix(a, b, k / count), mix(d, c, k / count)];
          const F = wallFace([s[0], s[2]], [e[0], e[2]]);
          fbox(out, 'metal', F, 0, F.length, y, y + 0.1, -0.04, 0.04, C.steel);
        }
      }
    extrude(out, 'concrete', core, y - 0.2, y + (skylit ? 0.45 : 0.05), C.concrete, {
      topSlot: 'roof',
      topColor: C.roof,
    });
  }
  // Lift housing and mast on the library.
  const F = wallFace([9.6, -0.6], [13.4, -3.4]);
  fbox(out, 'slate', F, 0, F.length, 16.5, 20.3, -3.2, 0, C.cap);
  if (level > 1) {
    const M = wallFace([11.4, 0.3], [11.5, 0.3]);
    fbox(out, 'metal', M, 0, 0.1, 16.5, 24.6, -0.1, 0, C.steel);
  }
}

/** Railing along one line, `y` at its foot. */
function railing(out, from, to, y, level) {
  if (level < 1) return;
  const F = wallFace(from, to);
  fbox(out, 'metal', F, 0, F.length, y + 1.02, y + 1.08, -0.05, 0.03, C.steel);
  if (level < 2) return;
  const count = Math.round(F.length / 1.5);
  for (let i = 0; i <= count; i++) {
    const u = 0.03 + (i * (F.length - 0.06)) / count;
    fbox(out, 'metal', F, u - 0.025, u + 0.025, y, y + 1.02, -0.035, 0.015, C.steel);
  }
  if (level === 3)
    for (const h of [0.25, 0.5, 0.75])
      fbox(out, 'metal', F, 0, F.length, y + h, y + h + 0.03, -0.022, 0.008, C.steel);
}

/** The square is the roof of a hall between the blocks; two gaps look over the valley. */
function platform(out, level) {
  const back = (d) =>
    SQUARE.map((p) => {
      const at = EDGES.flat().indexOf(p);
      if (at < 0) return p;
      const F = wallFace(...EDGES[at >> 1]);
      const [x, , z] = F.P(at % 2 ? F.length : 0, 0, d);
      return [x, z];
    });
  extrude(out, 'concrete', SQUARE, -1.25, 0, C.concrete, { topSlot: 'deck', topColor: C.deck });
  extrude(out, 'concrete', back(-0.25), -1.4, -1.25, C.concrete, { top: false });
  extrude(out, 'concrete', back(-0.05), -1.65, -1.4, C.lip);
  extrude(out, 'concrete', back(-0.75), -3.4, -1.65, C.concrete, { top: false });
  extrude(out, 'concrete', back(-0.12), -9, -3.4, C.concrete);
  extrude(out, 'stone', back(0), FOOT, -8.9, C.stone);
  EDGES.forEach(([a, b], e) => {
    const F = wallFace(a, b);
    railing(out, a, b, 0, level);
    if (level < 1) return;
    const L = F.length;
    const P = (u, y) => F.P(u, y, -0.7);
    quad4(out, 'glass', P(0, -3.4), P(L, -3.4), P(L, -1.65), P(0, -1.65), C.dark);
    // Screen of thin upright slats, none quite plumb.
    const count = level === 1 ? 8 : level === 2 ? 26 : 62;
    const w = level === 1 ? 0.5 : level === 2 ? 0.14 : 0.06;
    for (let i = 0; i < count; i++) {
      const u = 0.2 + ((i + 0.2 + 0.6 * chance(e, i, 7)) * (F.length - 0.4)) / count;
      const lean = (chance(e, i, 8) - 0.5) * (level === 1 ? 0 : 0.3);
      const v = Math.min(Math.max(u + lean, 0.1), F.length - 0.1);
      const d = -0.45 + 0.12 * (i % 3);
      quad4(
        out,
        'metal',
        F.P(u - w / 2, -3.4, d),
        F.P(u + w / 2, -3.4, d),
        F.P(v + w / 2, -1.65, d),
        F.P(v - w / 2, -1.65, d),
        C.slat,
      );
    }
  });
  for (const [a, b] of RAILS) railing(out, a, b, 0, level);
  if (level < 2) return;
  for (const [x, z] of SEATS) {
    const F = wallFace([x, z], [x + 0.37, z + 0.26]);
    fbox(out, 'concrete', F, 0, 0.45, 0, 0.45, -0.45, 0, C.lip);
  }
  // Yellow door in the orange wall of the auditorium.
  const [p, q] = [V.SR, V.SJ];
  const D = wallFace([p[0], p[2]], [q[0], q[2]]);
  const side = Math.sign(D.P(0, 0, 1)[2] - D.P(0, 0, 0)[2]) > 0 ? -1 : 1;
  fbox(
    out,
    'metal',
    D,
    1,
    2,
    0,
    2.05,
    Math.min(0, side * 0.06),
    Math.max(0, side * 0.06),
    C.yellow,
  );
}

function build(out, level) {
  platform(out, level);
  skins(out, level);
  feet(out, level);
  roofs(out, level);
}

const finish = (level, maxTriangles) => (target) =>
  layered(
    outward((out) => build(out, level), { grade: 0, maxTriangles }),
    { over: ['glass', 'metal', 'flecks'], grade: 0 },
  )(target);
export const buildSkyline = finish(0, 1_000);
export const buildDistrict = finish(1, 4_000);
export const buildStreet = finish(2, 16_000);
export const buildMaster = finish(3, 64_000);

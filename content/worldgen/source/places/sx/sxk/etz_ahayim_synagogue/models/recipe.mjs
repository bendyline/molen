// Etz Ahayim Synagogue: A high white street wall with a grey-green double door between two gilt-capitaled columns under a round dark fan window and the Star of David; the synagogue hall stands behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'etz_ahayim_synagogue',
  title: 'Etz Ahayim Synagogue',
  anchor: [29.02559534,41.04817081],
  heading: 90,
  description: 'A high white street wall with a grey-green double door between two gilt-capitaled columns under a round dark fan window and the Star of David; the synagogue hall stands behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'e9e8e2', trim: 'd6d2c6', roof: '9a5a44', base: 'bdb8ac', door: '8d9478', glass: '23282a', gold: 'c9a040' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { ring: [[-13,-20],[-13,16],[1,10],[8,-2],[-2,-14]] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[-4.11,21.77],[0.81,18.34],[0.28,17.58],[-4.64,21.01]] },
      h: 5.7,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.01
    }
  ],
  parts: [
    { t: 'wall', path: [[-14.64,28.72],[-4.3,21.51]], h: 4.2, thick: 0.5 },
    { t: 'wall', path: [[0.62,18.07],[10.97,10.86]], h: 4.2, thick: 0.5 },
    {
      t: 'wall',
      path: [[11.5,11.1],[18,1.6],[7.9,-11.4],[-2.7,-19.1],[-10.1,-25.8],[-18,-28.5],[-18,-10.8],[-18.5,2.1],[-18,21.4],[-14.6,29.3]],
      h: 3.6,
      thick: 0.5
    },
    { t: 'box', at: [-1.49,0,20.28], size: [2.7,4,0.16], color: '8d9478', deg: -34.9 },
    { t: 'box', at: [-1.44,0.2,20.36], size: [0.08,3.6,0.04], color: '6d745c', deg: -34.9 },
    { t: 'box', at: [-2.65,0,21.51], size: [0.42,4,0.42], color: 'd9d8d4', deg: -34.9 },
    { t: 'box', at: [0.06,0,19.63], size: [0.42,4,0.42], color: 'd9d8d4', deg: -34.9 },
    { t: 'box', at: [-2.65,3.6,21.51], size: [0.55,0.4,0.55], color: 'c9a040', deg: -34.9 },
    { t: 'box', at: [0.06,3.6,19.63], size: [0.55,0.4,0.55], color: 'c9a040', deg: -34.9 },
    { t: 'box', at: [-1.38,4,20.45], size: [4.2,0.45,0.55], color: 'd6d2c6', deg: -34.9 },
    { t: 'box', at: [-1.49,4.45,20.28], size: [2.9,0.75,0.1], color: '23282a', deg: -34.9 },
    { t: 'box', at: [-1.49,5.2,20.28], size: [2.3,0.4,0.1], color: '23282a', deg: -34.9 },
    { t: 'box', at: [-1.49,5.6,20.28], size: [1.4,0.3,0.1], color: '23282a', deg: -34.9 },
    {
      t: 'rods',
      color: 'e4e0d6',
      lines: [
        [[-2.79,4.4,21.49],[-2.72,4.940779740156159,21.44],0.22],
        [[-2.72,4.940779740156159,21.44],[-2.51,5.428624191511828,21.3],0.22],
        [[-2.51,5.428624191511828,21.3],[-2.19,5.815779740156159,21.08],0.22],
        [[-2.19,5.815779740156159,21.08],[-1.79,6.064348903516519,20.8],0.22],
        [[-1.79,6.064348903516519,20.8],[-1.35,6.15,20.49],0.22],
        [[-1.35,6.15,20.49],[-0.91,6.064348903516519,20.18],0.22],
        [[-0.91,6.064348903516519,20.18],[-0.51,5.815779740156159,19.9],0.22],
        [[-0.51,5.815779740156159,19.9],[-0.19,5.428624191511829,19.68],0.22],
        [[-0.19,5.428624191511829,19.68],[0.02,4.940779740156159,19.54],0.22],
        [[0.02,4.940779740156159,19.54],[0.09,4.4,19.49],0.22]
      ]
    },
    {
      t: 'rods',
      color: 'c9c5b8',
      lines: [
        [[-3.13,4.4,21.61],[-3.05,5.04893568818739,21.55],0.22],
        [[-3.05,5.04893568818739,21.55],[-2.8,5.634349029814194,21.38],0.22],
        [[-2.8,5.634349029814194,21.38],[-2.42,6.098935688187391,21.11],0.22],
        [[-2.42,6.098935688187391,21.11],[-1.94,6.397218684219823,20.78],0.22],
        [[-1.94,6.397218684219823,20.78],[-1.41,6.5,20.41],0.22],
        [[-1.41,6.5,20.41],[-0.87,6.397218684219823,20.03],0.22],
        [[-0.87,6.397218684219823,20.03],[-0.39,6.098935688187391,19.7],0.22],
        [[-0.39,6.098935688187391,19.7],[-0.01,5.634349029814194,19.43],0.22],
        [[-0.01,5.634349029814194,19.43],[0.23,5.04893568818739,19.26],0.22],
        [[0.23,5.04893568818739,19.26],[0.32,4.4,19.2],0.22]
      ]
    },
    {
      t: 'rods',
      color: 'dcd8ce',
      lines: [
        [[-1.31,4.25,20.54],[-2.37,4.908286224622342,21.28],0.05],
        [[-1.31,4.25,20.54],[-1.95,5.474275491977922,20.99],0.05],
        [[-1.31,4.25,20.54],[-1.31,5.7,20.54],0.05],
        [[-1.31,4.25,20.54],[-0.67,5.474275491977922,20.1],0.05],
        [[-1.31,4.25,20.54],[-0.25,4.908286224622342,19.81],0.05]
      ]
    },
    { t: 'box', at: [-1.66,6.3,20.04], size: [1.1,0.95,0.5], color: 'e9e8e2', deg: -34.9 },
    {
      t: 'rods',
      color: '5a5648',
      lines: [
        [[-1.24,7.17,20.65],[-1.53,6.54,20.86],0.06],
        [[-1.53,6.54,20.86],[-0.94,6.54,20.44],0.06],
        [[-0.94,6.54,20.44],[-1.24,7.17,20.65],0.06],
        [[-1.24,6.33,20.65],[-0.94,6.96,20.44],0.06],
        [[-0.94,6.96,20.44],[-1.53,6.96,20.86],0.06],
        [[-1.53,6.96,20.86],[-1.24,6.33,20.65],0.06]
      ]
    },
    { t: 'rods', color: '6a6a64', lines: [[[-1.72,7.25,19.95],[-1.72,8,19.95],0.06]] }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

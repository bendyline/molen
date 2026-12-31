// Cathedral Basilica of St. Dionysius the Areopagite: The Catholic cathedral basilica of St Dionysius in Athens: a neo-Renaissance church of pale stone with an open loggia of five arches under a balustraded terrace and a raised nave gable with three round-headed windows and a cross behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_basilica_of_st_dionysius_the_areopagite',
  title: 'Cathedral Basilica of St. Dionysius the Areopagite',
  anchor: [23.7347126,37.9791539],
  heading: 57,
  description: 'The Catholic cathedral basilica of St Dionysius in Athens: a neo-Renaissance church of pale stone with an open loggia of five arches under a balustraded terrace and a raised nave gable with three round-headed windows and a cross behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ddd2bc', trim: 'eae4d6', roof: 'a8705a', base: 'b4aa98', glass: '34383e', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.2,2,14.8,35,0] },
      h: 16.5,
      floors: [10,6.5],
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.45, surround: 'arch', rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'ddd2bc' }
    },
    {
      of: { rect: [-9.9,2.2,6,35.4,0] },
      h: 10.6,
      floors: [5.5,5],
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.45, surround: 'arch' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 14 },
      y: 0.02
    },
    {
      of: { rect: [10.3,2.2,6,35.4,0] },
      h: 10.6,
      floors: [5.5,5],
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.45, surround: 'arch' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 14 },
      y: 0.02
    },
    {
      of: { apse: [0.2,-15.5,7,270,9,1] },
      h: 14,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.45, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'spire', rise: 3 },
      y: 0.02
    },
    { of: { rect: [0.3,22.6,26.6,6.4,0] }, h: 11, hidden: true }
  ],
  parts: [
    { t: 'arcade', mass: 4, edge: 0, depth: 0, h: 9.6, bay: 5.2, w: 4.1, open: 8.4, thick: 0.7, color: 'eae4d6' },
    { t: 'arcade', mass: 4, edge: 1, depth: 0, h: 9.6, bay: 5.2, w: 3.6, open: 8, thick: 0.7, color: 'eae4d6' },
    { t: 'arcade', mass: 4, edge: 3, depth: 0, h: 9.6, bay: 5.2, w: 3.6, open: 8, thick: 0.7, color: 'eae4d6' },
    { t: 'box', at: [0.3,9.6,22.6], size: [27.2,1,7], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-12.9,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-11.93,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-10.96,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.99,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.02,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-8.05,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-7.08,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.11,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.140000000000001,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.17,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.200000000000001,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.2300000000000004,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.2599999999999998,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.2900000000000009,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.6799999999999997,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.6499999999999986,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [2.619999999999999,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.589999999999998,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.5600000000000005,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [5.529999999999999,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.499999999999998,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.470000000000001,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [8.44,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.409999999999998,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [10.38,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [11.35,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [12.319999999999999,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.289999999999997,10.6,25.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.3,11.6,25.8], size: [27,0.22,0.4], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,19.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,20.85], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,21.900000000000002], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,22.950000000000003], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,24], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,10.6,25.05], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-13,11.6,22.6], size: [0.36,0.22,6.4], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,19.8], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,20.85], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,21.900000000000002], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,22.950000000000003], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,24], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,10.6,25.05], size: [0.24,1,0.24], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [13.6,11.6,22.6], size: [0.36,0.22,6.4], color: 'eae4d6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2,11.9,19.56], size: [1.4,2.7,0.1], color: '34383e', slot: 'glass', deg: 0 },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '34383e',
      faces: [
        [[-2.7,14.6,19.56],[-2.6467156727579004,14.867878402655563,19.56],[-2.494974746830583,15.094974746830584,19.56],[-2.2678784026555627,15.246715672757901,19.56],[-2,15.299999999999999,19.56],[-1.7321215973444373,15.246715672757901,19.56],[-1.5050252531694168,15.094974746830584,19.56],[-1.3532843272420993,14.867878402655563,19.56],[-1.3,14.6,19.56]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'eae4d6',
      lines: [
        [[-2.85,14.6,19.6],[-2.7852976026345937,14.925280917510326,19.6],0.12],
        [[-2.7852976026345937,14.925280917510326,19.6],[-2.601040764008565,15.201040764008566,19.6],0.12],
        [[-2.601040764008565,15.201040764008566,19.6],[-2.325280917510326,15.385297602634594,19.6],0.12],
        [[-2.325280917510326,15.385297602634594,19.6],[-2,15.45,19.6],0.12],
        [[-2,15.45,19.6],[-1.6747190824896736,15.385297602634594,19.6],0.12],
        [[-1.6747190824896736,15.385297602634594,19.6],[-1.3989592359914345,15.201040764008566,19.6],0.12],
        [[-1.3989592359914345,15.201040764008566,19.6],[-1.2147023973654063,14.925280917510326,19.6],0.12],
        [[-1.2147023973654063,14.925280917510326,19.6],[-1.15,14.6,19.6],0.12]
      ]
    },
    { t: 'box', at: [0.2,11.9,19.56], size: [1.4,2.7,0.1], color: '34383e', slot: 'glass', deg: 0 },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '34383e',
      faces: [
        [[-0.49999999999999994,14.6,19.56],[-0.44671567275790064,14.867878402655563,19.56],[-0.29497474683058317,15.094974746830584,19.56],[-0.06787840265556278,15.246715672757901,19.56],[0.20000000000000007,15.299999999999999,19.56],[0.46787840265556285,15.246715672757901,19.56],[0.6949747468305834,15.094974746830584,19.56],[0.8467156727579006,14.867878402655563,19.56],[0.8999999999999999,14.6,19.56]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'eae4d6',
      lines: [
        [[-0.6499999999999999,14.6,19.6],[-0.5852976026345937,14.925280917510326,19.6],0.12],
        [[-0.5852976026345937,14.925280917510326,19.6],[-0.4010407640085653,15.201040764008566,19.6],0.12],
        [[-0.4010407640085653,15.201040764008566,19.6],[-0.12528091751032627,15.385297602634594,19.6],0.12],
        [[-0.12528091751032627,15.385297602634594,19.6],[0.20000000000000007,15.45,19.6],0.12],
        [[0.20000000000000007,15.45,19.6],[0.5252809175103264,15.385297602634594,19.6],0.12],
        [[0.5252809175103264,15.385297602634594,19.6],[0.8010407640085655,15.201040764008566,19.6],0.12],
        [[0.8010407640085655,15.201040764008566,19.6],[0.9852976026345936,14.925280917510326,19.6],0.12],
        [[0.9852976026345936,14.925280917510326,19.6],[1.05,14.6,19.6],0.12]
      ]
    },
    { t: 'box', at: [2.4000000000000004,11.9,19.56], size: [1.4,2.7,0.1], color: '34383e', slot: 'glass', deg: 0 },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '34383e',
      faces: [
        [[1.7000000000000004,14.6,19.56],[1.7532843272420997,14.867878402655563,19.56],[1.9050252531694172,15.094974746830584,19.56],[2.1321215973444376,15.246715672757901,19.56],[2.4000000000000004,15.299999999999999,19.56],[2.667878402655563,15.246715672757901,19.56],[2.8949747468305835,15.094974746830584,19.56],[3.046715672757901,14.867878402655563,19.56],[3.1000000000000005,14.6,19.56]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'eae4d6',
      lines: [
        [[1.5500000000000003,14.6,19.6],[1.6147023973654067,14.925280917510326,19.6],0.12],
        [[1.6147023973654067,14.925280917510326,19.6],[1.798959235991435,15.201040764008566,19.6],0.12],
        [[1.798959235991435,15.201040764008566,19.6],[2.074719082489674,15.385297602634594,19.6],0.12],
        [[2.074719082489674,15.385297602634594,19.6],[2.4000000000000004,15.45,19.6],0.12],
        [[2.4000000000000004,15.45,19.6],[2.7252809175103265,15.385297602634594,19.6],0.12],
        [[2.7252809175103265,15.385297602634594,19.6],[3.001040764008566,15.201040764008566,19.6],0.12],
        [[3.001040764008566,15.201040764008566,19.6],[3.185297602634594,14.925280917510326,19.6],0.12],
        [[3.185297602634594,14.925280917510326,19.6],[3.2500000000000004,14.6,19.6],0.12]
      ]
    },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 15.2, h: 3.2, thick: 0.5, finial: 'cross', finialH: 2 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.6, hood: 'pediment' },
    { t: 'door', mass: 0, edge: 0, x: 2.4000000000000004, w: 1.5, h: 3.2 },
    { t: 'door', mass: 0, edge: 0, x: 12.4, w: 1.5, h: 3.2 }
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

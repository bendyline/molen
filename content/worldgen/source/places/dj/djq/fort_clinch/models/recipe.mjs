// Fort Clinch: Fort Clinch at the mouth of the St. Marys River: a five-sided brick fort with projecting bastions and grass ramparts round a parade ground, with the long two-storey barracks on its south side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_clinch',
  title: 'Fort Clinch',
  anchor: [-81.4543357,30.7047069],
  heading: 11,
  description: 'Fort Clinch at the mouth of the St. Marys River: a five-sided brick fort with projecting bastions and grass ramparts round a parade ground, with the long two-storey barracks on its south side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-23.8,29.02],[-0.5,41.23],[5.8,29.28],[-17.49,17.07]] },
    { ring: [[-31.47,-33.31],[-39.81,-18.34],[-28.41,-12.19],[-20.07,-27.15]] },
    { ring: [[13.56,18.09],[20.89,22.16],[27.36,9.66],[19.83,5.89]] },
    { ring: [[22.62,1.43],[30.2,5.45],[36.71,-6.8],[29.08,-11.07]] },
    { ring: [[-27.48,39.67],[-16.14,45.58],[-13.09,39.75],[-24.43,33.85]] },
    { ring: [[-16.14,45.58],[-4.54,51.43],[-1.49,45.6],[-13.09,39.75]] },
    { ring: [[-48.81,-29.67],[-48.41,-19.55],[-42.97,-19.82],[-43.37,-29.94]] }
  ],
  parts: [],
  ground: {
    x: -93.9,
    z: -112.2,
    step: 9,
    nx: 23,
    h: [-4.6,-4.6,-4.6,-4.6,-4.6,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-3.2,-1.1,-0.1,0.5,0.4,0.3,-0.1,-0.5,-0.4,-4.6,-4.6,-4.6,-4.6,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-3.6,-1.5,-0.2,0.5,0.8,0.9,0.7,0.6,0.5,-4.6,-4.6,-4.6,-4.6,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.5,-4.3,-3.9,-3.5,-2.8,-1,0.3,0.9,1.2,1.3,1.4,1.5,1.3,-4.6,-4.6,-4.6,-4.5,-4.5,-4.5,-4.2,-3.9,-3.5,-3,-2.6,-2.2,-1.8,-1.4,-1,0,0.6,1.1,1.5,1.8,2,2.1,1.9,-4.6,-4.6,-3.9,-2.3,-1.6,-1.2,-1.4,-1.7,-1.3,-0.9,-0.5,-0.5,-0.5,-0.5,-0.5,-0.1,0.5,1,1.5,2.1,2.5,2.5,2.4,-4.6,-4.6,-2.6,1.2,2.4,2.6,1.1,-0.3,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.2,0.4,1,1.8,2.2,2.5,2.5,2.5,-4.6,-4.5,-2.5,2,3.5,2.7,1.6,0.5,0,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.3,0.3,1.1,2.2,2.5,2.6,2.7,2.8,-4.6,-4.5,-3.3,1.5,4.1,3.2,2.3,1.2,0.4,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.4,0.3,1.2,2.1,2.7,3,3.2,3.3,-3.6,-2.6,-1.4,2.5,4.8,4.3,3.5,2.1,0.9,-0.1,-0.5,-0.5,-0.7,-0.9,-0.8,-0.5,0.5,1.5,2.1,2.8,3.5,4.1,4.3,0.6,1.8,3.2,4.8,5.5,5,4.3,2.6,1.2,0.1,-0.5,-0.5,-0.8,-1.3,-1.1,-0.6,0.4,1.4,2.3,3.2,4.2,5.1,5.3,3.4,4.1,4.7,5.3,6,5.5,4.6,2.9,1.4,0.3,-0.5,-0.5,-0.7,-1.2,-1.2,-0.7,0.2,1.2,2.4,3.6,4.7,5.8,6,3.9,4.5,5.1,5.7,6.4,6,4.8,3.3,1.6,0.5,-0.5,-0.5,-0.6,-1.1,-1.2,-0.6,0.4,1.6,2.8,3.9,5.1,6.3,6.5,4.3,4.9,5.6,6.2,6.8,6.6,5.2,3.6,2,0.9,0,-0.5,-1,-1.3,-1.3,-0.3,0.8,1.9,3.1,4.3,5.4,6.6,7,4.7,5.3,6,6.6,7.1,7.1,5.8,4.4,2.9,1.7,0.8,-0.2,-1.2,-1.4,-1.2,-0.3,0.6,2,3.4,4.5,5.7,6.9,7.4,4.9,5.7,6.4,7,7.3,7.4,6.3,5.2,3.9,2.7,1.6,0.4,-0.9,-1.2,-0.8,-0.2,0.5,2,3.5,4.7,6,6.9,7.4,4.9,6,6.7,7.1,7.1,7,6.5,6.1,5,4,2.6,1.1,-0.4,-1.1,-0.7,-0.1,0.8,2,3.2,4.7,6.4,6.9,7.3,4.7,5.5,6,6.5,6.6,6.6,6.5,6.5,5.8,4.9,3.4,2,0.5,-0.7,-0.6,-0.2,1,2.2,3.6,5,6.2,6.6,6.7,4.5,5,5.4,5.8,6.2,6.3,6.5,6.5,6.1,5.5,4.3,2.9,1.5,0.1,0.1,0.2,1.4,2.7,4.3,5.6,6.3,6.5,6.5,4.4,4.7,4.8,5.2,5.6,6.1,6.5,6.6,6.6,6.1,5.3,4.2,2.9,1.5,1,0.7,2,3.4,4.9,6,6.3,6.5,6.5,4.3,4.4,4.3,4.6,5,5.7,6.5,6.9,7.2,6.8,6.3,5.4,4.4,3.2,2.6,2.4,3.4,4.8,5.8,6.5,6.5,6.2,6,3.8,3.8,3.7,3.9,4.4,5.3,6.4,6.9,7.4,7.5,7.5,6.7,5.8,4.9,4.4,4.2,4.9,5.9,6.5,7,6.5,5.7,5.1,3.3,3.3,3.4,3.8,4.6,5.5,6.3,6.8,7.3,8,8.8,8.1,7.5,7,6.6,6.5,6.6,7.1,7.4,7.4,6.5,5.4,4.6,2.9,2.8,3.1,3.7,4.8,5.8,6.5,7.2,8.1,9,9.7,9.6,9.3,9,8.8,8.5,8.3,8.2,7.8,7.2,6.2,5.1,4.2,2.5,2.5,3.1,4,5.2,6.3,6.9,7.6,8.9,9.9,10.5,10.6,10.5,10.4,10.5,10.3,10,9.3,8.3,7.2,5.9,4.7,3.8]
  }
};

const design = {
  bury: 1.5,
  tone: {
    wall: '94493a',
    wall2: '8f7a5e',
    roof2: '87905a',
    trim: 'e6e1d6',
    roof: '9a9c98',
    base: '7f4a3c',
    glass: '5b6670',
    door: '2e2a28'
  },
  mat: { wall: 'brick', wall2: 'brick', trim: 'stone_limestone', roof: 'slate', roof2: 'gravel', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { bay: 2.85, w: 1.05, h: 0.56, lights: [2,4], surround: 'lintel', frame: 'e8e4da' },
      faces: {
        "1": { bay: 4.6, w: 0.95, h: 0.52, lights: [2,4], surround: 'lintel' },
        "3": { bay: 4.6, w: 0.95, h: 0.52, lights: [2,4], surround: 'lintel' }
      },
      base: { h: 0.5, out: 0.05 },
      courses: true,
      courseColor: '84402f',
      cornice: 'eaves',
      corniceColor: 'c9c2b4',
      roof: { type: 'gable', pitch: 27, over: 0.15, verge: 'coped', trim: '94493a' }
    },
    {
      of: 'plan:1',
      h: 7.4,
      floors: 2,
      face: { bay: 3.4, w: 1, h: 0.52, lights: [2,3], surround: 'lintel' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: 'plan:2',
      h: 4.2,
      floors: 1,
      face: { bay: 3.4, w: 1, h: 0.5, lights: [2,3], surround: 'lintel' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: 'plan:3',
      h: 4.2,
      floors: 1,
      face: { bay: 3.4, w: 1, h: 0.5, lights: [2,3], surround: 'lintel' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: 'plan:4',
      h: 3.8,
      floors: 1,
      face: { bay: 3.2, w: 0.9, h: 0.5, surround: 'lintel' },
      roof: { type: 'gable', pitch: 27 }
    },
    {
      of: 'plan:5',
      h: 3.8,
      floors: 1,
      face: { bay: 3.2, w: 0.9, h: 0.5, surround: 'lintel' },
      roof: { type: 'gable', pitch: 27 }
    },
    {
      of: 'plan:6',
      h: 3.8,
      floors: 1,
      face: { bay: 3.2, w: 0.9, h: 0.5, surround: 'lintel' },
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: { ring: [[62.5,-41],[64.4,-40],[10.6,65.5],[8.7,64.5]] },
      y: -1.5,
      h: 6.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', slot: 'wall' }
    },
    {
      of: { ring: [[7,66],[8,64.1],[-60,29.6],[-61,31.4]] },
      y: -1.5,
      h: 6.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', slot: 'wall' }
    },
    {
      of: { circle: [4,-97,11,6,12] },
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3, h: 0.3, w: 0.4 },
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '84402f', slot: 'wall2', color: '9a8a72' }
    },
    {
      of: { circle: [88,-55,11,6,72] },
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3, h: 0.3, w: 0.4 },
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '84402f', slot: 'wall2', color: '9a8a72' }
    },
    {
      of: { circle: [13,76,11,6,0] },
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3, h: 0.3, w: 0.4 },
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '84402f', slot: 'wall2', color: '9a8a72' }
    },
    {
      of: { circle: [-73,44,11,6,48] },
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3, h: 0.3, w: 0.4 },
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '84402f', slot: 'wall2', color: '9a8a72' }
    },
    {
      of: { circle: [-79,-54,11,6,-24] },
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 3, h: 0.3, w: 0.4 },
      cornice: 'simple',
      corniceColor: '84402f',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '84402f', slot: 'wall2', color: '9a8a72' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 3.9,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'flat',
      color: '2e2a28',
      lights: [1,2]
    },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 12.95,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'flat',
      color: 'e6e1d6',
      lights: [1,2]
    },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 22.4,
      w: 1.25,
      h: 3,
      head: 'flat',
      surround: 'flat',
      color: '2e2a28',
      lights: [1,2]
    },
    {
      t: 'chimneys',
      at: [[-23,27.4,13.6,1.5,1,27.6],[-18.3,18.6,13.6,1.5,1,27.6],[0.2,39.9,13.6,1.5,1,27.6],[4.9,31,13.6,1.5,1,27.6],[-10.8,23.4,13.6,1.1,0.9,27.6],[-4.4,27.2,13.2,1.1,0.9,27.6],[-13.4,31.4,13.2,1.4,0.8,27.6]],
      color: '8a4335',
      pots: 0
    },
    {
      t: 'rampart',
      path: [[-71,-39],[-70,38]],
      closed: false,
      h: 5.2,
      batter: 0.3,
      parapet: { t: 1.2, h: 0.9 },
      walk: 6,
      slope: 8,
      color: '94493a',
      top: '87905a'
    },
    {
      t: 'rampart',
      path: [[-2,-90],[-64,-53]],
      closed: false,
      h: 5.2,
      batter: 0.3,
      parapet: { t: 1.2, h: 0.9 },
      walk: 6,
      slope: 8,
      color: '94493a',
      top: '87905a'
    },
    {
      t: 'rampart',
      path: [[80,-53],[10,-90]],
      closed: false,
      h: 5.2,
      batter: 0.3,
      parapet: { t: 1.2, h: 0.9 },
      walk: 6,
      slope: 8,
      color: '94493a',
      top: '87905a'
    },
    {
      t: 'gate',
      at: [36,12.5],
      deg: -63,
      w: 7,
      h: 5.8,
      thick: 3.4,
      arches: [{"w":3,"h":4.2,"head":"segment"}],
      trim: '84402f'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2c2e30',
      at: [[-66,4.6499999999999995,-24,3.2,0.55,0.6,0],[-65,4.6499999999999995,-6,3.2,0.55,0.6,0],[-65,4.6499999999999995,12,3.2,0.55,0.6,0],[-49,4.6499999999999995,-57,3.2,0.55,0.6,60],[-30,4.6499999999999995,-68,3.2,0.55,0.6,60],[-12,4.6499999999999995,-79,3.2,0.55,0.6,60],[24,4.6499999999999995,-78,3.2,0.55,0.6,-62],[44,4.6499999999999995,-67,3.2,0.55,0.6,-62]]
    },
    { t: 'wall', path: [[13,-48],[34,-37],[30,-29],[9,-40],[13,-48]], thick: 0.8, h: 1.6, color: '8f5042' },
    { t: 'wall', path: [[-24,-55],[-5,-66]], thick: 0.8, h: 1.5, color: '8f5042' },
    { t: 'flag', at: [-1,0,2], h: 17, color: 'b0383c' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

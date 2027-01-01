// Sinhagad: Pune Gate of the hill fort of Sinhagad: a narrow doorway with a carved lintel and an arched panel, set back between two round bastions of dark basalt blocks, with steps leading up from the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sinhagad',
  title: 'Sinhagad',
  anchor: [73.7592165,18.3655651],
  heading: 0,
  description: 'Pune Gate of the hill fort of Sinhagad: a narrow doorway with a carved lintel and an arched panel, set back between two round bastions of dark basalt blocks, with steps leading up from the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 8,
  tone: { wall: '86735f', trim: '93806a', roof: '7d6b57', base: '8a7258', glass: '4a3f34', roof2: '9c7f56' },
  mat: { wall: 'stone_basalt', trim: 'stone_basalt', roof: 'gravel', base: 'stone_sandstone' },
  masses: [{"of":{"rect":[-7.6,0,1,1,0]},"h":3,"hidden":true}],
  parts: [
    {
      t: 'gate',
      at: [-3.2,0],
      y: 1.6,
      deg: -90,
      w: 6.8,
      h: 6.7,
      thick: 2,
      arches: [{"w":1.9,"h":3.35,"head":"flat"}],
      color: '84705b',
      slot: 'wall',
      trim: '93806a',
      cornice: 'simple'
    },
    { t: 'box', at: [-2.14,1.6,-1.22], size: [0.42,3.35,0.3], deg: -90, slot: 'trim', color: '93806a' },
    { t: 'box', at: [-2.14,1.6,1.22], size: [0.42,3.35,0.3], deg: -90, slot: 'trim', color: '93806a' },
    { t: 'box', at: [-2.1,4.95,0], size: [3.6,0.42,0.4], deg: -90, slot: 'trim', color: '9a876f' },
    { t: 'box', at: [-2.12,7.65,0], size: [5,0.24,0.28], deg: -90, slot: 'trim', color: '9a876f' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6b5a48',
      faces: [
        [[-2.1,5.75,0],[-2.1,5.75,1.55],[-2.1,6.27,1.43]],
        [[-2.1,5.75,0],[-2.1,6.27,1.43],[-2.1,6.7,1.1]],
        [[-2.1,5.75,0],[-2.1,6.7,1.1],[-2.1,7,0.59]],
        [[-2.1,5.75,0],[-2.1,7,0.59],[-2.1,7.1,0]],
        [[-2.1,5.75,0],[-2.1,7.1,0],[-2.1,7,-0.59]],
        [[-2.1,5.75,0],[-2.1,7,-0.59],[-2.1,6.7,-1.1]],
        [[-2.1,5.75,0],[-2.1,6.7,-1.1],[-2.1,6.27,-1.43]],
        [[-2.1,5.75,0],[-2.1,6.27,-1.43],[-2.1,5.75,-1.55]]
      ]
    },
    {
      t: 'turned',
      at: [-0.4,-5.9],
      slot: 'wall',
      color: '8a7661',
      layers: [[-11,5.4],[-3,4.95],[3,4.5],[8.7,3.95],[8.8,3.8]]
    },
    {
      t: 'wall',
      path: [[3.1,-5.9],[2.63,-4.15],[1.35,-2.87],[-0.4,-2.4],[-2.15,-2.87],[-3.43,-4.15],[-3.9,-5.9],[-3.43,-7.65],[-2.15,-8.93],[-0.4,-9.4],[1.35,-8.93],[2.63,-7.65]],
      closed: true,
      y: 8.6,
      h: 1.9,
      thick: 0.75,
      ragged: 0.75,
      step: 1.1,
      color: '86735f'
    },
    {
      t: 'turned',
      at: [-0.4,5.9],
      slot: 'wall',
      color: '836f5a',
      layers: [[-11,5.4],[-3,4.95],[3,4.5],[8.7,3.95],[8.8,3.8]]
    },
    {
      t: 'wall',
      path: [[3.1,5.9],[2.63,7.65],[1.35,8.93],[-0.4,9.4],[-2.15,8.93],[-3.43,7.65],[-3.9,5.9],[-3.43,4.15],[-2.15,2.87],[-0.4,2.4],[1.35,2.87],[2.63,4.15]],
      closed: true,
      y: 8.6,
      h: 1.9,
      thick: 0.75,
      ragged: 0.75,
      step: 1.1,
      color: '86735f'
    },
    { t: 'wall', path: [[-2.6,-8.6],[-12,-8.2],[-23,-5.4]], h: 7.2, thick: 2, ragged: 0.35, color: '7f6c57' },
    { t: 'wall', path: [[-4,3],[-13.5,2.6]], h: 7.4, thick: 1.4, ragged: 0.25, color: '7c6954' },
    { t: 'wall', path: [[-4,-3],[-13.5,-3]], h: 7, thick: 1.4, ragged: 0.3, color: '7c6954' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a08c74',
      at: [[-1,-6,0,1.3,7.6,3.4],[0.25,-6,0,1.3,7.3,3.4],[1.5,-6,0,1.3,7,3.4],[2.75,-6,0,1.3,6.7,4.86],[4,-6,0,1.3,6.4,5.08],[5.25,-6,0,1.3,6.1,5.300000000000001],[6.5,-6,0,1.3,5.8,5.5200000000000005],[7.75,-6,0,1.3,5.5,5.74],[9,-6,0,1.3,5.2,5.96],[10.25,-6,0,1.3,4.9,6.18],[11.5,-6,0,1.3,4.6,6.4]]
    },
    { t: 'box', at: [-5.4,-4,0], size: [4.8,5.6,3.4], deg: -90, slot: 'trim', color: '8f7c66' },
    {
      t: 'rock',
      at: [5.4,8.4],
      w: 7.4,
      d: 8.6,
      y: -2,
      h: 11.6,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      color: '9a7a54',
      seed: 4,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [8.6,5.6],
      w: 4.6,
      d: 4.4,
      y: -3,
      h: 8,
      shape: [[0,1.05],[0.4,0.95],[0.75,0.7],[1,0.3]],
      color: '94744f',
      seed: 9,
      rough: 0.12
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Hackness Martello Tower and Battery: Hackness Martello Tower on Hoy, a round tapering tower of pale sandstone with a raised door and iron stair, and Hackness Battery by the shore with its barracks, magazine and low walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hackness_martello_tower_and_battery',
  title: 'Hackness Martello Tower and Battery',
  anchor: [-3.14682,58.803927],
  heading: -0.694473,
  description: 'Hackness Martello Tower on Hoy, a round tapering tower of pale sandstone with a raised door and iron stair, and Hackness Battery by the shore with its barracks, magazine and low walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -233.9,
    z: -93.9,
    step: 11,
    nx: 24,
    h: [-4.2,-5.3,-5.7,-5.8,-5.7,-5.4,-5.3,-5.4,-5.4,-5.4,-5.3,-5.2,-5.2,-5.2,-5.1,-4.9,-4.9,-4.9,-4.7,-4.6,-4.6,-4.7,-4.7,-4.6,-5.3,-5.5,-5.5,-5.5,-5.4,-5.3,-5.2,-5.2,-5.1,-5.1,-5.1,-5,-4.9,-4.8,-4.8,-4.6,-4.6,-4.5,-4.4,-4.3,-4.2,-4.3,-4.2,-4.2,-5.4,-5.3,-5.3,-5.2,-5.1,-5,-4.9,-4.8,-4.8,-4.8,-4.7,-4.6,-4.6,-4.5,-4.4,-4.3,-4.2,-4.1,-4,-4,-3.9,-3.8,-3.8,-3.8,-5.2,-5,-4.9,-4.8,-4.7,-4.6,-4.6,-4.5,-4.4,-4.3,-4.3,-4.3,-4.2,-4.1,-4,-3.9,-3.8,-3.7,-3.6,-3.5,-3.4,-3.3,-3.3,-3.2,-4.9,-4.7,-4.5,-4.4,-4.4,-4.3,-4.2,-4.1,-4,-3.9,-3.8,-3.9,-3.8,-3.7,-3.6,-3.5,-3.4,-3.2,-3.1,-3,-2.9,-2.8,-2.7,-2.6,-4.5,-4.3,-4.2,-4.1,-4,-3.9,-3.8,-3.7,-3.6,-3.6,-3.5,-3.4,-3.3,-3.3,-3.2,-3.1,-3,-2.8,-2.6,-2.4,-2.4,-2.2,-2.1,-2,-4.1,-3.9,-3.8,-3.7,-3.6,-3.5,-3.5,-3.4,-3.3,-3.2,-3.1,-2.9,-2.9,-2.8,-2.7,-2.6,-2.5,-2.3,-2.1,-1.9,-1.7,-1.5,-1.5,-1.4,-3.8,-3.6,-3.4,-3.3,-3.1,-3.1,-3,-2.9,-2.8,-2.7,-2.6,-2.5,-2.4,-2.3,-2.1,-2.1,-1.9,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.6,-3.3,-3.1,-3,-2.8,-2.7,-2.6,-2.6,-2.5,-2.3,-2.3,-2.1,-2,-1.9,-1.8,-1.7,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.1,0,-2.9,-2.7,-2.5,-2.5,-2.3,-2.2,-2.1,-2,-1.9,-1.8,-1.6,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.7,-0.5,-0.2,0.1,0.2,0.5,0.6,-2.5,-2.4,-2.2,-2,-1.8,-1.7,-1.6,-1.5,-1.3,-1.3,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,0,0.3,0.6,0.8,1,1.2]
  }
};

const design = {
  tone: { wall: 'a9916c', roof: '565c62', trim: 'bca884', base: '8f8268', door: '6b3a2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_drywall' },
  front: 0,
  masses: [
    {
      of: { ring: [[-215.7,-71.4],[-199.9,-72.8],[-198.9,-64.9],[-214.9,-63.6]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.7, h: 0.4, frame: 'd9d5ca' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, verge: 'coped' }
    },
    {
      of: { ring: [[-212.8,-65.5],[-206.3,-65.8],[-205.2,-59.8],[-212.2,-59.3]] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 0.7, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, verge: 'coped' }
    },
    {
      of: { ring: [[-212.1,-48.4],[-212.9,-55.6],[-203.6,-55.4],[-203.5,-49]] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      roof: { type: 'hip', pitch: 24, color: '5d7040' }
    },
    {
      of: { ring: [[-206,-27],[-207,-34.4],[-201,-35],[-201,-27.6]] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      roof: { type: 'gable', pitch: 28 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[-0.8,7.35],[0.5,7.15],[11.4,5.95],[11.6,6.1],[12,6.1],[12.7,5.75],[12.75,4.4]],
      color: 'a9916c',
      n: 32,
      slot: 'wall'
    },
    { t: 'turned', at: [0,0], layers: [[11.35,5.98],[11.45,6.2],[11.65,6.2]], color: '9a8564', n: 32, near: 1 },
    { t: 'box', near: 1, at: [0,4.9,6.55], size: [1.7,2.35,0.5], color: '8f7b5c', deg: 0 },
    { t: 'box', near: 1, at: [0,4.95,6.8], size: [1.15,1.85,0.1], color: '5a2f24', deg: 0 },
    {
      t: 'sheet',
      near: 1,
      color: '5a2f24',
      faces: [
        [[-0.575,6.8,6.86],[-0.531,7.01,6.86],[-0.407,7.189,6.86],[-0.22,7.308,6.86],[0,7.35,6.86],[0.22,7.308,6.86],[0.407,7.189,6.86],[0.531,7.01,6.86],[0.575,6.8,6.86]]
      ]
    },
    { t: 'box', near: 1, at: [3.3,7.3,5.55], size: [0.7,0.95,0.3], color: '23211f', deg: -31 },
    { t: 'box', near: 1, at: [0,4.75,7], size: [1.6,0.14,1.1], color: '4a4c48', deg: 0 },
    {
      t: 'rods',
      color: '4a4c48',
      lines: [
        [[-1.3299999999999998,0,9.9],[-0.7,4.8,7.45],0.09],
        [[-0.7,4.75,7.45],[-0.7,0,7.6],0.08],
        [[-1.3299999999999998,1,9.9],[-0.7,5.8,7.45],0.04],
        [[-0.7,5.8,7.45],[-0.7,5.8,6.5],0.04],
        [[1.3299999999999998,0,9.9],[0.7,4.8,7.45],0.09],
        [[0.7,4.75,7.45],[0.7,0,7.6],0.08],
        [[1.3299999999999998,1,9.9],[0.7,5.8,7.45],0.04],
        [[0.7,5.8,7.45],[0.7,5.8,6.5],0.04]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: '4a4c48',
      lines: [
        [[-1.293,0.282,9.756],[1.293,0.282,9.756],0.05],
        [[-1.256,0.565,9.612],[1.256,0.565,9.612],0.05],
        [[-1.219,0.847,9.468],[1.219,0.847,9.468],0.05],
        [[-1.182,1.129,9.324],[1.182,1.129,9.324],0.05],
        [[-1.145,1.412,9.179],[1.145,1.412,9.179],0.05],
        [[-1.108,1.694,9.035],[1.108,1.694,9.035],0.05],
        [[-1.071,1.976,8.891],[1.071,1.976,8.891],0.05],
        [[-1.034,2.259,8.747],[1.034,2.259,8.747],0.05],
        [[-0.996,2.541,8.603],[0.996,2.541,8.603],0.05],
        [[-0.959,2.824,8.459],[0.959,2.824,8.459],0.05],
        [[-0.922,3.106,8.315],[0.922,3.106,8.315],0.05],
        [[-0.885,3.388,8.171],[0.885,3.388,8.171],0.05],
        [[-0.848,3.671,8.026],[0.848,3.671,8.026],0.05],
        [[-0.811,3.953,7.882],[0.811,3.953,7.882],0.05],
        [[-0.774,4.235,7.738],[0.774,4.235,7.738],0.05],
        [[-0.737,4.518,7.594],[0.737,4.518,7.594],0.05]
      ],
      near: 1
    },
    { t: 'rods', color: 'e8e6e0', lines: [[[0.5,12.7,1.5],[0.5,19.5,1.5],0.09]], near: 1 },
    { t: 'rods', color: '2b2b2a', lines: [[[-1.2,13.1,-1],[-3.6,13.6,-4.6],0.28]], near: 1 },
    { t: 'turned', at: [-1.4,-1.3], layers: [[12.7,0.9],[13.1,0.8]], color: '3a3937', n: 10, near: 1 },
    {
      t: 'wall',
      slot: 'base',
      path: [[-228,-38],[-229,-70],[-222,-84],[-206,-89],[-192,-84],[-184,-68],[-184,-40]],
      thick: 1.6,
      h: 1.8
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      at: [[-206,0,-84.5,2.4,1.2,1.6,0],[-221,0,-79,2.4,1.2,1.6,-35],[-191,0,-79,2.4,1.2,1.6,35]]
    },
    { t: 'flag', near: 1, at: [-193,-50], h: 14 },
    {
      t: 'chimneys',
      near: 1,
      at: [[-214.6,-67.4,7.2,0.8,0.8,0],[-200.4,-69,7.2,0.8,0.8,0],[-208.9,-60.6,6.6,0.7,0.7,0]]
    },
    { t: 'door', near: 1, at: [-202.1,-64.6], deg: -4.6, w: 1, h: 2.1, color: '5a4636' },
    { t: 'door', near: 1, at: [-208,-48.6], deg: -4, w: 1.2, h: 1.9, color: '1d1b19' }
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

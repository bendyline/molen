// Cape Agulhas: The southernmost point of Africa: a low stone marker with a brass plaque on the rocky shore, where the Atlantic and the Indian Ocean are said to meet, and behind it the round monument with a raised map of the continent.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_agulhas',
  title: 'Cape Agulhas',
  anchor: [19.999937,-34.8331357],
  heading: 0,
  description: 'The southernmost point of Africa: a low stone marker with a brass plaque on the rocky shore, where the Atlantic and the Indian Ocean are said to meet, and behind it the round monument with a raised map of the continent.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21,
    z: -80,
    step: 6,
    nx: 9,
    h: [3.2,3.2,3.2,3.2,3.5,3.8,4.1,4.1,4.1,3.1,3.2,3.2,3.2,3.5,3.8,4.1,4.1,4.1,3,3.2,3.2,3.2,3.5,3.8,4.1,4.1,4.1,2.9,3.2,3.2,3.2,3.4,3.7,3.9,3.9,3.9,2.9,3.2,3.2,3.2,3.3,3.5,3.6,3.6,3.6,2.9,3.2,3.2,3.2,3.2,3.2,3.2,3.2,3.2,2.6,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.2,2.4,2.4,2.4,2.4,2.4,2.4,2.4,2.4,1.8,2,2,2,2,2,2,2,2,1.6,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a99a82', trim: 'b9ab92', roof: 'a08f74', base: '9c8d76', glass: '6a5a3a', gold: 'b98f3c', metal: 'b98f3c' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { circle: [0,0,2.7,14] },
      h: 0.36,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'ab9d86' }
    },
    {
      of: { rect: [0,0,2.7,1.5,0] },
      h: 0.75,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a99a82' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: 'a6967e',
      faces: [
        [[-1.2,0.74,0.62],[1.2,0.74,0.62],[1.05,1.55,-0.1],[-1.05,1.55,-0.1]],
        [[1.2,0.74,-0.62],[-1.2,0.74,-0.62],[-1.05,1.55,-0.1],[1.05,1.55,-0.1]],
        [[1.2,0.74,0.62],[1.2,0.74,-0.62],[1.05,1.55,-0.1]],
        [[-1.2,0.74,-0.62],[-1.2,0.74,0.62],[-1.05,1.55,-0.1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b98f3c',
      faces: [[[-0.72,0.88,0.56],[0.72,0.88,0.56],[0.66,1.42,0.08],[-0.66,1.42,0.08]]]
    },
    { t: 'boxes', slot: 'trim', color: 'c2b69e', at: [[0,0,3.4,0.35,0.28,1.4],[-4,0,0,2,0.26,0.4],[4,0,0,2,0.26,0.4]] },
    {
      t: 'wall',
      path: [[18.5,-57],[17.94,-52.73],[16.29,-48.75],[13.67,-45.33],[10.25,-42.71],[6.27,-41.06],[2,-40.5],[-2.27,-41.06],[-6.25,-42.71],[-9.67,-45.33],[-12.29,-48.75],[-13.94,-52.73],[-14.5,-57],[-13.94,-61.27],[-12.29,-65.25],[-9.67,-68.67],[-6.25,-71.29],[-2.27,-72.94],[2,-73.5],[6.27,-72.94],[10.25,-71.29],[13.67,-68.67],[16.29,-65.25],[17.94,-61.27]],
      closed: true,
      h: 0.75,
      thick: 0.7,
      color: 'a99a82'
    },
    {
      t: 'prism',
      of: {
        ring: [[-6.28,-69.46],[-4.48,-69.42],[-0.52,-69.96],[-0.16,-68.81],[0.56,-68.41],[2.36,-67.55],[3.08,-68.27],[4.52,-68.09],[6.68,-67.84],[7.58,-67.73],[7.76,-66.86],[8.66,-65.21],[9.31,-63.62],[10.1,-62.15],[11.43,-60.89],[12.08,-60.35],[14.31,-60.85],[13.88,-59.45],[12.22,-57.29],[10.64,-55.74],[10.03,-54.12],[10.53,-51.35],[9.2,-50.09],[8.44,-49.44],[8.62,-48],[7.65,-47.21],[7.04,-45.8],[5.13,-44.33],[3.08,-44.04],[2.5,-44.47],[1.93,-46.06],[1.1,-48.29],[0.24,-51.1],[0.63,-53.4],[0.13,-54.84],[-0.77,-56.71],[-0.7,-58.01],[-1.6,-58.15],[-2.9,-58.87],[-4.19,-58.55],[-6.82,-58.19],[-8.01,-58.84],[-8.87,-59.63],[-9.88,-60.89],[-10.38,-61.86],[-10.24,-64.13],[-8.87,-66.36],[-7.58,-67.51],[-6.86,-68.66]]
      },
      h: 0.85,
      color: 'a8906c',
      top: 'b09873',
      slot: 'trim'
    },
    {
      t: 'prism',
      near: 1,
      of: { ring: [[11.54,-50.81],[13.66,-52.18],[13.99,-50.88],[12.87,-47.57],[11.72,-47.57],[11.47,-48.65]] },
      h: 0.7,
      color: 'a8906c',
      slot: 'trim'
    },
    {
      t: 'rock',
      near: 1,
      at: [9.02,-56.75],
      w: 5,
      d: 3.4,
      h: 1.5,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 2,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [9.92,-59.63],
      w: 5.4,
      d: 4,
      h: 1.6,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 3,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [6.32,-46.02],
      w: 4,
      d: 3,
      h: 1.4,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 4,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [-1.6,-67.91],
      w: 8,
      d: 2.2,
      h: 1.4,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 5,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [2,-64.13],
      w: 3.4,
      d: 3.4,
      h: 1.25,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 6,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [-0.52,-58.91],
      w: 3,
      d: 3.2,
      h: 1.25,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 7,
      slot: 'trim',
      color: 'a08762'
    },
    {
      t: 'rock',
      near: 1,
      at: [6.68,-55.49],
      w: 2.6,
      d: 5,
      h: 1.25,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      rough: 0.12,
      seed: 8,
      slot: 'trim',
      color: 'a08762'
    },
    { t: 'obelisk', at: [2,-75.6], w: 0.9, h: 2.8, slot: 'trim', color: 'b9ab92' },
    { t: 'obelisk', at: [20.6,-57], w: 0.9, h: 1.8, slot: 'trim', color: 'b9ab92' },
    { t: 'obelisk', at: [2,-38.4], w: 0.9, h: 1.8, slot: 'trim', color: 'b9ab92' },
    { t: 'obelisk', at: [-16.6,-57], w: 0.9, h: 1.8, slot: 'trim', color: 'b9ab92' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

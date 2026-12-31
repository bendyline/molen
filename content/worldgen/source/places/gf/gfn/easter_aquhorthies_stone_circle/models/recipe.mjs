// Easter Aquhorthies Stone Circle: A recumbent stone circle of pale and pinkish granite: a long flat-topped block between two 2.5 m pointed pillars on the south-south-west, nine further uprights and a low dry-stone wall round them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'easter_aquhorthies_stone_circle',
  title: 'Easter Aquhorthies Stone Circle',
  anchor: [-2.44557,57.27701102],
  heading: 24,
  description: 'A recumbent stone circle of pale and pinkish granite: a long flat-topped block between two 2.5 m pointed pillars on the south-south-west, nine further uprights and a low dry-stone wall round them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.4,
    z: -16.1,
    step: 6,
    nx: 7,
    h: [0.1,-0.2,-0.5,-0.8,-1.2,-1.5,-1.8,0.4,0.1,-0.2,-0.5,-0.9,-1.3,-1.5,0.7,0.3,0,-0.3,-0.6,-1,-1.3,1,0.7,0.3,0,-0.4,-0.7,-1.1,1.3,1,0.6,0.3,-0.1,-0.5,-0.9,1.6,1.3,0.9,0.5,0.1,-0.2,-0.6,1.9,1.5,1.1,0.8,0.4,0,-0.4]
  }
};

const design = {
  front: 0,
  masses: [],
  mat: { base: 'stone_granite', roof2: 'gravel', wall: 'stone_drywall', trim: 'stone_granite' },
  parts: [
    {
      t: 'rock',
      at: [0.642,9.178],
      w: 3.8,
      d: 0.75,
      h: 1.3,
      deg: 176,
      color: '9c8c82',
      shape: [[0,0.95],[0.5,1],[0.92,0.98],[1,0.92]],
      seed: 59,
      rough: 0.05
    },
    {
      t: 'rock',
      at: [2.983,8.914],
      w: 1.35,
      d: 0.75,
      h: 2.5,
      deg: 161.5,
      color: 'b2aea2',
      shape: [[0,1],[0.4,0.92],[0.75,0.68],[1,0.3]],
      seed: 66,
      rough: 0.06,
      lean: [-0.093,-0.013]
    },
    {
      t: 'rock',
      at: [-1.713,9.243],
      w: 1.25,
      d: 0.75,
      h: 2.5,
      deg: 190.5,
      color: 'bdb8ad',
      shape: [[0,0.92],[0.45,1],[0.8,0.8],[1,0.44]],
      seed: 73,
      rough: 0.06,
      lean: [0.103,-0.112]
    },
    {
      t: 'rock',
      at: [1.469,7.559],
      w: 1.6,
      d: 0.55,
      h: 0.6,
      deg: 257,
      color: '857a72',
      shape: [[0,1],[1,0.76]],
      seed: 80,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-0.537,7.681],
      w: 1.5,
      d: 0.55,
      h: 0.55,
      deg: 276,
      color: '8d857b',
      shape: [[0,1],[1,0.76]],
      seed: 87,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-5.79,7.15],
      w: 1.2280414464354181,
      d: 0.6081314381390257,
      h: 1.7,
      deg: 213,
      color: 'a58778',
      shape: [[0,1],[0.66,0.92],[1,0.58]],
      seed: 94,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-8.53,3.446],
      w: 1.6180593769390725,
      d: 0.6221712310853036,
      h: 1.75,
      deg: 245.9,
      color: 'aaa598',
      shape: [[0,1],[0.6,0.82],[1,0.26]],
      seed: 4,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-9.11,-1.28],
      w: 1.4950765893681819,
      d: 0.7092696845955287,
      h: 1.3,
      deg: 272.7,
      color: '95928a',
      shape: [[0,0.94],[0.62,1],[1,0.74]],
      seed: 11,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.048,-5.914],
      w: 1.4183244825828298,
      d: 0.7005604802900052,
      h: 1,
      deg: 320.5,
      color: 'a39f93',
      shape: [[0,1],[0.66,0.92],[1,0.58]],
      seed: 18,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-2.843,-8.75],
      w: 1.2906805160462682,
      d: 0.8822330818293267,
      h: 0.9,
      deg: -14.9,
      color: '8c897f',
      shape: [[0,0.88],[0.55,1],[1,0.45]],
      seed: 25,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [2.381,-8.887],
      w: 1.676414097416273,
      d: 0.7613577949457976,
      h: 1.05,
      deg: 25.6,
      color: '9f998c',
      shape: [[0,1],[0.66,0.92],[1,0.58]],
      seed: 32,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [6.837,-6.156],
      w: 1.6269895924211597,
      d: 0.7706256228557322,
      h: 1.2,
      deg: 52.9,
      color: 'aa8a7c',
      shape: [[0,1],[0.6,0.82],[1,0.26]],
      seed: 39,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [9.11,-1.28],
      w: 1.4526291231963115,
      d: 0.7699555193252308,
      h: 1.5,
      deg: 72.1,
      color: 'b0ab9e',
      shape: [[0,0.94],[0.62,1],[1,0.74]],
      seed: 46,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [7.802,4.875],
      w: 1.4664066192004157,
      d: 0.7724426740831404,
      h: 1.85,
      deg: 131,
      color: '999489',
      shape: [[0,1],[0.66,0.92],[1,0.58]],
      seed: 53,
      rough: 0.1
    },
    {
      t: 'wall',
      path: [[7.388,-9.456],[9.646,-7.138],[11.203,-4.3],[11.945,-1.15],[11.818,2.084],[10.831,5.166],[9.057,7.873],[6.623,10.007],[3.708,11.413],[0.523,11.989],[-2.699,11.692],[-5.726,10.546],[-8.336,8.632],[-10.34,6.09],[-11.591,3.106],[-12,-0.105],[-11.535,-3.308],[-10.232,-6.27],[-8.184,-8.776],[-5.541,-10.644],[-2.495,-11.738]],
      h: 0.6,
      thick: 0.6,
      color: '8d8a80'
    }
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

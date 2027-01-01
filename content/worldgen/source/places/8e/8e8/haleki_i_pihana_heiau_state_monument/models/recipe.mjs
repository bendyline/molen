// Halekiʻi-Pihana Heiau State Monument: Halekiʻi-Pihana Heiau on the ridge above Wailuku: roofless platforms of piled dark stone with low retaining walls and terraces.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haleki_i_pihana_heiau_state_monument',
  title: 'Halekiʻi-Pihana Heiau State Monument',
  anchor: [-156.4918301,20.9045785],
  heading: 48,
  description: 'Halekiʻi-Pihana Heiau on the ridge above Wailuku: roofless platforms of piled dark stone with low retaining walls and terraces.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.7,
    z: -56.7,
    step: 6,
    nx: 8,
    h: [-0.9,-2.5,-4.8,-7.5,-10.5,-13.7,-17,-19.9,0.1,-1.7,-3.5,-5.8,-8.8,-12.1,-15.5,-18.9,1,-0.8,-2.7,-4.5,-7.1,-10.4,-13.8,-17.3,1.6,0.1,-1.7,-3.8,-6.1,-8.7,-12.1,-15.2,1.6,0.7,-0.9,-3.1,-5.4,-7.8,-10.1,-13,1.6,0.6,-0.6,-2.3,-4.5,-6.7,-8.7,-10.8,1.7,0.7,-0.5,-1.8,-3.4,-5.3,-7.2,-9.4,1.9,1,-0.2,-1.4,-2.5,-3.7,-5.7,-7.7,2,1.3,0.3,-0.8,-1.8,-2.9,-3.9,-5.8,2.2,1.5,0.7,-0.1,-1.2,-2.2,-3.2,-4,2.4,1.6,0.9,0.2,-0.6,-1.8,-2.8,-3.5,2.5,1.8,1,0.3,-0.5,-1.5,-2.5,-3.3,2.4,1.8,1.2,0.3,-0.6,-1.5,-2.4,-3.4,2.4,1.8,1.1,0.2,-0.7,-1.6,-2.5,-3.5,2.4,1.7,0.9,0.1,-0.7,-1.7,-2.6,-3.6,2.3,1.6,0.8,0,-0.9,-1.8,-2.7,-3.7,1.8,1.4,0.7,-0.2,-1.1,-1.9,-2.8,-3.8,1.5,1,0.4,-0.4,-1.3,-2.1,-3,-3.8,1.1,0.6,0,-0.7,-1.5,-2.4,-3.3,-4.1,0.8,0.3,-0.3,-1,-1.8,-2.6,-3.5,-4.4]
  }
};

const design = {
  front: 0,
  tone: { wall: '6e675c', base: '6e675c', roof: '8d7658', trim: '7a7264' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-13,-50],[-13.5,-20],[-12,6]],
      h: [1.8,2.2,1.5],
      thick: 2.4,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[-13,12],[-13.5,30],[-12.5,50]],
      h: [1.4,2,1.6],
      thick: 2.4,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[12.5,-50],[13,-26],[12,-8]],
      h: [1.3,1.6,1.2],
      thick: 2,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[13,0],[13.2,28],[12.6,49]],
      h: [1.5,1.1,1.4],
      thick: 2,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[-12,-51],[0,-51.5],[11.5,-50]],
      h: [1.6,1.3,1.5],
      thick: 2.2,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[-11.5,50],[-1,51.5],[11.5,49.5]],
      h: [2,1.4,1.3],
      thick: 2.4,
      ragged: 0.3,
      step: 1.6,
      color: '6e675c'
    },
    {
      t: 'wall',
      path: [[-10.5,-30],[-2,-31],[9,-30]],
      h: [1,1.3,0.9],
      thick: 1.8,
      ragged: 0.3,
      step: 1.6,
      color: '7a7264'
    },
    { t: 'wall', path: [[-11,-2],[1,1],[6,-1]], h: [1.2,0.9,1.1], thick: 1.8, ragged: 0.3, step: 1.6, color: '7a7264' },
    { t: 'wall', path: [[-6,24],[3,23],[11,25]], h: [0.9,1.2,0.8], thick: 1.6, ragged: 0.3, step: 1.6, color: '7a7264' },
    { t: 'wall', path: [[-5,-46],[-5.5,-34]], h: [0.8,1], thick: 1.4, ragged: 0.3, step: 1.6, color: '7a7264' },
    { t: 'wall', path: [[4,8],[4.5,20]], h: [0.9,0.7], thick: 1.4, ragged: 0.3, step: 1.6, color: '7a7264' },
    {
      t: 'rock',
      at: [-6,-40],
      w: 6,
      d: 4.199999999999999,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      color: '6e675c'
    },
    { t: 'rock', at: [5,-16], w: 5, d: 3.5, h: 0.8, shape: 'boulder', rough: 0.1, seed: 4, color: '6e675c' },
    {
      t: 'rock',
      at: [-4,14],
      w: 7,
      d: 4.8999999999999995,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 5,
      color: '6e675c'
    },
    { t: 'rock', at: [4,38], w: 6, d: 4.199999999999999, h: 1, shape: 'boulder', rough: 0.1, seed: 6, color: '6e675c' },
    { t: 'rock', at: [-8,40], w: 4, d: 2.8, h: 0.7, shape: 'boulder', rough: 0.1, seed: 7, color: '6e675c' }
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

// Castle of Saint George, Cephalonia: Castle of Saint George: the square entrance gate of warm buff stone with a round arch, two tall drawbridge slots and a stepped broken top, set against the bare rock, with stretches of the hilltop walls running from it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_saint_george_cephalonia',
  title: 'Castle of Saint George, Cephalonia',
  anchor: [20.55290106,38.13867393],
  heading: 15,
  description: 'Castle of Saint George: the square entrance gate of warm buff stone with a round arch, two tall drawbridge slots and a stepped broken top, set against the bare rock, with stretches of the hilltop walls running from it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.8,
    z: -49.8,
    step: 6,
    nx: 12,
    h: [-2.9,-2.7,-2.8,-2.9,-3.2,-3.5,-3.8,-4.1,-4.4,-4.8,-5.3,-5.8,-1.1,-0.9,-1.3,-1.7,-2.1,-2.4,-2.7,-3,-3.2,-3.5,-4.1,-4.8,-0.1,0.3,-0.1,-0.6,-1.1,-1.4,-1.7,-2.1,-2.4,-2.7,-3.4,-4,0.8,1.3,1.1,0.4,-0.3,-0.7,-1.1,-1.5,-1.8,-2.1,-2.6,-3.2,1.5,1.7,1.7,1,0.2,-0.2,-0.6,-0.9,-1.2,-1.6,-2.1,-2.8,1.9,2.1,2.3,1.5,0.8,0.2,-0.2,-0.6,-1,-1.3,-1.8,-2.5,2.3,2.4,2.5,1.9,1.1,0.4,0,-0.4,-0.8,-1.1,-1.5,-2.2,2.3,2.4,2.5,2.1,1.3,0.6,0.1,-0.3,-0.7,-1.1,-1.5,-2.2,2.1,2.4,2.4,2.3,1.5,0.7,0.1,-0.3,-0.8,-1.2,-1.6,-2.2,1.6,2.2,2.2,2.3,1.5,0.8,0.1,-0.3,-0.8,-1.2,-1.7,-2.3,0.8,1.8,1.9,2,1.6,0.8,0,-0.5,-1,-1.5,-2,-2.5]
  }
};

const design = {
  tone: { wall: 'a89a78', trim: 'bcae8c', base: '93866a', door: '6a4028' },
  mat: { wall: 'stone_ashlar', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'gate', at: [0,0], deg: 0, w: 8.6, h: 8.4, thick: 3.2, arches: [{"w":3.4,"h":4.6,"head":"round"}] },
    { t: 'box', at: [-3,8.4,-0.5], size: [2.6,0.9,1.4], color: 'a89a78', deg: 0 },
    { t: 'box', at: [-0.5,8.4,-0.5], size: [2.2,1.4,1.4], color: 'a89a78', deg: 0 },
    { t: 'box', at: [2.6,8.4,-0.5], size: [1.8,0.6,1.4], color: 'a89a78', deg: 0 },
    { t: 'box', at: [-3.6,9.3,-0.3], size: [0.6,0.55,0.8], color: 'bcae8c', deg: 0 },
    { t: 'box', at: [-2.3,9.3,-0.3], size: [0.6,0.55,0.8], color: 'bcae8c', deg: 0 },
    { t: 'box', at: [-1,9.8,-0.3], size: [0.6,0.55,0.8], color: 'bcae8c', deg: 0 },
    { t: 'box', at: [0.3,9.8,-0.3], size: [0.6,0.55,0.8], color: 'bcae8c', deg: 0 },
    { t: 'box', at: [-2.3,4.5,0.05], size: [0.26,3.8,0.12], color: '232019', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.3,4.5,0.05], size: [0.26,3.8,0.12], color: '232019', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,4.75,0.08], size: [4.4,0.22,0.2], color: 'bcae8c', deg: 0 },
    { t: 'box', at: [-0.8,0,-2.6], size: [1.6,3.6,0.15], color: '6a4028', deg: 0, slot: 'trim' },
    {
      t: 'wall',
      path: [[-4.3,-1.4],[-12,-2.2],[-22,-6],[-28,-15],[-29,-28]],
      h: [2,4.5,5.5,5,4.5],
      color: '93866a',
      thick: 1.5,
      ragged: 0.15,
      step: 1.5
    },
    {
      t: 'wall',
      path: [[10,-5],[18,-12],[22,-24],[18,-37]],
      h: [4.5,5,4.5,4],
      color: '93866a',
      thick: 1.5,
      ragged: 0.18,
      step: 1.5
    },
    {
      t: 'wall',
      path: [[-29,-28],[-22,-40],[-8,-45],[8,-44],[18,-37]],
      h: [4.5,4,4,3.5,4],
      color: '93866a',
      thick: 1.5,
      ragged: 0.22,
      step: 1.5
    },
    { t: 'turned', at: [-28.5,-28], slot: 'wall', color: 'a89a78', layers: [[-1,5.3],[1.625,4.6],[4.9,4.5]] },
    {
      t: 'wall',
      path: [[-24.5,-28],[-24.8,-26.47],[-25.67,-25.17],[-26.97,-24.3],[-28.5,-24],[-30.03,-24.3],[-31.33,-25.17],[-32.2,-26.47],[-32.5,-28],[-32.2,-29.53],[-31.33,-30.83],[-30.03,-31.7],[-28.5,-32],[-26.97,-31.7],[-25.67,-30.83],[-24.8,-29.53]],
      h: 6.18,
      color: 'a89a78',
      thick: 1,
      ragged: 0.09846153846153848,
      step: 1.2,
      closed: true
    },
    {
      t: 'rock',
      at: [8.6,-1.6],
      w: 9,
      d: 7,
      h: 9,
      shape: [[0,1],[0.3,0.9],[0.55,0.82],[0.8,0.62],[1,0.45]],
      seed: 6,
      rough: 0.12,
      lean: [1.2,-0.4],
      color: '9d9584'
    },
    { t: 'rock', at: [12.4,-0.6], w: 7.5, d: 6.4, h: 8, shape: 'boulder', seed: 11, rough: 0.12, color: '968e7e' },
    { t: 'rock', at: [6.2,1.6], w: 3.4, d: 2.6, h: 3.6, shape: 'boulder', seed: 3, rough: 0.1, color: '948c7a' }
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

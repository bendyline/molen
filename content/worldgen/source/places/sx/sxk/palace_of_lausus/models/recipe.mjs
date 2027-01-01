// Palace of Lausus: Low ruins of the Palace of Lausus beside the Hippodrome: banded brick and stone stumps of a round hall and of a long hall with side niches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_lausus',
  title: 'Palace of Lausus',
  anchor: [28.97555475,41.00758441],
  heading: 16,
  description: 'Low ruins of the Palace of Lausus beside the Hippodrome: banded brick and stone stumps of a round hall and of a long hall with side niches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9d7d66', trim: 'b7a58c', base: '8a7560' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[13.36,4.5],[11.5,6.06],[9.22,6.89],[6.78,6.89],[4.5,6.06],[2.64,4.5],[1.42,2.39],[1,0],[1.42,-2.39],[2.64,-4.5],[4.5,-6.06],[6.78,-6.89],[9.22,-6.89],[11.5,-6.06],[13.36,-4.5]],
      h: 1.9,
      thick: 1.3,
      color: '9d7d66',
      ragged: 0.35,
      step: 1.2
    },
    { t: 'wall', path: [[2.5,-3.2],[-18,-3.2]], h: 1.5, thick: 1.1, color: '9d7d66', ragged: 0.4, step: 1.2 },
    { t: 'wall', path: [[2.5,3.2],[-18,3.2]], h: 1.3, thick: 1.1, color: '93755f', ragged: 0.45, step: 1.2 },
    {
      t: 'wall',
      path: [[-6.2,-3.6],[-5.98,-4.55],[-5.37,-5.32],[-4.49,-5.74],[-3.51,-5.74],[-2.63,-5.32],[-2.02,-4.55],[-1.8,-3.6]],
      h: 1.2,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[-1.8,3.6],[-2.02,4.55],[-2.63,5.32],[-3.51,5.74],[-4.49,5.74],[-5.37,5.32],[-5.98,4.55],[-6.2,3.6]],
      h: 1,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[-12.2,-3.6],[-11.98,-4.55],[-11.37,-5.32],[-10.49,-5.74],[-9.51,-5.74],[-8.63,-5.32],[-8.02,-4.55],[-7.8,-3.6]],
      h: 1.3499999999999999,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[-7.8,3.6],[-8.02,4.55],[-8.63,5.32],[-9.51,5.74],[-10.49,5.74],[-11.37,5.32],[-11.98,4.55],[-12.2,3.6]],
      h: 1,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[-18.2,-3.6],[-17.98,-4.55],[-17.37,-5.32],[-16.49,-5.74],[-15.51,-5.74],[-14.63,-5.32],[-14.02,-4.55],[-13.8,-3.6]],
      h: 1.5,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[-13.8,3.6],[-14.02,4.55],[-14.63,5.32],[-15.51,5.74],[-16.49,5.74],[-17.37,5.32],[-17.98,4.55],[-18.2,3.6]],
      h: 1,
      thick: 0.8,
      color: 'a3836a',
      ragged: 0.3,
      step: 1.2
    },
    { t: 'wall', path: [[-18.6,-3.2],[-18.6,3.2]], h: 1.7, thick: 1.1, color: '9d7d66', ragged: 0.3, step: 1.2 },
    {
      t: 'rock',
      at: [-14,0],
      w: 1.6,
      d: 1,
      h: 0.6,
      color: 'ab9a84',
      shape: 'boulder',
      rough: 0.1,
      seed: 2,
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-7,0.6],
      w: 1.1,
      d: 0.8,
      h: 0.6,
      color: 'ab9a84',
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [10,2],
      w: 1.8,
      d: 1.4,
      h: 0.6,
      color: 'ab9a84',
      shape: 'boulder',
      rough: 0.1,
      seed: 4,
      slot: 'wall'
    },
    { t: 'rock', at: [6,-2], w: 1.2, d: 1, h: 0.6, color: 'ab9a84', shape: 'boulder', rough: 0.1, seed: 5, slot: 'wall' }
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

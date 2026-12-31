// Bayham Old Abbey: The ruins of Bayham Old Abbey: roofless walls of buff-grey sandstone along a long narrow church, a tall gable pierced by three great pointed openings, high broken fragments at the crossing and transepts, and low walls marking the cloister.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bayham_old_abbey',
  title: 'Bayham Old Abbey',
  anchor: [0.35533565,51.10393712],
  heading: 88,
  description: 'The ruins of Bayham Old Abbey: roofless walls of buff-grey sandstone along a long narrow church, a tall gable pierced by three great pointed openings, high broken fragments at the crossing and transepts, and low walls marking the cloister.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a79c86', trim: 'bcb29a', roof: '8a8272', base: '847a66' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-5.5,27],[5.5,27]],
      h: 12.5,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.03,
      step: 1,
      holes: [
        { edge: 0, at: 2.42, sill: 4.5, w: 2.4, h: 6, head: 'pointed' },
        { edge: 0, at: 5.5, sill: 4.5, w: 2.4, h: 6.8, head: 'pointed' },
        { edge: 0, at: 8.58, sill: 4.5, w: 2.4, h: 6, head: 'pointed' },
        { edge: 0, at: 5.5, sill: 0, w: 2, h: 3, head: 'round' }
      ]
    },
    { t: 'box', at: [-5.5,12,27], size: [0.9,1.4,1.1], color: 'a79c86', deg: 0 },
    { t: 'box', at: [-1.75,12,27], size: [0.9,1.4,1.1], color: 'a79c86', deg: 0 },
    { t: 'box', at: [1.75,12,27], size: [0.9,1.4,1.1], color: 'a79c86', deg: 0 },
    { t: 'box', at: [5.5,12,27], size: [0.9,1.4,1.1], color: 'a79c86', deg: 0 },
    {
      t: 'wall',
      path: [[5.5,27],[5.5,9]],
      h: 6,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.3,
      step: 1,
      holes: [
        { edge: 0, at: 3.6, sill: 2, w: 1.2, h: 3, head: 'pointed' },
        { edge: 0, at: 9, sill: 2, w: 1.2, h: 3, head: 'pointed' },
        { edge: 0, at: 14.4, sill: 2, w: 1.2, h: 3, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.5,27],[-5.5,9]],
      h: 7,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.3,
      step: 1,
      holes: [
        { edge: 0, at: 4.5, sill: 2, w: 1.2, h: 3.2, head: 'pointed' },
        { edge: 0, at: 11.700000000000001, sill: 2, w: 1.2, h: 3.2, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[5.5,9],[13,9],[13,0],[5.5,0]],
      h: [10,8,4,7],
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.16,
      step: 1,
      holes: [
        { edge: 1, at: 2.6999999999999997, sill: 3, w: 1.3, h: 3.6, head: 'pointed' },
        { edge: 1, at: 6.3, sill: 3, w: 1.3, h: 3.6, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.5,9],[-13,9],[-13,0]],
      h: [13,12,7],
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.16,
      step: 1,
      holes: [
        { edge: 0, at: 3.75, sill: 4, w: 1.8, h: 4.6, head: 'pointed' },
        { edge: 1, at: 4.5, sill: 4, w: 1.4, h: 4, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[5.5,9],[5.5,6.4]],
      h: 12.5,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.16,
      step: 1,
      holes: [{"edge":0,"at":1.2999999999999998,"sill":8,"w":1,"h":2.6,"head":"pointed"}]
    },
    { t: 'wall', path: [[-5.5,0],[-5.5,2.6]], h: 11, thick: 1.1, color: 'a79c86', ragged: 0.16, step: 1, holes: [] },
    {
      t: 'wall',
      path: [[5.5,0],[5.5,-30]],
      h: 4.6,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.45,
      step: 1,
      holes: [
        { edge: 0, at: 4.5, sill: 1.6, w: 1.1, h: 2.4, head: 'pointed' },
        { edge: 0, at: 11.4, sill: 1.6, w: 1.1, h: 2.4, head: 'pointed' },
        { edge: 0, at: 18.6, sill: 1.6, w: 1.1, h: 2.4, head: 'pointed' },
        { edge: 0, at: 25.5, sill: 1.6, w: 1.1, h: 2.4, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.5,0],[-5.5,-30]],
      h: 6.5,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.4,
      step: 1,
      holes: [
        { edge: 0, at: 3.5999999999999996, sill: 1.8, w: 1.4, h: 3.2, head: 'pointed' },
        { edge: 0, at: 9.9, sill: 1.8, w: 1.4, h: 3.2, head: 'pointed' },
        { edge: 0, at: 16.5, sill: 1.8, w: 1.4, h: 3.2, head: 'pointed' },
        { edge: 0, at: 23.400000000000002, sill: 1.8, w: 1.4, h: 3.2, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.5,-30],[5.5,-30]],
      h: 5,
      thick: 1.1,
      color: 'a79c86',
      ragged: 0.35,
      step: 1,
      holes: [{"edge":0,"at":5.5,"sill":0,"w":2.2,"h":3.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[5.5,-28],[30,-28],[30,-1],[13,-1]],
      h: 1.4,
      thick: 0.9,
      color: '988e7a',
      ragged: 0.4,
      step: 1,
      holes: []
    },
    {
      t: 'wall',
      path: [[9,-24.5],[26,-24.5],[26,-5],[9,-5],[9,-24.5]],
      h: 0.7,
      thick: 0.9,
      color: '988e7a',
      ragged: 0.4,
      step: 1,
      holes: []
    },
    {
      t: 'wall',
      path: [[30,-1],[30,9],[13,9]],
      h: 3.6,
      thick: 1.1,
      color: '988e7a',
      ragged: 0.45,
      step: 1,
      holes: [
        { edge: 0, at: 5, sill: 1, w: 1, h: 1.8, head: 'pointed' },
        { edge: 1, at: 5.1, sill: 0, w: 1.4, h: 2.6, head: 'pointed' },
        { edge: 1, at: 11.899999999999999, sill: 1, w: 1, h: 1.8, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[19,-1],[19,9]], h: 0.9, thick: 0.9, color: '988e7a', ragged: 0.4, step: 1, holes: [] },
    {
      t: 'wall',
      path: [[30,-14],[36,-14],[36,-1],[30,-1]],
      h: 0.9,
      thick: 0.9,
      color: '988e7a',
      ragged: 0.4,
      step: 1,
      holes: []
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

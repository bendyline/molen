// Croxden Abbey: The ruins of Croxden Abbey: the tall west front of the church with three very long lancet openings, a lofty fragment of the south transept with tiers of lancets, the arched wall of the east cloister range and low stumps of walls and piers on the grass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'croxden_abbey',
  title: 'Croxden Abbey',
  anchor: [-1.90377893,52.95491204],
  heading: 93,
  description: 'The ruins of Croxden Abbey: the tall west front of the church with three very long lancet openings, a lofty fragment of the south transept with tiers of lancets, the arched wall of the east cloister range and low stumps of walls and piers on the grass.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '93795f', trim: 'a88e72', base: '7d6650' },
  mat: { wall: 'stone_sandstone', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-7.6,27],[7.6,27]],
      h: 19,
      thick: 1.6,
      ragged: 0.12,
      step: 1.6,
      color: '93795f',
      holes: [
        { edge: 0, at: 3.6, w: 1.6, sill: 6, head: 'pointed', h: 10.5 },
        { edge: 0, at: 7.6, w: 1.6, sill: 6, head: 'pointed', h: 11.6 },
        { edge: 0, at: 11.6, w: 1.6, sill: 6, head: 'pointed', h: 10.5 },
        { edge: 0, at: 7.6, w: 2.4, sill: 0, head: 'pointed', h: 3.8 }
      ]
    },
    { t: 'box', at: [-7.6,0,27.9], size: [1.1,15,0.7], color: 'a88e72' },
    { t: 'box', at: [-2,0,27.9], size: [1.1,11,0.7], color: 'a88e72' },
    { t: 'box', at: [2,0,27.9], size: [1.1,11,0.7], color: 'a88e72' },
    { t: 'box', at: [7.6,0,27.9], size: [1.1,15,0.7], color: 'a88e72' },
    { t: 'wall', path: [[7.6,27],[13,27]], h: 7, thick: 1.4, ragged: 0.5, step: 1.6, color: '93795f' },
    { t: 'wall', path: [[10,26],[10,-6]], h: 3.4, thick: 1.2, ragged: 0.6, step: 1.6, color: '93795f' },
    { t: 'wall', path: [[-10,26],[-10,12]], h: 1.6, thick: 1.2, ragged: 0.7, step: 1.6, color: '93795f' },
    { t: 'turned', at: [-4.6,18], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [4.6,18], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [-4.6,11], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [4.6,11], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [-4.6,4], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [4.6,4], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [-4.6,-3], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    { t: 'turned', at: [4.6,-3], layers: [[0,1.1],[0.9,1],[1.1,0.7]], color: 'a88e72', n: 8 },
    {
      t: 'wall',
      path: [[10,-10],[24,-10]],
      h: [15,20,8],
      thick: 1.4,
      ragged: 0.15,
      step: 1.6,
      color: '93795f',
      holes: [
        { edge: 0, at: 3.2, w: 1.3, sill: 7, head: 'pointed', h: 8 },
        { edge: 0, at: 6.4, w: 1.3, sill: 7, head: 'pointed', h: 9 },
        { edge: 0, at: 10.4, w: 1.4, sill: 1, head: 'pointed', h: 3.6 }
      ]
    },
    {
      t: 'wall',
      path: [[24,-10],[24,-20]],
      h: [8,7],
      thick: 1.2,
      ragged: 0.25,
      step: 1.6,
      color: '93795f',
      holes: [{"edge":0,"at":5,"w":1.6,"sill":1.4,"head":"pointed","h":4}]
    },
    {
      t: 'wall',
      path: [[10,-10],[10,-20]],
      h: [14,9],
      thick: 1.2,
      ragged: 0.4,
      step: 1.6,
      color: '93795f',
      holes: [{"edge":0,"at":5,"w":3.6,"sill":0,"head":"pointed","h":6}]
    },
    {
      t: 'wall',
      path: [[24,-10],[46,-10]],
      h: 6,
      thick: 1.2,
      ragged: 0.22,
      step: 1.6,
      color: '93795f',
      holes: [
        { edge: 0, at: 3, w: 2.4, sill: 0.4, head: 'pointed', h: 3.8 },
        { edge: 0, at: 7, w: 2.4, sill: 0.4, head: 'pointed', h: 3.8 },
        { edge: 0, at: 11, w: 2.4, sill: 0.4, head: 'pointed', h: 3.8 },
        { edge: 0, at: 15, w: 2.4, sill: 0.4, head: 'pointed', h: 3.8 },
        { edge: 0, at: 19, w: 2.4, sill: 0.4, head: 'pointed', h: 3.8 }
      ]
    },
    { t: 'wall', path: [[46,-10],[46,-20],[34,-20]], h: 5, thick: 1.2, ragged: 0.5, step: 1.6, color: '93795f' },
    { t: 'wall', path: [[40,-10],[40,20]], h: 2.6, thick: 1.2, ragged: 0.6, step: 1.6, color: '93795f' },
    { t: 'wall', path: [[14,27],[38,27]], h: 3, thick: 1.2, ragged: 0.6, step: 1.6, color: '93795f' },
    { t: 'wall', path: [[-9,-10],[-9,-26],[-3,-30]], h: 2.4, thick: 1.2, ragged: 0.6, step: 1.6, color: '93795f' },
    { t: 'box', at: [16,0,6], size: [2.2,0.35,0.9], color: '8a8272', near: 1 },
    { t: 'box', at: [22,0,6], size: [2.2,0.35,0.9], color: '8a8272', near: 1 },
    { t: 'box', at: [28,0,6], size: [2.2,0.35,0.9], color: '8a8272', near: 1 },
    { t: 'box', at: [19,0,-2], size: [2.2,0.35,0.9], color: '8a8272', near: 1 },
    { t: 'box', at: [27,0,14], size: [2.2,0.35,0.9], color: '8a8272', near: 1 }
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

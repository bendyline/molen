// Tin Hinan Tomb: Ancient tumulus at Abalessa: a broad bare gravel mound crowned by the low ring of dry stone walls and rubble of the tomb.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_hinan_tomb',
  title: 'Tin Hinan Tomb',
  anchor: [4.8680805,22.88553647],
  heading: 0,
  description: 'Ancient tumulus at Abalessa: a broad bare gravel mound crowned by the low ring of dry stone walls and rubble of the tomb.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '8c6a4c', base: '9c7c58', roof2: '9c7c58', trim: '8c6a4c' },
  mat: { wall: 'stone_drywall', base: 'gravel', roof2: 'gravel' },
  parts: [
    {
      t: 'rock',
      at: [0,0],
      w: 52,
      d: 46,
      h: 4.2,
      shape: [[0,1],[0.45,0.82],[0.8,0.68],[1,0.55]],
      rough: 0.08,
      seed: 4,
      color: 'a5835c'
    },
    {
      t: 'prism',
      of: { circle: [0,0,12.5,18,0] },
      y: 3.6,
      h: 2,
      inset: 0.9,
      color: '8a6347',
      top: '9a7a56',
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[-10,-6],[-4,-10.5],[5,-10.2],[11,-4],[10.5,5],[3,10.6],[-6,9.8],[-11,3],[-10,-6]],
      y: 5.5,
      thick: 1.4,
      h: 1.6,
      ragged: 0.5,
      step: 1.6,
      color: '96684a'
    },
    { t: 'wall', path: [[-6,-3],[2,-4],[6,1]], y: 5.5, thick: 0.9, h: 0.9, ragged: 0.6, color: '8a6347' },
    { t: 'rock', at: [8,0], w: 2.2, d: 2, h: 1, y: 4.8, shape: 'boulder', rough: 0.1, seed: 9, color: '9a7454', near: 0 },
    {
      t: 'rock',
      at: [-8.7,8],
      w: 2.8000000000000003,
      d: 2.6,
      h: 1.25,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 10,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [0.8,-9.6],
      w: 3.4000000000000004,
      d: 2,
      h: 1.5,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 11,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [8.2,10.7],
      w: 2.2,
      d: 2.6,
      h: 1.75,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 12,
      color: '9a7454',
      near: 0
    },
    {
      t: 'rock',
      at: [-11.1,-2],
      w: 2.8000000000000003,
      d: 2,
      h: 1,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 13,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [7.7,-4.9],
      w: 3.4000000000000004,
      d: 2.6,
      h: 1.25,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 14,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [-3.4,12.5],
      w: 2.2,
      d: 2,
      h: 1.5,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 15,
      color: '9a7454',
      near: 0
    },
    {
      t: 'rock',
      at: [-5,-9.5],
      w: 2.8000000000000003,
      d: 2.6,
      h: 1.75,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 16,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [8,2.9],
      w: 3.4000000000000004,
      d: 2,
      h: 1,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 17,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [-11.5,4.7],
      w: 2.2,
      d: 2.6,
      h: 1.25,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 18,
      color: '9a7454',
      near: 0
    },
    {
      t: 'rock',
      at: [4.3,-9.2],
      w: 2.8000000000000003,
      d: 2,
      h: 1.5,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 19,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [2.4,7.6],
      w: 3.4000000000000004,
      d: 2.6,
      h: 1.75,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 20,
      color: '7e5a44',
      near: 0
    },
    {
      t: 'rock',
      at: [-10.3,-5.9],
      w: 2.2,
      d: 2,
      h: 1,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 21,
      color: '9a7454',
      near: 1
    },
    {
      t: 'rock',
      at: [9.4,-2.1],
      w: 2.8000000000000003,
      d: 2.6,
      h: 1.25,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 22,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [-7.8,11],
      w: 3.4000000000000004,
      d: 2,
      h: 1.5,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 23,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [-1.4,-11.2],
      w: 2.2,
      d: 2.6,
      h: 1.75,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 24,
      color: '9a7454',
      near: 1
    },
    {
      t: 'rock',
      at: [7,5.9],
      w: 2.8000000000000003,
      d: 2,
      h: 1,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 25,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [-12.9,0.5],
      w: 3.4000000000000004,
      d: 2.6,
      h: 1.25,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 26,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [7.6,-7.6],
      w: 2.2,
      d: 2,
      h: 1.5,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 27,
      color: '9a7454',
      near: 1
    },
    {
      t: 'rock',
      at: [-0.4,8.5],
      w: 2.8000000000000003,
      d: 2.6,
      h: 1.75,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 28,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [-7.9,-9.5],
      w: 3.4000000000000004,
      d: 2,
      h: 1,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 29,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [10.1,1.4],
      w: 2.2,
      d: 2.6,
      h: 1.25,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 30,
      color: '9a7454',
      near: 1
    },
    {
      t: 'rock',
      at: [-6.6,4.6],
      w: 2.8000000000000003,
      d: 2,
      h: 1.5,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 31,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [2.6,-11.6],
      w: 3.4000000000000004,
      d: 2.6,
      h: 1.75,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 32,
      color: '7e5a44',
      near: 1
    },
    {
      t: 'rock',
      at: [4.8,8.4],
      w: 2.2,
      d: 2,
      h: 1,
      y: 4.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 33,
      color: '9a7454',
      near: 1
    },
    {
      t: 'rock',
      at: [-12.9,-4.1],
      w: 2.8000000000000003,
      d: 2.6,
      h: 1.25,
      y: 3.5999999999999996,
      shape: 'boulder',
      rough: 0.1,
      seed: 34,
      color: '7e5a44',
      near: 1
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

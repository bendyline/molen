// Mishima Taisha: Mishima Taisha: the worship hall of dark timber with gilt fittings under a green copper hip-and-gable roof, a triangular gable over a humped porch roof at the front, a straw rope with white paper streamers, and behind it the main sanctuary with crossed gilt finials.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mishima_taisha',
  title: 'Mishima Taisha',
  anchor: [138.91879756,35.122389],
  heading: -10.30484647,
  description: 'Mishima Taisha: the worship hall of dark timber with gilt fittings under a green copper hip-and-gable roof, a triangular gable over a humped porch roof at the front, a straw rope with white paper streamers, and behind it the main sanctuary with crossed gilt finials.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '54382a', trim: '3f2c22', roof: '6f9c8a', base: '9a978d', glass: '2e2826', door: '5a2a20', gold: 'caa13e' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.2,-0.4,21.4,13.4,0] },
      h: 0.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '9a978d' }
    },
    {
      of: { rect: [0.2,-1.6,17,9,0] },
      y: 0.9,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.68, frame: '2a1c16', trim: '2a1c16', glass: '6a5844' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.4, over: 2.2, lift: 1, gableColor: '33251e' }
    },
    {
      of: { rect: [-0.1,-16,13,12.6,0] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '9a978d' }
    },
    {
      of: { rect: [-0.1,-16,10,8,0] },
      y: 1.2,
      h: 5.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.4, over: 2.1, lift: 1, gableColor: '33251e' }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 0, w: 7.6, h: 0.7, rise: 2.5, out: 0.6 },
    { t: 'sheet', slot: 'trim', color: 'caa13e', faces: [[[-0.9,6.4,3.75],[1.3,6.4,3.75],[0.2,7.5,3.75]]], near: 1 },
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 7,
      depth: 3.6,
      y: 3.6,
      rise: 1.3,
      in: 1.4,
      trim: '33241c',
      fieldColor: '8a6a30',
      crest: 'caa13e'
    },
    { t: 'box', at: [-7.6,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [-5,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [-2.2,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [2.6,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [5.4,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [8,0.9,3.1], size: [0.36,4,0.36], color: '4a3024', deg: 0 },
    { t: 'box', at: [-7.6,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-7.6,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-5,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-5,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-2.2,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-2.2,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [2.6,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [2.6,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [5.4,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [5.4,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [8,1.6,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [8,3.9,3.32], size: [0.44,0.3,0.06], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [0.2,4.5,3.05], size: [17.2,0.3,0.2], color: '33251e', deg: 0 },
    { t: 'box', at: [0.2,5.1,3.05], size: [17.2,0.16,0.24], color: 'caa13e', deg: 0 },
    {
      t: 'rods',
      color: 'c9ad6c',
      lines: [
        [[-4,4.25,5.1],[-1.4,3.9,5.1],0.14],
        [[-1.4,3.9,5.1],[0.2,3.82,5.1],0.19],
        [[0.2,3.82,5.1],[1.8,3.9,5.1],0.19],
        [[1.8,3.9,5.1],[4.4,4.25,5.1],0.14]
      ],
      near: 1
    },
    { t: 'box', at: [-2.5,3.05,5.15], size: [0.3,0.75,0.04], color: 'f0ede2', deg: 0, near: 1 },
    { t: 'box', at: [-0.7,3.05,5.15], size: [0.3,0.75,0.04], color: 'f0ede2', deg: 0, near: 1 },
    { t: 'box', at: [1.1,3.05,5.15], size: [0.3,0.75,0.04], color: 'f0ede2', deg: 0, near: 1 },
    { t: 'box', at: [2.9,3.05,5.15], size: [0.3,0.75,0.04], color: 'f0ede2', deg: 0, near: 1 },
    { t: 'box', at: [0.2,9.7,-1.6], size: [12.4,0.55,0.55], color: '3f5c50', deg: 0 },
    { t: 'box', at: [-5.8,9.8,-1.6], size: [0.55,1,0.7], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [6.2,9.8,-1.6], size: [0.55,1,0.7], color: 'caa13e', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 7, h: 0.9, n: 5, out: 0.34, color: '9a978d' },
    { t: 'box', at: [-0.1,10.75,-16], size: [6.8,0.5,0.5], color: '3f5c50', deg: 0 },
    { t: 'box', at: [-2.1,11.25,-16], size: [0.45,0.4,1.3], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [-0.8,11.25,-16], size: [0.45,0.4,1.3], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [0.6,11.25,-16], size: [0.45,0.4,1.3], color: 'caa13e', deg: 0, near: 1 },
    { t: 'box', at: [1.9,11.25,-16], size: [0.45,0.4,1.3], color: 'caa13e', deg: 0, near: 1 },
    {
      t: 'rods',
      color: 'caa13e',
      lines: [
        [[-3.4,10.799999999999999,-16.8],[-3.4,12.899999999999999,-15.2],0.14],
        [[-3.4,10.799999999999999,-15.2],[-3.4,12.899999999999999,-16.8],0.14]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'caa13e',
      lines: [
        [[3.2,10.799999999999999,-16.8],[3.2,12.899999999999999,-15.2],0.14],
        [[3.2,10.799999999999999,-15.2],[3.2,12.899999999999999,-16.8],0.14]
      ],
      near: 1
    },
    { t: 'box', at: [-6.4,1.2,-16], size: [0.16,1.4,12.4], color: '4a3426', deg: 0 },
    { t: 'box', at: [6.2,1.2,-16], size: [0.16,1.4,12.4], color: '4a3426', deg: 0 },
    { t: 'box', at: [-0.1,1.2,-22.1], size: [12.6,1.4,0.16], color: '4a3426', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Italian Chapel: The Italian Chapel on Lamb Holm: two Nissen huts with a curved dark metal roof behind a white chapel front with red edging, pointed windows, a columned porch, pinnacles and a small belfry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'italian_chapel',
  title: 'Italian Chapel',
  anchor: [-2.88943482,58.88992344],
  heading: 70.70995378,
  description: 'The Italian Chapel on Lamb Holm: two Nissen huts with a curved dark metal roof behind a white chapel front with red edging, pointed windows, a columned porch, pinnacles and a small belfry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'e9e7e0', trim: 'f2f0ea', roof: '4b5250', base: '8a7f70', glass: '38424c', door: '3a2c28', wall2: '4b5250' },
  mat: { wall: 'stucco', roof: 'metal_painted' },
  masses: [
    {
      of: { rect: [0.1,-1.6,5.7,20,0] },
      h: 0.7,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'barrel', rise: 2.9, over: 0.1, slot: 'roof' },
      base: false
    },
    {
      of: { rect: [0.1,9.8,6.4,2.4,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.05 },
      base: { h: 0.6, out: 0.08, color: 'a08770' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: [[0,1],[0.17,1],[0.17,0.62],[0.3,0.62],[0.6,0.36],[0.66,0.36],[0.95,0.1],[1,0.1]],
      h: 3.2,
      thick: 0.35,
      out: 0.04
    },
    {
      t: 'rods',
      color: 'a2302c',
      lines: [
        [[3.25,4.05,11.1],[2.05,4.75,11.1],0.09],
        [[2.05,4.75,11.1],[0.72,5.75,11.1],0.09],
        [[0.65,5.75,11.1],[0.65,6.75,11.1],0.14],
        [[0.72,6.8,11.1],[0.1,7.4,11.1],0.09]
      ]
    },
    {
      t: 'window',
      at: [2.3000000000000003,11.05],
      deg: 0,
      y: 1.3,
      w: 0.75,
      h: 2.2,
      head: 'pointed',
      lights: [1,3],
      surround: 'arch'
    },
    {
      t: 'turned',
      at: [3.2,10.9],
      slot: 'trim',
      color: 'f2f0ea',
      layers: [[3.6,0.24],[4.6,0.24],[4.7,0.34],[4.9,0.2],[5.6,0]]
    },
    { t: 'turned', at: [2.05,10.9], slot: 'trim', color: 'f2f0ea', layers: [[4.7,0.14],[5.3,0.14],[5.6,0]] },
    { t: 'box', at: [1.25,0,12.25], size: [0.26,2.9,0.26], slot: 'trim', color: 'f2f0ea' },
    {
      t: 'rods',
      color: 'a2302c',
      lines: [
        [[-3.05,4.05,11.1],[-1.8499999999999999,4.75,11.1],0.09],
        [[-1.8499999999999999,4.75,11.1],[-0.52,5.75,11.1],0.09],
        [[-0.45000000000000007,5.75,11.1],[-0.45000000000000007,6.75,11.1],0.14],
        [[-0.52,6.8,11.1],[0.1,7.4,11.1],0.09]
      ]
    },
    { t: 'window', at: [-2.1,11.05], deg: 0, y: 1.3, w: 0.75, h: 2.2, head: 'pointed', lights: [1,3], surround: 'arch' },
    {
      t: 'turned',
      at: [-3,10.9],
      slot: 'trim',
      color: 'f2f0ea',
      layers: [[3.6,0.24],[4.6,0.24],[4.7,0.34],[4.9,0.2],[5.6,0]]
    },
    {
      t: 'turned',
      at: [-1.8499999999999999,10.9],
      slot: 'trim',
      color: 'f2f0ea',
      layers: [[4.7,0.14],[5.3,0.14],[5.6,0]]
    },
    { t: 'box', at: [-1.0499999999999998,0,12.25], size: [0.26,2.9,0.26], slot: 'trim', color: 'f2f0ea' },
    { t: 'window', at: [0.1,11.1], deg: 0, y: 5.75, w: 0.55, h: 1, head: 'pointed', lights: [1,1] },
    { t: 'box', at: [0.1,2.9,11.75], size: [2.7,0.3,1.4], slot: 'trim', color: 'f2f0ea' },
    { t: 'sheet', slot: 'wall', color: 'e9e7e0', faces: [[[-1.25,3.2,12.44],[1.45,3.2,12.44],[0.1,4.55,12.44]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8c3a34',
      faces: [
        [[-1.4,3.15,12.55],[0.1,4.68,12.55],[0.1,4.68,11.1],[-1.4,3.15,11.1]],
        [[1.6,3.15,12.55],[1.6,3.15,11.1],[0.1,4.68,11.1],[0.1,4.68,12.55]]
      ]
    },
    {
      t: 'rods',
      color: 'a2302c',
      lines: [
        [[-1.4,3.2,12.6],[0.1,4.73,12.6],0.09],
        [[1.6,3.2,12.6],[0.1,4.73,12.6],0.09],
        [[-1.35,3.18,12.5],[1.55,3.18,12.5],0.06]
      ]
    },
    { t: 'rose', at: [0.1,12.47], deg: 0, y: 3.75, r: 0.3, petals: 6, glass: 'a2302c' },
    { t: 'door', at: [0.1,11.02], deg: 0, w: 1.2, h: 2.4 },
    { t: 'steps', at: [0.1,12.4], deg: 0, w: 2.8, n: 2, h: 0.3, out: 0.5 },
    { t: 'finial', at: [0.1,11], y: 7.35, h: 1, kind: 'cross', color: '6a6258' },
    { t: 'finial', at: [0.1,12.5], y: 4.7, h: 0.6, kind: 'cross', color: '6a6258' },
    { t: 'box', at: [-2.25,1.9,-7.5], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [-2.65,2.05,-7.5], size: [0.06,0.55,1.1], slot: 'glass' },
    { t: 'box', at: [2.45,1.9,-7.5], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [2.85,2.05,-7.5], size: [0.06,0.55,1.1], slot: 'glass' },
    { t: 'box', at: [-2.25,1.9,-1], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [-2.65,2.05,-1], size: [0.06,0.55,1.1], slot: 'glass' },
    { t: 'box', at: [2.45,1.9,-1], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [2.85,2.05,-1], size: [0.06,0.55,1.1], slot: 'glass' },
    { t: 'box', at: [-2.25,1.9,5], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [-2.65,2.05,5], size: [0.06,0.55,1.1], slot: 'glass' },
    { t: 'box', at: [2.45,1.9,5], size: [0.75,0.85,1.5], slot: 'wall2', color: '4b5250' },
    { t: 'box', at: [2.85,2.05,5], size: [0.06,0.55,1.1], slot: 'glass' }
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

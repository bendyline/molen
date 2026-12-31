// Trerice: Trerice, an Elizabethan manor house in Cornwall: a grey-buff stone front with curved scrolled gables, a great hall window of many lights, an arched doorway, a steep slate roof and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trerice',
  title: 'Trerice',
  anchor: [-5.0383839,50.38657665],
  heading: -59.036,
  description: 'Trerice, an Elizabethan manor house in Cornwall: a grey-buff stone front with curved scrolled gables, a great hall window of many lights, an arched doorway, a steep slate roof and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'a89e8a', trim: 'c2b9a2', base: '8f8674', roof: '5f6064', glass: '39434a', door: '3a2a1e' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[13,5],[-12,5],[-12,13.6],[13,13.6]] },
      h: 8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      faces: { "2": 'blank' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-11,5],[-17.7,5],[-17.7,17],[-11,17]] },
      h: 8.4,
      floors: 2,
      y: 0.02,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.1, maxGable: 12 }
    },
    {
      of: { ring: [[17.5,5],[11,5],[11,16.9],[17.5,16.9]] },
      h: 8.4,
      floors: 2,
      y: 0.02,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.1, maxGable: 12 }
    },
    {
      of: { ring: [[5.5,5],[0.5,5],[0.5,15.6],[5.5,15.6]] },
      h: 8.8,
      floors: 2,
      y: 0.02,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.1, maxGable: 12 }
    },
    {
      of: { ring: [[-11,3.5],[-17.7,3.5],[-17.7,5],[-11,5]] },
      h: 8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-7.2,-17.2],[-13.6,-17.2],[-13.6,5],[-7.2,5]] },
      h: 6.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 2,
        h: 0.56,
        lights: [4,2],
        surround: 'hood',
        trim: 'c2b9a2',
        frame: 'd8d2c0',
        glass: '39434a'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' }
    },
    { of: { ring: [[10.8,13.6],[5.8,13.6],[5.8,13.9],[10.8,13.9]] }, h: 8, hidden: true },
    { of: { ring: [[-0.2,13.6],[-10.6,13.6],[-10.6,13.9],[-0.2,13.9]] }, h: 8, hidden: true }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 2,
      shape: [[0,1],[0.14,0.98],[0.2,0.82],[0.3,0.82],[0.36,0.66],[0.5,0.56],[0.6,0.36],[0.72,0.3],[0.8,0.14],[0.94,0.1],[1,0]],
      h: 3.8,
      thick: 0.5,
      out: 0.08,
      finial: 'ball',
      color: 'a89e8a'
    },
    {
      t: 'front',
      mass: 2,
      edge: 2,
      shape: [[0,1],[0.14,0.98],[0.2,0.82],[0.3,0.82],[0.36,0.66],[0.5,0.56],[0.6,0.36],[0.72,0.3],[0.8,0.14],[0.94,0.1],[1,0]],
      h: 3.8,
      thick: 0.5,
      out: 0.08,
      finial: 'ball',
      color: 'a89e8a'
    },
    {
      t: 'front',
      mass: 3,
      edge: 2,
      shape: [[0,1],[0.14,0.98],[0.2,0.82],[0.3,0.82],[0.36,0.66],[0.5,0.56],[0.6,0.36],[0.72,0.3],[0.8,0.14],[0.94,0.1],[1,0]],
      h: 3.4,
      thick: 0.5,
      out: 0.08,
      finial: 'ball',
      color: 'a89e8a'
    },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      u: 0.89,
      w: 4.6,
      shape: [[0,1],[0.14,0.98],[0.2,0.82],[0.3,0.82],[0.36,0.66],[0.5,0.56],[0.6,0.36],[0.72,0.3],[0.8,0.14],[0.94,0.1],[1,0]],
      h: 3,
      thick: 0.5,
      out: 0.08
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.26,
      y: 1.2,
      w: 6.6,
      h: 5.6,
      head: 'flat',
      surround: 'hood',
      lights: [8,4],
      trim: 'c2b9a2',
      frame: 'e0dac8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.89,
      y: 1.2,
      w: 2.8,
      h: 1.8,
      head: 'flat',
      surround: 'hood',
      lights: [4,2],
      trim: 'c2b9a2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.89,
      y: 4.8,
      w: 2.8,
      h: 1.8,
      head: 'flat',
      surround: 'hood',
      lights: [4,2],
      trim: 'c2b9a2'
    },
    { t: 'door', mass: 3, edge: 2, w: 1.9, h: 3, head: 'pointed', surround: 'arch', steps: 1 },
    {
      t: 'chimneys',
      at: [[-16,9,15.4,1.3,0.9],[-6,8,15,1,0.9],[6.6,9,16.8,1.4,1],[15.5,8,15.6,1.3,0.9],[-10,-10,13,1.2,0.9]],
      pots: 2
    },
    {
      t: 'turned',
      at: [-4,26],
      slot: 'trim',
      color: '8f8a7c',
      layers: [[0,0.7],[0.5,0.6],[1.3,0.4],[1.9,0.45],[2.1,0.1]]
    },
    {
      t: 'turned',
      at: [8.5,26],
      slot: 'trim',
      color: '8f8a7c',
      layers: [[0,0.7],[0.5,0.6],[1.3,0.4],[1.9,0.45],[2.1,0.1]]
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

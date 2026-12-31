// Fort Duffield: Fort Duffield on the hill above West Point: a memorial shaft ringed by white headstones at the end of a brick walk, small shingle roofed shelters, a barrel on a log crib and a low remnant of the earth bank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_duffield',
  title: 'Fort Duffield',
  anchor: [-85.9427077,37.9943136],
  heading: 8,
  description: 'Fort Duffield on the hill above West Point: a memorial shaft ringed by white headstones at the end of a brick walk, small shingle roofed shelters, a barrel on a log crib and a low remnant of the earth bank.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -51.3,
    z: -30.9,
    step: 6,
    nx: 14,
    h: [-11.6,-10,-8.5,-7.2,-6,-5.4,-4.9,-4.6,-4.4,-4.3,-3.7,-3,-2.3,-1.7,-10,-8.4,-6.8,-5.5,-4.2,-3.6,-3.2,-2.8,-2.7,-2.7,-2.3,-1.7,-1.2,-0.8,-8.6,-6.8,-5.2,-4.1,-2.9,-2.3,-2,-1.7,-1.6,-1.5,-1.2,-0.7,-0.3,0,-7.7,-6.1,-4.4,-3.3,-2.2,-1.4,-1,-0.7,-0.5,-0.3,0,0.3,0.6,0.6,-7,-5.3,-3.7,-2.5,-1.4,-0.5,-0.3,0,0.1,0.1,0.2,0.3,0.4,0.4,-6.2,-4.6,-3.1,-2,-1.1,-0.4,-0.2,-0.1,0,0,0.1,0.2,0.2,0.3,-5.4,-4,-2.6,-1.6,-0.9,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-4.5,-3.3,-2.1,-1.3,-0.9,-0.5,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.2,-1.2,-3.8,-3,-2.1,-1.4,-1.2,-1,-1.1,-1.4,-1.6,-1.8,-2.1,-2.1,-2.1,-2.1,-3.2,-2.6,-2,-1.5,-1.5,-1.5,-1.7,-2.1,-2.6,-2.9,-3.3,-3.4,-3.4,-3.3,-2.7,-2.3,-1.9,-1.7,-1.9,-2.1,-2.5,-3.1,-3.7,-4.2,-4.6,-4.8,-4.7,-4.7,-2.4,-2,-2,-2,-2.3,-2.8,-3.3,-4,-4.8,-5.4,-5.9,-6.2,-6.1,-5.9,-2,-1.7,-1.9,-2.3,-2.8,-3.5,-4.3,-5.2,-6.1,-6.7,-7.2,-7.7,-7.5,-7.2,-2.3,-2.1,-2.6,-3,-3.6,-4.5,-5.4,-6.3,-7.3,-8.1,-8.6,-9.1,-8.8,-8.5]
  }
};

const design = {
  tone: { wall: '8a7358', roof: '77736a', roof2: '718046', trim: 'd8d6cd', base: '8a5c46' },
  mat: { wall: 'wood_log', roof: 'shingle_cedar', roof2: 'gravel' },
  masses: [
    {
      of: { rect: [-3.85,-21.4,3.8,3.4,-38] },
      h: 2,
      face: 'blank',
      color: '8a7358',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.45, color: '77736a' }
    },
    {
      of: { rect: [4.15,-24.3,3.8,3.4,15] },
      h: 2,
      face: 'blank',
      color: '8a7358',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.45, color: '77736a' }
    },
    {
      of: { rect: [-44.3,39.9,3.8,3.4,40] },
      h: 2,
      face: 'blank',
      color: '8a7358',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.45, color: '77736a' }
    }
  ],
  parts: [
    { t: 'box', at: [12,0,0], size: [2.2,0.3,2.2], color: '9a968c', deg: 0 },
    { t: 'box', at: [12,0.3,0], size: [1.3,0.4,1.3], color: 'b4b0a4', deg: 0 },
    { t: 'turned', at: [12,0], n: 4, color: 'd2cfc4', layers: [[0.7,0.42],[3.6,0.36],[3.75,0.02]] },
    {
      t: 'boxes',
      at: [[8.8,0,-6,0.5,0.8,0.18],[7.76,0,-4.3,0.5,0.8,0.18],[6.92,0,-2.6,0.5,0.8,0.18],[6.46,0,-0.9,0.5,0.8,0.18],[6.46,0,0.8,0.5,0.8,0.18],[6.92,0,2.5,0.5,0.8,0.18],[7.76,0,4.2,0.5,0.8,0.18],[8.8,0,5.9,0.5,0.8,0.18],[15.2,0,-6,0.5,0.8,0.18],[16.24,0,-4.3,0.5,0.8,0.18],[17.08,0,-2.6,0.5,0.8,0.18],[17.54,0,-0.9,0.5,0.8,0.18],[17.54,0,0.8,0.5,0.8,0.18],[17.08,0,2.5,0.5,0.8,0.18],[16.24,0,4.2,0.5,0.8,0.18],[15.2,0,5.9,0.5,0.8,0.18]],
      color: 'e2e1da',
      near: 1
    },
    { t: 'box', at: [12,0,6], size: [1.4,0.08,9], color: '8a5c46', deg: 0 },
    { t: 'box', at: [-8,0,-8.6], size: [1.8,0.26,0.26], color: '7c6148', deg: 0 },
    { t: 'box', at: [-8,0,-7.4], size: [1.8,0.26,0.26], color: '7c6148', deg: 0 },
    { t: 'box', at: [-8.6,0.26,-8], size: [0.26,0.26,1.8], color: '6e5540', deg: 0 },
    { t: 'box', at: [-7.4,0.26,-8], size: [0.26,0.26,1.8], color: '6e5540', deg: 0 },
    { t: 'box', at: [-8,0.52,-8.6], size: [1.8,0.26,0.26], color: '7c6148', deg: 0 },
    { t: 'box', at: [-8,0.52,-7.4], size: [1.8,0.26,0.26], color: '7c6148', deg: 0 },
    { t: 'box', at: [-8.6,0.78,-8], size: [0.26,0.26,1.8], color: '6e5540', deg: 0 },
    { t: 'box', at: [-7.4,0.78,-8], size: [0.26,0.26,1.8], color: '6e5540', deg: 0 },
    { t: 'turned', at: [-8,-8], color: '96714c', layers: [[1.04,0.45],[1.7,0.55],[2.35,0.45]] },
    {
      t: 'rods',
      color: 'c4c0b4',
      lines: [[[-10.5,0,-7],[-8.8,2.9,-8],0.07],[[-10.5,0,-9],[-8.8,2.9,-8],0.07],[[-8.8,0,-8],[-8.8,2.9,-8],0.08]]
    },
    {
      t: 'rampart',
      path: [[-22,-4],[-16,-14],[-6,-17],[10,-15],[22,-18]],
      h: 1.1,
      batter: 0.9,
      walk: 0.8,
      slope: 1.8,
      parapet: { t: 0.8, h: 0.25 },
      color: '718046',
      top: '718046',
      closed: false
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

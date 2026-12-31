// Caol Ila Distillery: Caol Ila on the Sound of Islay: a long white warehouse with the name in black letters along the shore, and the white still house with its three glazed gables and tall thin chimney farther up the bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caol_ila_distillery',
  title: 'Caol Ila Distillery',
  anchor: [-6.1094963,55.854665],
  heading: 81.119,
  description: 'Caol Ila on the Sound of Islay: a long white warehouse with the name in black letters along the shore, and the white still house with its three glazed gables and tall thin chimney farther up the bay.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.2,
    z: -79.4,
    step: 8,
    nx: 23,
    h: [23.6,23.6,23.5,23.5,23.6,23.5,23.5,23.4,23.3,22.4,3,-2.6,-2,-1.4,1.6,5.2,8.8,12,8.1,5.8,7.1,8.4,9.8,17,20.1,23.2,23.8,23.8,23.8,23.8,23.7,23.7,19.8,0.6,-1.8,-1.4,-1.2,0,1,2.2,3.7,5.3,6.8,8.1,9.5,10.8,-3,0.1,3.2,6.4,9.5,12.6,15.9,19.1,22.2,17.2,-1.5,-0.9,-0.5,-0.1,0.9,1.7,2.7,4.1,6.2,7.7,9,10.4,11.7,-2.7,-3,-3.3,-3.3,-3.3,-3.3,-3.2,-0.4,2.7,3.1,-1.2,-0.6,0.2,1,1.8,3.2,4.5,5.8,7.3,8.7,10,11.3,12.7,-2.3,-2.8,-3.1,-3.2,-3.3,-3.3,-3.1,-2.4,-2.4,-1.9,-1,-0.2,0.4,1.5,2.8,4.2,5.5,6.9,8.3,9.6,11,12.4,13.8,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-2.7,-2.3,-2.1,-1.6,-0.6,0.7,1.2,2.4,3.8,5.2,6.5,7.9,9.2,10.5,11.9,13.6,15.6,-1.4,-1.5,-1.7,-2,-2.4,-2.1,-2.1,-2,-1.3,-0.8,0,1,2.1,3.4,4.7,6.2,7.5,8.9,10.5,12.2,13.6,15.1,17,-0.8,-1.3,-1.3,-1.6,-2,-1.4,-1.4,-1.4,-1.2,0,0.7,1.6,3,4.4,5.7,7.1,8.4,10.3,12,13.5,14.9,16.5,18.2,-0.3,-1.1,-1.2,-1.3,-1.4,-1.3,-1.3,-1.1,-0.6,0.6,1.5,2.6,3.9,5.4,6.7,8.1,9.5,11.6,13.3,14.7,16,18,19.5,0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.7,0,0.9,2.2,3.6,4.9,6.3,7.7,9.2,10.9,12.9,14.9,16.4,17.8,19.8,20.6,0.9,0.4,0.3,0.2,0,-0.1,-0.2,-0.3,0.5,1.6,2.5,4.4,5.9,7.3,8.8,10.6,12.7,14.8,17.1,18,19,20.4,21.1,2,1.7,1.4,0.9,0.8,0.7,0.6,0.4,1.4,2.7,3.7,5.4,6.9,8.6,10.6,11.9,13.7,15.8,17.8,18.6,19.4,20.3,21.3,5.9,4.8,3.5,1.7,1.5,1.4,1.4,1.7,2.5,3.8,5.2,6.6,7.8,10.4,13.4,14,15.1,16.4,17.8,18.6,19.5,20.4,21.5,11.8,11.3,10,8.8,7.6,6.5,5.6,5.1,4.7,5.1,6.4,8.3,9.5,11.8,14.3,15.1,15.9,16.8,17.8,18.9,20,21,22.1,13,12.6,12.2,11.9,11.6,11.4,11.2,11.1,10.5,9.9,9.9,10.5,11.2,12.9,14.4,15.3,16.2,17.3,18.4,19.5,20.6,21.7,22.8]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'dcdcd6',
    wall2: 'c4c4bc',
    trim: '35383c',
    roof: '4a4c50',
    roof2: '9a9e9e',
    base: '6e6c66',
    glass: '46545e',
    door: '3a3e42'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'slate', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [99.4,-41.9,85,18.4,-37.8] },
      h: 9.2,
      floors: 3,
      face: { style: 'cottage', bay: 4.2, w: 0.8, h: 0.3, sillAt: 0.2, frame: '30343a', rows: { "2": 'blank' } },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.25 }
    },
    {
      of: { rect: [-8,0,20,16,0] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'curtain', bay: 1.7, frame: 'e8e8e2' } },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-14.665,0,6.67,16,0] },
      y: 8.6,
      h: 0.25,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, slot: 'roof2', over: 0.25, gableColor: 'dcdcd6' }
    },
    {
      of: { rect: [-7.995,0,6.67,16,0] },
      y: 8.6,
      h: 0.25,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, slot: 'roof2', over: 0.25, gableColor: 'dcdcd6' }
    },
    {
      of: { rect: [-1.325000000000001,0,6.669999999999998,16,0] },
      y: 8.6,
      h: 0.25,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, slot: 'roof2', over: 0.25, gableColor: 'dcdcd6' }
    },
    {
      of: { rect: [8.2,0.04999999999999982,12.4,15.9,0] },
      y: 0.02,
      h: 11.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.1, w: 1.5 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [17.7,2.2,6.6,10.4,0] },
      h: 5,
      floors: 2,
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'gable', pitch: 30, dir: 90 }
    },
    {
      of: { rect: [-4.65,16.2,42.099999999999994,16.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 4.2 },
      roof: { type: 'gable', pitch: 22, dir: 0, slot: 'roof2' }
    },
    {
      of: { rect: [27.599999999999998,16,22.4,17.200000000000003,0] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 4.2, w: 0.8, h: 0.3, sillAt: 0.2, frame: '30343a' },
      roof: { type: 'gable', pitch: 28, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: '1e2024',
      faces: [
        [[116.165,6.45,-66.939],[115.77,6.45,-66.633],[115.77,8.45,-66.633],[116.165,8.45,-66.939]],
        [[115.946,8.775,-66.813],[115.946,8.275,-66.813],[112.016,8.275,-63.765],[112.016,8.775,-63.765]],
        [[115.924,6.625,-66.841],[115.924,6.125,-66.841],[111.994,6.125,-63.793],[111.994,6.625,-63.793]],
        [[110.873,6.384,-62.835],[110.606,6.016,-62.627],[108.456,8.516,-60.959],[108.723,8.884,-61.167]],
        [[108.138,8.884,-60.757],[108.405,8.516,-60.964],[106.255,6.016,-59.296],[105.987,6.384,-59.089]],
        [[109.659,7.2,-61.981],[109.659,6.7,-61.981],[107.138,6.7,-60.025],[107.138,7.2,-60.025]],
        [[104.672,6.45,-58.024],[104.276,6.45,-57.718],[104.276,8.45,-57.718],[104.672,8.45,-58.024]],
        [[101.091,6.45,-55.291],[100.696,6.45,-54.984],[100.696,8.45,-54.984],[101.091,8.45,-55.291]],
        [[104.431,8.775,-57.926],[104.431,8.275,-57.926],[100.872,8.275,-55.165],[100.872,8.775,-55.165]],
        [[104.474,6.625,-57.871],[104.474,6.125,-57.871],[100.915,6.125,-55.11],[100.915,6.625,-55.11]],
        [[98.925,6.2,-53.567],[98.53,6.2,-53.26],[98.53,8.7,-53.26],[98.925,8.7,-53.567]],
        [[98.113,6.625,-52.981],[98.113,6.125,-52.981],[94.924,6.125,-50.508],[94.924,6.625,-50.508]],
        [[85.652,6.2,-43.271],[85.257,6.2,-42.965],[85.257,8.7,-42.965],[85.652,8.7,-43.271]],
        [[81.685,6.2,-40.194],[81.29,6.2,-39.888],[81.29,8.7,-39.888],[81.685,8.7,-40.194]],
        [[80.873,6.625,-39.608],[80.873,6.125,-39.608],[77.685,6.125,-37.135],[77.685,6.625,-37.135]],
        [[76.394,6.384,-36.09],[76.127,6.016,-35.882],[73.976,8.516,-34.214],[74.243,8.884,-34.422]],
        [[73.658,8.884,-34.012],[73.925,8.516,-34.219],[71.775,6.016,-32.551],[71.508,6.384,-32.344]],
        [[75.179,7.2,-35.236],[75.179,6.7,-35.236],[72.658,6.7,-33.28],[72.658,7.2,-33.28]]
      ]
    },
    { t: 'turned', slot: 'trim', at: [-10,11], n: 12, color: 'e4e4de', layers: [[0,1],[27,0.6],[27.1,0.75],[28.2,0.75]] },
    { t: 'turned', slot: 'trim', at: [-10,11], n: 12, color: '2c2e30', layers: [[28.2,0.7],[29.6,0.7]] },
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 2.6 }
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

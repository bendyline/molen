// Muaro Jambi Temple Compounds: Candi Tinggi at Muaro Jambi: a red brick temple base in stepped terraces with deep horizontal mouldings, a straight stair between flanking blocks on the east side, low side wings, a brick stupa stump and foundation walls around the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'muaro_jambi_temple_compounds',
  title: 'Muaro Jambi Temple Compounds',
  anchor: [103.668979,-1.4769713],
  heading: -1.1868238913561442,
  description: 'Candi Tinggi at Muaro Jambi: a red brick temple base in stepped terraces with deep horizontal mouldings, a straight stair between flanking blocks on the east side, low side wings, a brick stupa stump and foundation walls around the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.9,
    z: -29.7,
    step: 6,
    nx: 12,
    h: [0.9,0.9,1,1.2,1.3,1.4,1.4,1.4,1.2,0.9,0.7,0.4,0.6,0.7,0.8,0.9,1,1.1,1.2,1.3,1.1,0.8,0.6,0.3,0.1,0.4,0.5,0.6,0.7,0.8,0.9,1,0.9,0.7,0.5,0.1,-0.4,-0.1,0.2,0.3,0.5,0.6,0.7,0.7,0.7,0.6,0.3,0,-0.8,-0.5,-0.1,0,0.1,0.3,0.4,0.5,0.5,0.5,0.2,-0.1,-1.1,-0.8,-0.4,-0.3,-0.2,0,0.1,0.2,0.3,0.4,0.1,-0.2,-1,-0.8,-0.6,-0.6,-0.5,-0.3,-0.2,-0.1,0,0,-0.1,-0.4,-0.9,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.4,-0.3,-0.3,-0.4,-0.5,-0.8,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.6,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.1,-0.2,-0.3,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6]
  }
};

const design = {
  front: 0,
  deg: -158,
  tone: { wall: 'a8724a', trim: 'b8885a', roof: '7e5a40', base: '7e5a40', glass: '2a2018', door: '3a2a1a' },
  mat: { wall: 'brick', roof: 'stone_drywall', trim: 'brick', base: 'brick' },
  masses: [
    {
      of: { rect: [-0.375,0.927,17,14,-158] },
      y: 0,
      h: 3.4,
      floors: 1,
      color: 'a8724a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7e5a40' }
    },
    {
      of: { rect: [-0.599,1.483,11,10,-158] },
      y: 3.4,
      h: 2.2,
      floors: 1,
      color: 'b8885a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7e5a40' }
    },
    {
      of: { rect: [-0.824,2.04,6.4,6.2,-158] },
      y: 5.6,
      h: 1.5,
      floors: 1,
      color: 'a8724a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7e5a40' }
    },
    {
      of: { rect: [9.635,6.05,5.4,10.4,-158] },
      y: 0.02,
      h: 2.4,
      floors: 1,
      color: 'a8724a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7e5a40' }
    },
    {
      of: { rect: [-11.134,-2.341,5.4,10.4,-158] },
      y: 0.04,
      h: 2.4,
      floors: 1,
      color: 'a8724a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7e5a40' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.375,0,0.927], size: [17.7,0.3,14.7], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.375,0.3,0.927], size: [17.35,0.25,14.35], color: 'a8724a', deg: -158 },
    { t: 'box', at: [-0.375,2.8,0.927], size: [17.45,0.2,14.45], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.375,3,0.927], size: [17.8,0.47,14.8], color: 'b8885a', deg: -158 },
    { t: 'box', at: [-0.599,3.4,1.483], size: [11.7,0.3,10.7], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.599,3.6999999999999997,1.483], size: [11.35,0.25,10.35], color: 'a8724a', deg: -158 },
    { t: 'box', at: [-0.599,5,1.483], size: [11.45,0.2,10.45], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.599,5.199999999999999,1.483], size: [11.8,0.47,10.8], color: 'b8885a', deg: -158 },
    { t: 'box', at: [-0.824,5.6,2.04], size: [7.1000000000000005,0.3,6.9], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.824,5.8999999999999995,2.04], size: [6.75,0.25,6.55], color: 'a8724a', deg: -158 },
    { t: 'box', at: [-0.824,6.5,2.04], size: [6.8500000000000005,0.2,6.65], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-0.824,6.699999999999999,2.04], size: [7.2,0.47,7], color: 'b8885a', deg: -158 },
    { t: 'box', at: [9.635,0,6.05], size: [6.1000000000000005,0.3,11.1], color: '7e5a40', deg: -158 },
    { t: 'box', at: [9.635,0.3,6.05], size: [5.75,0.25,10.75], color: 'a8724a', deg: -158 },
    { t: 'box', at: [9.635,1.7999999999999998,6.05], size: [5.8500000000000005,0.2,10.85], color: '7e5a40', deg: -158 },
    { t: 'box', at: [9.635,2,6.05], size: [6.2,0.47,11.200000000000001], color: 'b8885a', deg: -158 },
    { t: 'box', at: [-11.134,0,-2.341], size: [6.1000000000000005,0.3,11.1], color: '7e5a40', deg: -158 },
    { t: 'box', at: [-11.134,0.3,-2.341], size: [5.75,0.25,10.75], color: 'a8724a', deg: -158 },
    {
      t: 'box',
      at: [-11.134,1.7999999999999998,-2.341],
      size: [5.8500000000000005,0.2,10.85],
      color: '7e5a40',
      deg: -158
    },
    { t: 'box', at: [-11.134,2,-2.341], size: [6.2,0.47,11.200000000000001], color: 'b8885a', deg: -158 },
    { t: 'box', at: [4.271,0,-10.57], size: [2.8,0.4,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [4.064,0,-10.06], size: [2.8,0.8,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [3.858,0,-9.55], size: [2.8,1.2000000000000002,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [3.652,0,-9.04], size: [2.8,1.6,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [3.446,0,-8.53], size: [2.8,2,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [3.24,0,-8.02], size: [2.8,2.4000000000000004,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [3.034,0,-7.51], size: [2.8,2.8000000000000003,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [2.828,0,-7], size: [2.8,3.2,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [2.622,0,-6.49], size: [2.8,3.6,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [2.416,0,-5.98], size: [2.8,4,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [2.21,0,-5.47], size: [2.8,4.4,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [2.004,0,-4.96], size: [2.8,4.800000000000001,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [1.798,0,-4.45], size: [2.8,5.2,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [1.592,0,-3.941], size: [2.8,5.6000000000000005,0.6], color: '7e5a40', deg: -158 },
    { t: 'box', at: [5.54,0,-7.037], size: [2,2.6,3.4], color: 'b8885a', deg: -158 },
    { near: 1, t: 'box', at: [5.54,0,-7.037], size: [2.7,0.3,4.1], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [5.54,0.3,-7.037], size: [2.35,0.25,3.75], color: 'a8724a', deg: -158 },
    { near: 1, t: 'box', at: [5.54,2,-7.037], size: [2.45,0.2,3.85], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [5.54,2.2,-7.037], size: [2.8,0.47,4.2], color: 'b8885a', deg: -158 },
    { t: 'box', at: [4.341,3.4,-4.07], size: [2,1.6,3.2], color: 'b8885a', deg: -158 },
    { near: 1, t: 'box', at: [4.341,3.4,-4.07], size: [2.7,0.3,3.9000000000000004], color: '7e5a40', deg: -158 },
    {
      near: 1,
      t: 'box',
      at: [4.341,3.6999999999999997,-4.07],
      size: [2.35,0.25,3.5500000000000003],
      color: 'a8724a',
      deg: -158
    },
    { near: 1, t: 'box', at: [4.341,4.4,-4.07], size: [2.45,0.2,3.6500000000000004], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [4.341,4.6,-4.07], size: [2.8,0.47,4], color: 'b8885a', deg: -158 },
    { t: 'box', at: [0.904,0,-8.91], size: [2,2.6,3.4], color: 'b8885a', deg: -158 },
    { near: 1, t: 'box', at: [0.904,0,-8.91], size: [2.7,0.3,4.1], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [0.904,0.3,-8.91], size: [2.35,0.25,3.75], color: 'a8724a', deg: -158 },
    { near: 1, t: 'box', at: [0.904,2,-8.91], size: [2.45,0.2,3.85], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [0.904,2.2,-8.91], size: [2.8,0.47,4.2], color: 'b8885a', deg: -158 },
    { t: 'box', at: [-0.295,3.4,-5.943], size: [2,1.6,3.2], color: 'b8885a', deg: -158 },
    { near: 1, t: 'box', at: [-0.295,3.4,-5.943], size: [2.7,0.3,3.9000000000000004], color: '7e5a40', deg: -158 },
    {
      near: 1,
      t: 'box',
      at: [-0.295,3.6999999999999997,-5.943],
      size: [2.35,0.25,3.5500000000000003],
      color: 'a8724a',
      deg: -158
    },
    { near: 1, t: 'box', at: [-0.295,4.4,-5.943], size: [2.45,0.2,3.6500000000000004], color: '7e5a40', deg: -158 },
    { near: 1, t: 'box', at: [-0.295,4.6,-5.943], size: [2.8,0.47,4], color: 'b8885a', deg: -158 },
    { t: 'wall', path: [[0.909,5.76],[-4.655,3.512]], h: 1.4, thick: 0.9, ragged: 0.45, step: 1.2, color: 'a8724a' },
    { t: 'wall', path: [[0.909,5.76],[2.931,0.753]], h: 1.1, thick: 0.9, ragged: 0.45, step: 1.2, color: 'a8724a' },
    { t: 'wall', path: [[-4.655,3.512],[-2.632,-1.495]], h: 1, thick: 0.9, ragged: 0.45, step: 1.2, color: 'a8724a' },
    {
      t: 'turned',
      at: [19.134,-1.976],
      layers: [[0,2],[0.7,2],[0.8,1.7],[1.7,1.65],[1.9,1.9],[2.2,1.45],[2.9,1.2],[3,0.8],[3.8,0.75],[3.9,0.2]],
      color: 'a8724a',
      n: 8
    },
    { t: 'box', at: [-10.625,0,-15.078], size: [7,0.7,6], color: 'a8724a', deg: -158 },
    { t: 'box', at: [-10.625,0.7,-15.078], size: [4.6,0.5,3.8], color: 'b8885a', deg: -158 },
    { t: 'wall', path: [[16.081,21.597],[-26.57,4.365]], h: 0.8, thick: 0.8, color: '7e5a40' },
    { t: 'wall', path: [[16.081,21.597],[28.068,-8.073]], h: 0.8, thick: 0.8, color: '7e5a40' },
    { t: 'wall', path: [[-26.57,4.365],[-14.582,-25.305]], h: 0.8, thick: 0.8, color: '7e5a40' },
    { t: 'wall', path: [[28.068,-8.073],[11.379,-14.816]], h: 0.8, thick: 0.8, color: '7e5a40' },
    { t: 'wall', path: [[2.107,-18.562],[-14.582,-25.305]], h: 0.8, thick: 0.8, color: '7e5a40' }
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

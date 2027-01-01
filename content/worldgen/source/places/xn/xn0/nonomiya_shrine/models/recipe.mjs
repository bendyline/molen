// Nonomiya Shrine: Nonomiya Shrine in Arashiyama: two small dark timber shrine halls with gabled bark-coloured roofs behind a red picket fence, and before them a plain torii of dark unbarked wood hung with a straw rope and paper streamers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nonomiya_shrine',
  title: 'Nonomiya Shrine',
  anchor: [135.67416539,35.01775661],
  heading: -20.55604522,
  description: 'Nonomiya Shrine in Arashiyama: two small dark timber shrine halls with gabled bark-coloured roofs behind a red picket fence, and before them a plain torii of dark unbarked wood hung with a straw rope and paper streamers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '5a4636', trim: '6e5a46', roof: '4b453c', base: '8a857a', glass: '251f1a', door: '2e241c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.9,0,6.8,8.6,0] },
      h: 0.45,
      floors: 1,
      slot: 'base',
      color: '8a857a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.6,-2.1,4.6,3.3,0] },
      y: 0.45,
      h: 2.5,
      floors: 1,
      color: '5a4636',
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 1.2, w: 1, h: 0.62, sillAt: 0.2, frame: '2e241c', glass: '251f1a' } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, over: 0.8, dir: 0, verge: 'board', gableColor: '5a4636' }
    },
    {
      of: { rect: [-1.6,2.1,4.6,3.6,0] },
      y: 0.45,
      h: 2.5,
      floors: 1,
      color: '5a4636',
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 1.2, w: 1, h: 0.62, sillAt: 0.2, frame: '2e241c', glass: '251f1a' } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, over: 0.8, dir: 0, verge: 'board', gableColor: '5a4636' }
    },
    { of: { rect: [-1.6,6.4,2.2,2.2,0] }, h: 0.4, hidden: true }
  ],
  parts: [
    { t: 'box', at: [1.95,0.45,-3.3], size: [0.18,2.3,0.18], color: '3a2e24', deg: 0 },
    { t: 'box', at: [1.95,0.45,-0.9000000000000001], size: [0.18,2.3,0.18], color: '3a2e24', deg: 0 },
    {
      t: 'sheet',
      color: '4b453c',
      faces: [
        [[0.6,3.25,-3.8],[0.6,3.25,-0.40000000000000013],[2.5,2.7,-0.40000000000000013],[2.5,2.7,-3.8]],
        [[2.5,2.68,-3.8],[2.5,2.68,-0.40000000000000013],[0.6,3.23,-0.40000000000000013],[0.6,3.23,-3.8]]
      ]
    },
    { t: 'box', at: [2.05,1.9,-2.1], size: [0.08,0.55,0.35], color: 'd8cfb4', deg: 0 },
    { t: 'box', at: [1.95,0.45,0.9000000000000001], size: [0.18,2.3,0.18], color: '3a2e24', deg: 0 },
    { t: 'box', at: [1.95,0.45,3.3], size: [0.18,2.3,0.18], color: '3a2e24', deg: 0 },
    {
      t: 'sheet',
      color: '4b453c',
      faces: [
        [[0.6,3.25,0.40000000000000013],[0.6,3.25,3.8],[2.5,2.7,3.8],[2.5,2.7,0.40000000000000013]],
        [[2.5,2.68,0.40000000000000013],[2.5,2.68,3.8],[0.6,3.23,3.8],[0.6,3.23,0.40000000000000013]]
      ]
    },
    { t: 'box', at: [2.05,1.9,2.1], size: [0.08,0.55,0.35], color: 'd8cfb4', deg: 0 },
    {
      t: 'rods',
      color: 'b4402c',
      lines: [
        [[3.2,0.95,-4.2],[3.2,0.95,-0.95],0.07],
        [[3.2,0.5,-4.2],[3.2,0.5,-0.95],0.05],
        [[3.2,0,-4.2],[3.2,1.1,-4.2],0.05],
        [[3.2,0,-3.8800000000000003],[3.2,1.1,-3.8800000000000003],0.05],
        [[3.2,0,-3.56],[3.2,1.1,-3.56],0.05],
        [[3.2,0,-3.24],[3.2,1.1,-3.24],0.05],
        [[3.2,0,-2.92],[3.2,1.1,-2.92],0.05],
        [[3.2,0,-2.6],[3.2,1.1,-2.6],0.05],
        [[3.2,0,-2.2800000000000002],[3.2,1.1,-2.2800000000000002],0.05],
        [[3.2,0,-1.96],[3.2,1.1,-1.96],0.05],
        [[3.2,0,-1.6400000000000001],[3.2,1.1,-1.6400000000000001],0.05],
        [[3.2,0,-1.3200000000000003],[3.2,1.1,-1.3200000000000003],0.05],
        [[3.2,0,-1],[3.2,1.1,-1],0.05]
      ]
    },
    {
      t: 'rods',
      color: 'b4402c',
      lines: [
        [[3.2,0.95,0.95],[3.2,0.95,4.2],0.07],
        [[3.2,0.5,0.95],[3.2,0.5,4.2],0.05],
        [[3.2,0,0.95],[3.2,1.1,0.95],0.05],
        [[3.2,0,1.27],[3.2,1.1,1.27],0.05],
        [[3.2,0,1.5899999999999999],[3.2,1.1,1.5899999999999999],0.05],
        [[3.2,0,1.91],[3.2,1.1,1.91],0.05],
        [[3.2,0,2.23],[3.2,1.1,2.23],0.05],
        [[3.2,0,2.55],[3.2,1.1,2.55],0.05],
        [[3.2,0,2.87],[3.2,1.1,2.87],0.05],
        [[3.2,0,3.1900000000000004],[3.2,1.1,3.1900000000000004],0.05],
        [[3.2,0,3.51],[3.2,1.1,3.51],0.05],
        [[3.2,0,3.83],[3.2,1.1,3.83],0.05],
        [[3.2,0,4.15],[3.2,1.1,4.15],0.05]
      ]
    },
    { t: 'steps', mass: 0, edge: 1, n: 3, w: 3, h: 0.45, out: 0.9 },
    { t: 'torii', at: [8.4,0], deg: 90, w: 3.3, h: 3.9, r: 0.2, color: '2b2522', top: '2b2522', style: 'shinmei' },
    { t: 'rods', color: 'bfa774', lines: [[[8.4,2.95,-1.6],[8.4,2.7,0],0.08],[[8.4,2.7,0],[8.4,2.95,1.6],0.08]] },
    { t: 'box', at: [8.4,2.2,-0.9], size: [0.05,0.45,0.2], color: 'eeeade', deg: 0 },
    { t: 'box', at: [8.4,2.2,-0.3], size: [0.05,0.45,0.2], color: 'eeeade', deg: 0 },
    { t: 'box', at: [8.4,2.2,0.3], size: [0.05,0.45,0.2], color: 'eeeade', deg: 0 },
    { t: 'box', at: [8.4,2.2,0.9], size: [0.05,0.45,0.2], color: 'eeeade', deg: 0 },
    { t: 'box', at: [4.6,0,-3.4], size: [0.14,1.5,0.14], color: 'b4402c', deg: 0 },
    { t: 'box', at: [4.6,1.5,-3.4], size: [0.55,0.55,0.55], color: 'b4402c', deg: 0 },
    { t: 'turned', at: [4.6,-3.4], layers: [[2.05,0.55],[2.4,0.05]], n: 4, color: '4b453c', deg: 45 },
    { t: 'box', at: [2.1,0,5.5], size: [0.16,2.3,0.16], color: '3a2e24', deg: 0 },
    { t: 'box', at: [3.9,0,5.5], size: [0.16,2.3,0.16], color: '3a2e24', deg: 0 },
    { t: 'box', at: [3.9,0,7.300000000000001], size: [0.16,2.3,0.16], color: '3a2e24', deg: 0 },
    { t: 'box', at: [2.1,0,7.300000000000001], size: [0.16,2.3,0.16], color: '3a2e24', deg: 0 },
    { t: 'turned', at: [3,6.4], layers: [[2.3,1.85],[3.2,0.1]], n: 4, color: '3c3a36', deg: 45 },
    { t: 'wall', path: [[6.8,-6.2],[6.8,-4.4]], h: 1.2, thick: 0.15, color: '6b5a3a' },
    { t: 'wall', path: [[6.8,5.2],[6.8,7]], h: 1.2, thick: 0.15, color: '6b5a3a' }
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

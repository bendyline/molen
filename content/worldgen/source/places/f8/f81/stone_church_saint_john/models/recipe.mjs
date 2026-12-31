// Stone Church (Saint John): Saint John's Stone Church: a Gothic Revival church of brown ballast stone with a square central tower on its front carrying four tall pinnacles, a clock and pointed openings, red doors, and a long side of tall pointed white-framed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stone_church_saint_john',
  title: 'Stone Church (Saint John)',
  anchor: [-66.06158728,45.27617501],
  heading: 168.11134196,
  description: 'Saint John\'s Stone Church: a Gothic Revival church of brown ballast stone with a square central tower on its front carrying four tall pinnacles, a clock and pointed openings, red doors, and a long side of tall pointed white-framed windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.5,
    z: -22.9,
    step: 6,
    nx: 6,
    h: [2.6,2.2,1.9,1.5,1.2,0.9,2,1.7,1.4,1,0.7,0.2,1.6,1.2,0.8,0.5,0,-0.6,1.5,1.1,0.5,0,-0.7,-1.4,1.4,1,0.2,-0.5,-1.3,-2.1,0.7,0.2,-0.5,-1.2,-1.9,-2.7,-0.2,-0.9,-1.6,-2.3,-3,-3.7,-1,-1.8,-2.7,-3.4,-4.1,-4.8,-1.6,-2.7,-3.7,-4.6,-5.4,-6.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '8a785c', trim: 'b3a68a', roof: '4d5058', base: '6e6250', glass: '39424e', door: 'a8452f' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-4.6,19.4,28,0] },
      h: 9.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.3,
        w: 2.1,
        h: 0.66,
        sillAt: 0.2,
        lights: [3,4],
        surround: 'hood',
        trim: 'e4e2da',
        frame: 'eeece6'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 90, maxGable: 24, gableColor: '8a785c' }
    },
    {
      of: { rect: [-0.6,13,19.2,7.4,0] },
      h: 10.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6.4,
        w: 1.6,
        h: 0.5,
        sillAt: 0.3,
        lights: [3,4],
        surround: 'hood',
        trim: 'e4e2da',
        frame: 'eeece6'
      },
      base: { h: 0.9, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: { rect: [0.2,15,7,7.2,0] },
      h: 24.4,
      floors: [11,6.4,7],
      color: '736650',
      face: {
        style: 'gothic',
        bay: 8,
        n: 1,
        w: 1.8,
        h: 0.7,
        sillAt: 0.14,
        surround: 'hood',
        trim: 'd8d4c8',
        rows: { "0": 'blank', "1": 'blank' }
      },
      courses: [1,2],
      quoins: 'b3a68a',
      base: { h: 0.9, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 2.4, h: 4, head: 'pointed', steps: 2 },
    { t: 'window', mass: 2, edge: 0, y: 5.4, w: 2.4, h: 4.8, head: 'pointed' },
    { t: 'clock', mass: 2, edge: 0, y: 14.6, r: 1.1 },
    { t: 'clock', mass: 2, edge: 1, y: 14.6, r: 1.1 },
    { t: 'clock', mass: 2, edge: 3, y: 14.6, r: 1.1 },
    { t: 'door', mass: 0, edge: 3, u: 0.92, w: 1.6, h: 3.2, head: 'pointed' },
    { t: 'door', near: 1, at: [-6.6,16.75], w: 1.5, h: 3.2 },
    { t: 'door', near: 1, at: [5.6,16.75], w: 1.5, h: 3.2 },
    {
      t: 'box',
      at: [-3.0999999999999996,22,11.6],
      size: [0.9900000000000001,4.600000000000001,0.9900000000000001],
      color: '736650',
      deg: 0
    },
    {
      t: 'turned',
      at: [-3.0999999999999996,11.6],
      layers: [[26.6,0.7150000000000001],[26.950000000000003,0.55],[30.6,0.05]],
      n: 4,
      color: '736650',
      deg: 45
    },
    {
      t: 'box',
      at: [3.5,22,11.6],
      size: [0.9900000000000001,4.600000000000001,0.9900000000000001],
      color: '736650',
      deg: 0
    },
    {
      t: 'turned',
      at: [3.5,11.6],
      layers: [[26.6,0.7150000000000001],[26.950000000000003,0.55],[30.6,0.05]],
      n: 4,
      color: '736650',
      deg: 45
    },
    {
      t: 'box',
      at: [3.5,22,18.4],
      size: [0.9900000000000001,4.600000000000001,0.9900000000000001],
      color: '736650',
      deg: 0
    },
    {
      t: 'turned',
      at: [3.5,18.4],
      layers: [[26.6,0.7150000000000001],[26.950000000000003,0.55],[30.6,0.05]],
      n: 4,
      color: '736650',
      deg: 45
    },
    {
      t: 'box',
      at: [-3.0999999999999996,22,18.4],
      size: [0.9900000000000001,4.600000000000001,0.9900000000000001],
      color: '736650',
      deg: 0
    },
    {
      t: 'turned',
      at: [-3.0999999999999996,18.4],
      layers: [[26.6,0.7150000000000001],[26.950000000000003,0.55],[30.6,0.05]],
      n: 4,
      color: '736650',
      deg: 45
    },
    { t: 'box', at: [-9.9,0,16.4], size: [0.9,12.6,0.9], color: '736650', deg: 0 },
    { t: 'turned', at: [-9.9,16.4], layers: [[12.6,0.65],[12.95,0.5],[15.6,0.05]], n: 4, color: '736650', deg: 45 },
    { t: 'box', at: [8.7,0,16.4], size: [0.9,12.6,0.9], color: '736650', deg: 0 },
    { t: 'turned', at: [8.7,16.4], layers: [[12.6,0.65],[12.95,0.5],[15.6,0.05]], n: 4, color: '736650', deg: 45 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 0.8, d: 0.8, h: 8.4 }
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

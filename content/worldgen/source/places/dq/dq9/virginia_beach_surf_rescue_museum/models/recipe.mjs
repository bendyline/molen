// Virginia Beach Surf & Rescue Museum: The Old Coast Guard Station at Virginia Beach, now the Surf and Rescue Museum: a white clapboard house with a tall front gable to the boardwalk, a veranda on white posts and a square white lookout tower with a railed gallery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'virginia_beach_surf_rescue_museum',
  title: 'Virginia Beach Surf & Rescue Museum',
  anchor: [-75.97560028,36.85222018],
  heading: -14.036,
  description: 'The Old Coast Guard Station at Virginia Beach, now the Surf and Rescue Museum: a white clapboard house with a tall front gable to the boardwalk, a veranda on white posts and a square white lookout tower with a railed gallery.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e9e8e1', trim: 'f6f4ee', roof: '6c6259', base: 'b0a898', glass: '36454e', door: 'e9e8e1' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0.4,-0.2,19.6,11.2,0] },
      h: 5.4,
      floors: [2.9,2.5],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1,
        h: 0.55,
        sillAt: 0.24,
        lights: [2,2],
        surround: 'flat',
        trim: 'f6f4ee',
        frame: 'f6f4ee'
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: 'all',
      depth: 2.5,
      h: 3,
      bay: 2.7,
      r: 0.11,
      rise: 1,
      color: 'f6f4ee',
      roofColor: '6c6259'
    },
    { t: 'box', at: [2.7,0,-6.3], size: [4.1,10.4,4.1], slot: 'wall' },
    { t: 'window', at: [4.83,-6.3], deg: -90, y: 8, w: 1, h: 1.3 },
    { t: 'box', at: [2.7,10.4,-6.3], size: [5.3,0.25,5.3], color: 'f6f4ee' },
    {
      t: 'rods',
      color: 'f6f4ee',
      lines: [
        [[0.15000000000000036,11.55,-8.85],[5.25,11.55,-8.85],0.07],
        [[0.15000000000000036,11.55,-8.85],[0.15000000000000036,11.55,-3.75],0.07],
        [[0.15000000000000036,10.65,-8.85],[0.15000000000000036,11.55,-8.85],0.05],
        [[0.15000000000000036,10.65,-8.85],[0.15000000000000036,11.55,-8.85],0.05],
        [[1.85,10.65,-8.85],[1.85,11.55,-8.85],0.05],
        [[0.15000000000000036,10.65,-7.1499999999999995],[0.15000000000000036,11.55,-7.1499999999999995],0.05],
        [[3.5500000000000003,10.65,-8.85],[3.5500000000000003,11.55,-8.85],0.05],
        [[0.15000000000000036,10.65,-5.45],[0.15000000000000036,11.55,-5.45],0.05],
        [[5.25,10.65,-8.85],[5.25,11.55,-8.85],0.05],
        [[0.15000000000000036,10.65,-3.75],[0.15000000000000036,11.55,-3.75],0.05],
        [[0.15000000000000036,11.55,-3.75],[5.25,11.55,-3.75],0.07],
        [[5.25,11.55,-8.85],[5.25,11.55,-3.75],0.07],
        [[0.15000000000000036,10.65,-3.75],[0.15000000000000036,11.55,-3.75],0.05],
        [[5.25,10.65,-8.85],[5.25,11.55,-8.85],0.05],
        [[1.85,10.65,-3.75],[1.85,11.55,-3.75],0.05],
        [[5.25,10.65,-7.1499999999999995],[5.25,11.55,-7.1499999999999995],0.05],
        [[3.5500000000000003,10.65,-3.75],[3.5500000000000003,11.55,-3.75],0.05],
        [[5.25,10.65,-5.45],[5.25,11.55,-5.45],0.05],
        [[5.25,10.65,-3.75],[5.25,11.55,-3.75],0.05],
        [[5.25,10.65,-3.75],[5.25,11.55,-3.75],0.05]
      ]
    },
    { t: 'box', at: [2.7,10.65,-6.3], size: [3.2,2.3,3.2], color: 'e9e8e1' },
    { t: 'window', at: [4.33,-6.3], deg: -90, y: 11.2, w: 1.9, h: 1.3, lights: [3,2], color: 'f6f4ee' },
    { t: 'window', at: [2.7,-4.67], deg: 0, y: 11.2, w: 1.9, h: 1.3, lights: [3,2], color: 'f6f4ee' },
    { t: 'window', at: [1.07,-6.3], deg: 90, y: 11.2, w: 1.9, h: 1.3, lights: [3,2], color: 'f6f4ee' },
    { t: 'window', at: [2.7,-7.93], deg: 180, y: 11.2, w: 1.9, h: 1.3, lights: [3,2], color: 'f6f4ee' },
    { t: 'box', at: [2.7,12.95,-6.3], size: [3.9,0.2,3.9], color: 'f6f4ee' },
    { t: 'turned', at: [2.7,-6.3], color: '524a44', layers: [[13.15,2.6],[14,1.2],[14.4,0.15]] },
    { t: 'door', mass: 0, edge: 1, w: 1.5, h: 2.5 },
    { t: 'rods', color: 'f0efea', lines: [[[15.5,0,6],[15.5,13,6],0.12],[[15.5,8.5,3.6],[15.5,8.5,8.4],0.07]] },
    { t: 'box', at: [15.5,11.4,6.9], size: [0.08,1.2,1.7], color: 'c02f28' },
    {
      t: 'sign',
      at: [15.2,-2.5],
      deg: -90,
      text: 'THE OLD\nCOAST GUARD\nSTATION',
      h: 0.34,
      y: 1,
      color: '1d2b45',
      board: 'f4f2ea',
      w: 3.4
    },
    {
      t: 'rods',
      near: 1,
      color: 'e8e4da',
      lines: [[[15.1,0,-3.8],[15.1,1.2,-3.8],0.08],[[15.1,0,-1.2],[15.1,1.2,-1.2],0.08]]
    },
    { t: 'rods', color: 'e8e6de', lines: [[[13.6,0.8,1.2],[13.9,0.8,4.6],0.55]] },
    { t: 'rods', near: 1, color: '8a3a30', lines: [[[13.6,1.3,1.1],[13.9,1.3,4.7],0.12]] }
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

// Castle of Tavira: Remains of Tavira castle: pale rubble stone walls round the castle garden, a square tower, square merlons, a round-headed gate with a dark green door, a broken wall top and stone stairs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_tavira',
  title: 'Castle of Tavira',
  anchor: [-7.6512362,37.1252403],
  heading: 0.5880026036177335,
  description: 'Remains of Tavira castle: pale rubble stone walls round the castle garden, a square tower, square merlons, a round-headed gate with a dark green door, a broken wall top and stone stairs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.4,
    z: -19.7,
    step: 6,
    nx: 8,
    h: [2.5,2.2,1.8,1.4,1,0.6,0.2,-0.2,2.2,1.9,1.5,1.1,0.7,0.2,-0.2,-0.6,1.8,1.5,1.1,0.7,0.3,-0.2,-0.6,-0.9,1.5,1.1,0.7,0.3,-0.1,-0.6,-1,-1.3,1,0.7,0.3,-0.1,-0.6,-1,-1.3,-1.7,0.6,0.3,-0.1,-0.6,-1,-1.4,-1.7,-2,0.2,-0.1,-0.5,-0.9,-1.4,-1.7,-2.1,-2.4,-0.1,-0.4,-0.8,-1.2,-1.6,-2,-2.4,-2.7]
  }
};

const design = {
  tone: { wall: 'b09c80', roof: 'a89878', trim: 'd3c8b2', base: '8f8068', glass: '26221c', door: '2f4a3c' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-12.5,12.1,5,5,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.25 },
      cornice: 'none',
      quoins: 'd3c8b2',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.75, gap: 0.6, h: 0.75 } }
    },
    {
      of: { rect: [-5.2,13.7,2.8,2.2,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-10,12],[-1.5,12]], h: 7, thick: 1.6, color: 'b09c80', crenel: { w: 0.75, gap: 0.6, h: 0.75 } },
    { t: 'gate', at: [1.25,12], w: 5.5, h: 7, thick: 1.6, arches: [{"u":0.5,"w":2.1,"h":3.9}], color: 'b09c80' },
    {
      t: 'door',
      at: [1.25,12.2],
      deg: 0,
      w: 2.05,
      h: 3.85,
      head: 'round',
      surround: 'arch',
      trim: 'd3c8b2',
      color: '2f4a3c'
    },
    {
      t: 'wall',
      path: [[4,12],[8,11.5],[12,9],[15,6]],
      h: [7,8.4,7.4,5],
      thick: 1.6,
      color: 'b09c80',
      ragged: 0.22,
      step: 1
    },
    {
      t: 'wall',
      path: [[-13.4,9.6],[-14.6,2]],
      h: 6,
      thick: 1.6,
      color: 'b09c80',
      crenel: { w: 0.75, gap: 0.6, h: 0.75 }
    },
    {
      t: 'wall',
      path: [[-15,-1],[-15.6,-9],[-4,-13]],
      h: 5.6,
      thick: 1.6,
      color: 'b09c80',
      crenel: { w: 0.75, gap: 0.6, h: 0.75 }
    },
    { t: 'tower', at: [-2.4,-13.4], w: 4.2, h: 7.6, stages: [1], belfry: false, top: 'crenel', y: 0.02 },
    { t: 'wall', path: [[15,6],[16,-3]], h: [5,3], thick: 1.6, color: 'b09c80', ragged: 0.4 },
    { t: 'box', at: [4.4,0,10.4], size: [0.38,4.48,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [4.76,0,10.4], size: [0.38,4.16,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.12,0,10.4], size: [0.38,3.84,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.48,0,10.4], size: [0.38,3.52,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [5.84,0,10.4], size: [0.38,3.2,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.2,0,10.4], size: [0.38,2.88,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.56,0,10.4], size: [0.38,2.56,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [6.92,0,10.4], size: [0.38,2.24,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [7.28,0,10.4], size: [0.38,1.92,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [7.64,0,10.4], size: [0.38,1.6,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [8,0,10.4], size: [0.38,1.28,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [8.36,0,10.4], size: [0.38,0.96,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [8.72,0,10.4], size: [0.38,0.64,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' },
    { t: 'box', at: [9.08,0,10.4], size: [0.38,0.32,1.2], color: 'd3c8b2', deg: 0, slot: 'trim' }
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

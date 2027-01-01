// Oldest Wooden School House: The Oldest Wooden School House on St. George Street, St. Augustine: a tiny cabin of weathered horizontal cedar boards with a steep shingled roof, one middle dormer, a chimney at one end, shuttered windows either side of a plank door, a chain over the roof and an old anchor at the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oldest_wooden_school_house',
  title: 'Oldest Wooden School House',
  anchor: [-81.31357305,29.89734374],
  heading: 75.964,
  description: 'The Oldest Wooden School House on St. George Street, St. Augustine: a tiny cabin of weathered horizontal cedar boards with a steep shingled roof, one middle dormer, a chimney at one end, shuttered windows either side of a plank door, a chain over the roof and an old anchor at the corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '857663', trim: '9a8d78', roof: '77736c', base: '6a6258', glass: '2a2c2c', door: '7d7a72' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,-0.09999999999999987,7.7,8,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'rods',
      lines: [
        [[-3.8,0.3,-4.17],[3.8,0.3,-4.17],0.025],
        [[-3.8,0.62,-4.17],[3.8,0.62,-4.17],0.025],
        [[-3.8,0.94,-4.17],[3.8,0.94,-4.17],0.025],
        [[-3.8,1.26,-4.17],[3.8,1.26,-4.17],0.025],
        [[-3.8,1.58,-4.17],[3.8,1.58,-4.17],0.025],
        [[-3.8,1.9000000000000001,-4.17],[3.8,1.9000000000000001,-4.17],0.025],
        [[-3.8,2.2199999999999998,-4.17],[3.8,2.2199999999999998,-4.17],0.025],
        [[-3.8,2.54,-4.17],[3.8,2.54,-4.17],0.025],
        [[-3.8,2.86,-4.17],[3.8,2.86,-4.17],0.025]
      ],
      color: '5c5044',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[-3.92,0.3,-4],[-3.92,0.3,3.8],0.025],
        [[-3.92,0.62,-4],[-3.92,0.62,3.8],0.025],
        [[-3.92,0.94,-4],[-3.92,0.94,3.8],0.025],
        [[-3.92,1.26,-4],[-3.92,1.26,3.8],0.025],
        [[-3.92,1.58,-4],[-3.92,1.58,3.8],0.025],
        [[-3.92,1.9000000000000001,-4],[-3.92,1.9000000000000001,3.8],0.025],
        [[-3.92,2.2199999999999998,-4],[-3.92,2.2199999999999998,3.8],0.025],
        [[-3.92,2.54,-4],[-3.92,2.54,3.8],0.025],
        [[-3.92,2.86,-4],[-3.92,2.86,3.8],0.025]
      ],
      color: '5c5044',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[3.92,0.3,-4],[3.92,0.3,3.8],0.025],
        [[3.92,0.62,-4],[3.92,0.62,3.8],0.025],
        [[3.92,0.94,-4],[3.92,0.94,3.8],0.025],
        [[3.92,1.26,-4],[3.92,1.26,3.8],0.025],
        [[3.92,1.58,-4],[3.92,1.58,3.8],0.025],
        [[3.92,1.9000000000000001,-4],[3.92,1.9000000000000001,3.8],0.025],
        [[3.92,2.2199999999999998,-4],[3.92,2.2199999999999998,3.8],0.025],
        [[3.92,2.54,-4],[3.92,2.54,3.8],0.025],
        [[3.92,2.86,-4],[3.92,2.86,3.8],0.025]
      ],
      color: '5c5044',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[-3.8,0.3,3.9699999999999998],[3.8,0.3,3.9699999999999998],0.025],
        [[-3.8,0.62,3.9699999999999998],[3.8,0.62,3.9699999999999998],0.025],
        [[-3.8,0.94,3.9699999999999998],[3.8,0.94,3.9699999999999998],0.025],
        [[-3.8,1.26,3.9699999999999998],[3.8,1.26,3.9699999999999998],0.025],
        [[-3.8,1.58,3.9699999999999998],[3.8,1.58,3.9699999999999998],0.025],
        [[-3.8,1.9000000000000001,3.9699999999999998],[3.8,1.9000000000000001,3.9699999999999998],0.025],
        [[-3.8,2.2199999999999998,3.9699999999999998],[3.8,2.2199999999999998,3.9699999999999998],0.025],
        [[-3.8,2.54,3.9699999999999998],[3.8,2.54,3.9699999999999998],0.025],
        [[-3.8,2.86,3.9699999999999998],[3.8,2.86,3.9699999999999998],0.025]
      ],
      color: '5c5044',
      near: 2
    },
    {
      t: 'window',
      at: [-2.25,-4.22],
      deg: 180,
      y: 1,
      w: 0.95,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '5c5044',
      trim: '9a8d78'
    },
    {
      t: 'window',
      at: [2.25,-4.22],
      deg: 180,
      y: 1,
      w: 0.95,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '5c5044',
      trim: '9a8d78'
    },
    { t: 'box', at: [-3.013,1,-4.194999999999999], size: [0.418,1.15,0.07], color: '7d7a72', near: 1 },
    { t: 'box', at: [-1.487,1,-4.194999999999999], size: [0.418,1.15,0.07], color: '7d7a72', near: 1 },
    { t: 'box', at: [1.487,1,-4.194999999999999], size: [0.418,1.15,0.07], color: '7d7a72', near: 1 },
    { t: 'box', at: [3.013,1,-4.194999999999999], size: [0.418,1.15,0.07], color: '7d7a72', near: 1 },
    { t: 'door', at: [0.1,-4.2], deg: 180, w: 1.15, h: 2.15, color: '7d7a72', surround: 'flat' },
    {
      t: 'window',
      at: [0.1,-4.28],
      deg: 180,
      y: 1.35,
      w: 0.45,
      h: 0.4,
      head: 'flat',
      surround: 'none',
      lights: [2,1],
      frame: 'eeeae0'
    },
    { t: 'dormers', mass: 0, edge: 2, n: 1, w: 1.5, h: 1.25, roof: 'gable' },
    {
      t: 'window',
      at: [-3.95,-0.1],
      deg: 90,
      y: 3.9,
      w: 0.7,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '5c5044',
      trim: '9a8d78'
    },
    { t: 'chimneys', at: [[3,0,7.1,0.85,0.85]] },
    {
      t: 'sign',
      at: [2.3,-4.19],
      deg: 180,
      y: 2.2,
      h: 0.09,
      text: 'THE OLDEST\nWOOD SCHOOL HOUSE\nIN THE U.S.\nST. AUGUSTINE FLORIDA',
      color: 'd8d2bc',
      board: '34322e',
      w: 1.9
    },
    {
      t: 'rods',
      lines: [
        [[3.9,3.6,-4.35],[2.2,3.05,-4.4],0.07],
        [[2.2,3.05,-4.4],[0,2.85,-4.4],0.07],
        [[0,2.85,-4.4],[-2.2,3.05,-4.4],0.07],
        [[-2.2,3.05,-4.4],[-3.95,3.6,-4.35],0.07],
        [[-3.95,3.6,-4.35],[-4.1,0.9,-4.6],0.07]
      ],
      color: '4a3c32'
    },
    {
      t: 'rods',
      lines: [
        [[-4.2,0.1,-4.6],[-4.7,1.9,-4.8],0.14],
        [[-5.4,0.9,-4.75],[-4.9,0.15,-4.7],0.14],
        [[-4.9,0.15,-4.7],[-4,0.35,-4.55],0.14],
        [[-5.2,1.6,-4.8],[-4.2,1.9,-4.75],0.14]
      ],
      color: '6e4a36'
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

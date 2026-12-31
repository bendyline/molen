// Severndroog Castle: Severndroog Castle on Shooter’s Hill: a tall triangular Gothic folly of brown brick with a hexagonal turret at each corner, one rising above the others, battlements, and white-framed pointed windows on every floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'severndroog_castle',
  title: 'Severndroog Castle',
  anchor: [0.0600586,51.4666359],
  heading: 149,
  description: 'Severndroog Castle on Shooter’s Hill: a tall triangular Gothic folly of brown brick with a hexagonal turret at each corner, one rising above the others, battlements, and white-framed pointed windows on every floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4,-2.15],[4.96,-2.66],[5.12,-4.73],[3.36,-5.79],[1.55,-4.93],[1.39,-3.94],[-2.96,-1.78],[-3.98,-2.6],[-5.9,-1.58],[-5.89,0.59],[-4.14,1.64],[-3.27,1.29],[0.68,4.09],[0.68,5.18],[2.44,6.24],[4.25,5.38],[4.41,3.3],[3.61,2.82]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  tone: { wall: '7d6a52', base: '6c5b47', trim: 'd9d5c8', glass: '2a3238', door: '4a2c20', roof: '74736e' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15.4,
      floors: [4.6,4,3.8,3],
      face: {
        style: 'gothic',
        bay: 2,
        w: 0.7,
        h: 0.55,
        head: 'pointed',
        surround: 'arch',
        lights: [2,3],
        trim: 'd9d5c8',
        frame: 'e8e5da',
        edge: 0.2
      },
      faces: { "5": 'blank', "11": 'blank', "17": 'blank' },
      base: { h: 0.7, out: 0.18 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6400000000000001, h: 0.75 } }
    },
    {
      of: { ring: [[5,-2.7],[5.1,-4.7],[3.4,-5.8],[1.5,-4.9],[1.4,-3.9],[4,-2.1]] },
      y: 15.4,
      h: 6.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'arch',
        lights: [2,3],
        trim: 'd9d5c8',
        frame: 'e8e5da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.5599999999999999, h: 0.75 } }
    },
    {
      of: { ring: [[-3,-1.8],[-4,-2.6],[-5.9,-1.6],[-5.9,0.6],[-4.1,1.6],[-3.3,1.3]] },
      y: 15.4,
      h: 3.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'arch',
        lights: [2,3],
        trim: 'd9d5c8',
        frame: 'e8e5da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.5599999999999999, h: 0.75 } }
    },
    {
      of: { ring: [[0.7,4.1],[0.7,5.2],[2.4,6.2],[4.3,5.4],[4.4,3.3],[3.6,2.8]] },
      y: 15.4,
      h: 3.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'arch',
        lights: [2,3],
        trim: 'd9d5c8',
        frame: 'e8e5da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.5599999999999999, h: 0.75 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 17, w: 1.6, h: 2.9, y: 0.7, head: 'pointed', surround: true },
    { t: 'steps', mass: 0, edge: 17, w: 2.4, h: 0.7, out: 0.6, n: 3 },
    { t: 'window', mass: 0, edge: 17, y: 5.4, w: 1.9, h: 2.9, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 17, y: 9.5, w: 1.3, h: 2.2, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 17, y: 13, w: 1, h: 1.5, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 5, y: 1.4, w: 1.2, h: 2.2, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 5, y: 5.4, w: 1.9, h: 2.9, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 5, y: 9.5, w: 1.3, h: 2.2, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 5, y: 13, w: 1, h: 1.5, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 11, y: 1.4, w: 1.2, h: 2.2, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 11, y: 5.4, w: 1.9, h: 2.9, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 11, y: 9.5, w: 1.3, h: 2.2, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'window', mass: 0, edge: 11, y: 13, w: 1, h: 1.5, head: 'pointed', surround: true, lights: [2,3] },
    { t: 'flag', at: [3.3,-3.8], y: 21.8, h: 3.5, color: 'd8d4ca', near: 1 }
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

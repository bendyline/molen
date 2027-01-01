// Dorset Museum: Dorset Museum on High West Street: a Victorian Gothic front of buff stone with a gable, huge mullioned windows in two tiers, a corner oriel turret, battlements and a green pointed door; the long glazed gallery runs behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dorset_museum',
  title: 'Dorset Museum',
  anchor: [-2.43735461,50.71565161],
  heading: -87.397,
  description: 'Dorset Museum on High West Street: a Victorian Gothic front of buff stone with a gable, huge mullioned windows in two tiers, a corner oriel turret, battlements and a green pointed door; the long glazed gallery runs behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.3,
    z: -18.6,
    step: 6,
    nx: 12,
    h: [0.8,0.7,0.8,0.8,0.9,0.9,0.9,0.9,0.8,0.8,0.8,0.7,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.4,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.2,0.1,-0.1,0,0.1,0,0,0,0,0,0,-0.1,-0.1,-0.2,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.7,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,-0.7,-0.8,-0.9,-0.9,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1,-1.1,-1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b9a47e', wall2: 'a5654c', trim: 'd8caa8', roof: '666e78', base: '93866e', glass: '303c46', door: '2f6e64' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-26,-10.8],[-22.3,14.8],[-13,14.7],[-15.6,-12.6]] },
      h: 12,
      floors: [5,4.4,2.6],
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.55, head: 'flat', surround: 'hood', lights: [3,2], trim: 'd6c8a6' },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: {
        ring: [[-15.6,-12.6],[-13,14.7],[25.5,14.3],[25.8,-0.5],[22.4,-0.7],[22,-4.1],[17.3,-4.1],[17.2,-6.7],[14.5,-6.6],[14.7,-11.9],[3.5,-12.1],[3.4,-9.5],[0,-9],[0.1,-7.1],[-4,-6.5],[-4.4,-14.4]]
      },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.2, w: 1.3 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [5.5,3,37,11.5,0] },
      h: 10.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 40, dir: 0, color: '8f9ca6' }
    }
  ],
  parts: [
    { t: 'window', edge: 0, u: 0.58, y: 1.1, w: 6.4, h: 3.6, lights: [6,2], head: 'flat' },
    { t: 'window', edge: 0, u: 0.58, y: 5.4, w: 6.4, h: 4.2, lights: [6,3], head: 'flat' },
    { t: 'door', edge: 0, u: 0.17, w: 2.2, h: 3.8, head: 'pointed', color: '2f6e64' },
    { t: 'window', edge: 0, u: 0.17, y: 5.6, w: 2.4, h: 3, lights: [3,2], head: 'flat' },
    { t: 'window', edge: 0, u: 0.87, y: 1.4, w: 2, h: 2.8, lights: [2,2], head: 'pointed' },
    { t: 'gable', edge: 0, u: 0.17, w: 6.4, h: 1, rise: 4, out: 0.2, window: { w: 1.6, h: 1.4 } },
    { t: 'bay', edge: 0, u: 0.87, y: 5.2, w: 3.2, depth: 1.4, h: 6.2, shape: 'cant', floors: 2 },
    { t: 'relief', edge: 0, u: 0.34, w: 0.7, y: 0, h: 12.4, d: 0.5, color: 'cdbd98' },
    { t: 'relief', edge: 0, u: 0.77, w: 0.7, y: 0, h: 12.4, d: 0.5, color: 'cdbd98' },
    { t: 'relief', edge: 0, u: 0.985, w: 0.7, y: 0, h: 12.4, d: 0.5, color: 'cdbd98' },
    { t: 'turned', at: [-24.3,1.2], n: 8, color: 'd8caa8', layers: [[0,0.01],[0.01,0.01]] },
    { t: 'box', at: [-25.2,4.6,-1], size: [0.14,1.6,2.2], color: '1e1c1a', deg: -8 }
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

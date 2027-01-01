// Grip Stave Church: Grip Stave Church: a very small church of red painted boards on the island of Grip, with a gray slate roof, a gabled porch with an open door and steps, a lower chancel and a square red ridge turret carrying a tall slim dark spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grip_stave_church',
  title: 'Grip Stave Church',
  anchor: [7.5939225,63.2197243],
  heading: 0.33907,
  description: 'Grip Stave Church: a very small church of red painted boards on the island of Grip, with a gray slate roof, a gabled porch with an open door and steps, a lower chancel and a square red ridge turret carrying a tall slim dark spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8c4038', trim: '8c4038', roof: '71767c', base: '8a867c', glass: '2e3844', door: '6e2c28' },
  mat: { wall: 'wood_vertical', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-6.8,2.9],[5.3,2.9],[5.3,-4.5],[-6.8,-4.5]] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 0.85, h: 0.36, sillAt: 0.42, frame: 'ddd9cc', trim: 'ddd9cc' },
      faces: { "0": 'blank' },
      base: { h: 0.45, out: 0.08 },
      cornice: 'none',
      roof: { type: 'gable', rise: 3.5, dir: 0, over: 0.3, verge: 'board', gableColor: '8c4038' }
    },
    {
      of: { ring: [[5.2,1.4],[7.9,1.4],[7.9,-4],[5.2,-4]] },
      h: 2.8,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 0.85, h: 0.36, sillAt: 0.42, frame: 'ddd9cc', trim: 'ddd9cc' },
      faces: { "3": 'blank' },
      base: { h: 0.45, out: 0.08 },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', rise: 2.4, dir: 0, over: 0.3, verge: 'board', gableColor: '8c4038' }
    },
    {
      of: { ring: [[-6.75,4.55],[-3.7,4.55],[-3.7,2.5],[-6.75,2.5]] },
      h: 2.75,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.06 },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', rise: 1.7, dir: 90, over: 0.25, verge: 'board', gableColor: '8c4038', gables: [0] }
    }
  ],
  parts: [
    { t: 'window', at: [-1.6,2.94], deg: 0, y: 1.5, w: 0.85, h: 1.05, head: 'flat', lights: [2,3], frame: 'ddd9cc' },
    { t: 'window', at: [1.3,2.94], deg: 0, y: 1.5, w: 0.85, h: 1.05, head: 'flat', lights: [2,3], frame: 'ddd9cc' },
    { t: 'window', at: [4,2.94], deg: 0, y: 1.5, w: 0.85, h: 1.05, head: 'flat', lights: [2,3], frame: 'ddd9cc' },
    { t: 'box', at: [-4.7,5.6,-0.8], size: [2.1,3.1,2.1], color: '8c4038', deg: 0, slot: 'wall' },
    { t: 'box', at: [-4.7,8.7,-0.8], size: [2.4,0.22,2.4], color: '3a3c40', deg: 0 },
    { t: 'turned', n: 8, at: [-4.7,-0.8], layers: [[8.9,1.25],[9.7,0.82],[14.2,0.06]], color: '3a3c40' },
    { t: 'finial', at: [-4.7,-0.8], y: 14.1, kind: 'vane', h: 1.2, color: '3a3c40' },
    { t: 'door', at: [-5.22,4.59], deg: 0, y: 0.45, w: 1.1, h: 2, color: '241816' },
    { t: 'box', at: [-4.35,0.45,4.9], size: [0.1,1.95,0.75], color: '8c4038', deg: 0 },
    { t: 'steps', at: [-5.22,5.05], deg: 0, w: 1.7, h: 0.45, n: 3, out: 0.5, color: '8a867c' }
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

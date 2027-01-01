// Hattfjelldal Church: Hattfjelldal Church: a white timber long church with dark slate roofs, a small west tower with a slim dark spire over the porch, a lower chancel and a low sacristy stepping down to the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hattfjelldal_church',
  title: 'Hattfjelldal Church',
  anchor: [13.99177436,65.59702897],
  heading: 78.69006753,
  description: 'Hattfjelldal Church: a white timber long church with dark slate roofs, a small west tower with a slim dark spire over the porch, a lower chancel and a low sacristy stepping down to the east.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -9.7,
    z: -19.9,
    step: 6,
    nx: 5,
    h: [0.5,0.5,0.3,0,-0.4,0.4,0.5,0.3,0,-0.3,0.3,0.4,0.1,-0.1,-0.5,0.1,0.2,0,-0.3,-0.7,-0.3,-0.2,-0.4,-0.6,-1,-0.8,-0.7,-0.9,-1.1,-1.6,-1.2,-1.3,-1.4,-1.6,-2.1,-1.8,-1.9,-2.1,-2.3,-2.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e6e6e0', trim: 'f2f1ec', roof: '50545a', base: '9a978f', glass: '303942', door: '6b4a34' },
  mat: { wall: 'wood_vertical', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.1,2.6,10.8,15,0] },
      h: 5.8,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'georgian',
          bay: 4.2,
          w: 1.5,
          h: 3,
          sillAt: 0.24,
          lights: [3,5],
          surround: 'flat',
          sill: true,
          trim: 'f4f3ee'
        },
        "3": {
          style: 'georgian',
          bay: 4.2,
          w: 1.5,
          h: 3,
          sillAt: 0.24,
          lights: [3,5],
          surround: 'flat',
          sill: true,
          trim: 'f4f3ee'
        }
      },
      base: { h: 0.45, out: 0.1 },
      cornice: 'eaves',
      quoins: 'f4f3ee',
      roof: { type: 'gable', pitch: 37, over: 0.45, dir: 90 }
    },
    {
      of: { rect: [0.3,12.3,9.9,4.4,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 0.9,
        h: 1.7,
        sillAt: 0.24,
        lights: [2,3],
        surround: 'flat',
        sill: true,
        trim: 'f4f3ee'
      },
      base: { h: 0.45, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.35 }
    },
    {
      of: { rect: [-0.1,-7.2,6.6,4.8,0] },
      h: 5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.2,
        h: 2.8,
        sillAt: 0.24,
        lights: [3,5],
        surround: 'flat',
        sill: true,
        trim: 'f4f3ee'
      },
      base: { h: 0.45, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 37, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [-0.4,-12.5,6.1,6,0] },
      h: 2.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2,
        w: 0.9,
        h: 1.3,
        sillAt: 0.3,
        lights: [2,2],
        surround: 'flat',
        sill: true,
        trim: 'f4f3ee'
      },
      base: { h: 0.45, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.35, dir: 90 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.9, h: 2.9, steps: 2, hood: true },
    {
      t: 'tower',
      at: [0.2,11.4],
      w: 3.6,
      d: 3.6,
      y: 4.5,
      h: 8.2,
      stages: [1],
      belfry: false,
      top: 'flat',
      color: 'e6e6e0'
    },
    { t: 'box', at: [0.2,10.2,13.26], size: [0.9,1.4,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [0.2,11.6,13.26], size: [1.15,0.2,0.2], color: 'f4f3ee', deg: 0 },
    { t: 'box', at: [0.2,10.2,9.540000000000001], size: [0.9,1.4,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [0.2,11.6,9.540000000000001], size: [1.15,0.2,0.2], color: 'f4f3ee', deg: 0 },
    { t: 'box', at: [-1.6600000000000001,10.2,11.4], size: [0.12,1.4,0.9], deg: 0, slot: 'glass' },
    { t: 'box', at: [-1.6600000000000001,11.6,11.4], size: [0.2,0.2,1.15], color: 'f4f3ee', deg: 0 },
    { t: 'box', at: [2.06,10.2,11.4], size: [0.12,1.4,0.9], deg: 0, slot: 'glass' },
    { t: 'box', at: [2.06,11.6,11.4], size: [0.2,0.2,1.15], color: 'f4f3ee', deg: 0 },
    {
      t: 'turned',
      at: [0.2,11.4],
      layers: [[12.6,2.75],[13.1,2.3],[14.2,1.5],[19,0.08]],
      n: 8,
      color: '3c3a39',
      deg: 22.5
    },
    { t: 'rods', color: '35332f', lines: [[[0.2,18.9,11.4],[0.2,22.2,11.4],0.06]] }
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

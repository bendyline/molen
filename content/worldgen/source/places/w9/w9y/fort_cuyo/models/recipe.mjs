// Fort Cuyo: Fort of Cuyo: a high wall of weathered coral stone with an arched gate between two pillars carrying white statues, a corner bastion, and the white gabled church rising behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_cuyo',
  title: 'Fort Cuyo',
  anchor: [121.00789048,10.85549],
  heading: 20,
  description: 'Fort of Cuyo: a high wall of weathered coral stone with an arched gate between two pillars carrying white statues, a corner bastion, and the white gabled church rising behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -5.1,
    z: -37,
    step: 6,
    nx: 11,
    h: [0.3,1,1.7,2.4,3.1,3.8,3.8,3.7,3.6,3.2,2.6,0.4,1.1,1.8,2.4,3,3.6,3.8,3.6,3.4,3.1,2.6,0.4,1,1.6,2.2,2.8,3.4,3.8,3.6,3.3,3,2.7,0.2,0.8,1.4,2,2.6,3.2,3.7,3.5,3.3,3,2.9,0,0.6,1.2,1.7,2.3,2.8,3.3,3.4,3.2,3,2.9,-0.2,0.3,0.9,1.5,2.1,2.5,2.9,3.2,3,3,2.9,-0.3,0.1,0.7,1.3,1.9,2.3,2.6,2.8,2.8,2.8,2.9,-0.4,-0.1,0.5,1.1,1.7,2,2.2,2.4,2.5,2.6,2.7,-0.5,-0.2,0.3,0.8,1.2,1.6,1.8,2,2.1,2.3,2.5,-0.6,-0.3,0,0.5,0.9,1.2,1.4,1.6,1.8,2,2.3]
  }
};

const design = {
  tone: { wall: '8f897c', wall2: 'ecebe4', trim: 'd8d4c8', base: '6d685e', roof: '9aa0a2', glass: '30343a', door: '4a3226' },
  mat: { wall: 'stone_ashlar', wall2: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [24,-15,22,30,0] },
      h: 8.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.5 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: 'ecebe4' }
    },
    {
      of: { rect: [9,-26,6,6,0] },
      h: 9.5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, color: 'a84a38', over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[2,5],[46,5]],
      h: 5.6,
      thick: 2,
      ragged: 0.03,
      holes: [{"edge":0,"at":22,"w":2.8,"h":4,"head":"round"}]
    },
    { t: 'wall', path: [[2,5],[2,-32],[46,-32],[46,5]], h: 5, thick: 2, ragged: 0.03, holes: [] },
    { t: 'box', at: [24,5.62,5.4], size: [44,0.45,1.3], color: '6d685e', deg: 0, slot: 'base' },
    { t: 'box', at: [21.6,0,6.3], size: [1.4,4.6,0.8], color: 'aaa393', deg: 0 },
    { t: 'box', at: [21.6,4.6,6.3], size: [1.7,0.3,1.1], color: 'd8d4c8', deg: 0, slot: 'trim' },
    { t: 'statue', at: [21.6,6.3], y: 4.9, h: 2.2, color: 'ecebe4', near: 1 },
    { t: 'box', at: [26.4,0,6.3], size: [1.4,4.6,0.8], color: 'aaa393', deg: 0 },
    { t: 'box', at: [26.4,4.6,6.3], size: [1.7,0.3,1.1], color: 'd8d4c8', deg: 0, slot: 'trim' },
    { t: 'statue', at: [26.4,6.3], y: 4.9, h: 2.2, color: 'ecebe4', near: 1 },
    { t: 'box', at: [24,4.4,6.08], size: [2,1.5,0.12], color: 'd8d4c8', deg: 0, slot: 'trim' },
    { t: 'statue', at: [6,5.4], y: 6.07, h: 1.5, color: 'ecebe4', near: 2 },
    { t: 'statue', at: [14,5.4], y: 6.07, h: 1.5, color: 'ecebe4', near: 2 },
    { t: 'statue', at: [34,5.4], y: 6.07, h: 1.5, color: 'ecebe4', near: 2 },
    { t: 'statue', at: [42,5.4], y: 6.07, h: 1.5, color: 'ecebe4', near: 2 },
    { t: 'prism', of: { rect: [46,5,7,7,0] }, h: 6.4, inset: 1, color: '6d685e' },
    { t: 'prism', of: { rect: [2,5,6,6,0] }, h: 6.2, inset: 0.9, color: '6d685e' },
    { t: 'rose', mass: 0, edge: 0, y: 10.3, r: 1.4, petals: 6 },
    { t: 'rose', mass: 0, edge: 0, x: 5, y: 7, r: 0.6, petals: 6 },
    { t: 'rose', mass: 0, edge: 0, x: 17, y: 7, r: 0.6, petals: 6 },
    { t: 'relief', mass: 0, edge: 0, u: 0.04, w: 0.6, y: 0, h: 8.6, d: 0.2, color: 'f4f2ea' },
    { t: 'relief', mass: 0, edge: 0, u: 0.3, w: 0.6, y: 0, h: 8.6, d: 0.2, color: 'f4f2ea' },
    { t: 'relief', mass: 0, edge: 0, u: 0.7, w: 0.6, y: 0, h: 8.6, d: 0.2, color: 'f4f2ea' },
    { t: 'relief', mass: 0, edge: 0, u: 0.96, w: 0.6, y: 0, h: 8.6, d: 0.2, color: 'f4f2ea' },
    { t: 'finial', at: [24,0], y: 13, h: 2, kind: 'cross' }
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

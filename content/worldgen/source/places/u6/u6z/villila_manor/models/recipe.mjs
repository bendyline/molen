// Villilä Manor: Yellow Empire manor: two gabled side wings, a taller flat-topped middle block with arched windows and a white roof railing, and a deep porch on slim white posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villila_manor',
  title: 'Villilä Manor',
  anchor: [22.00102306,61.36155239],
  heading: -55.008,
  description: 'Yellow Empire manor: two gabled side wings, a taller flat-topped middle block with arched windows and a white roof railing, and a deep porch on slim white posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'c9ad6c', trim: 'f2efe4', roof: '8e4a3c', base: '8a8478', glass: '35424a', door: '5a3a2a' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-8.4,0,7.7,16,0] },
      h: 6.2,
      floors: [4,2.2],
      face: {
        bay: 2.3,
        w: 1.05,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,4],
        surround: 'flat',
        trim: 'f2efe4',
        rows: { "1": { bay: 2.3, w: 0.95, h: 0.34, sillAt: 0.3, lights: [3,1], surround: 'flat', trim: 'f2efe4' } }
      },
      base: { h: 0.8, color: '8a8478' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      dentils: true,
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.45, verge: 'board', trim: 'f2efe4', gableColor: 'c9ad6c' }
    },
    {
      of: { rect: [8.4,0,7.7,16,0] },
      h: 6.2,
      floors: [4,2.2],
      face: {
        bay: 2.3,
        w: 1.05,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,4],
        surround: 'flat',
        trim: 'f2efe4',
        rows: { "1": { bay: 2.3, w: 0.95, h: 0.34, sillAt: 0.3, lights: [3,1], surround: 'flat', trim: 'f2efe4' } }
      },
      base: { h: 0.8, color: '8a8478' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      dentils: true,
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.45, verge: 'board', trim: 'f2efe4', gableColor: 'c9ad6c' }
    },
    {
      of: { rect: [0,-1.5,9.1,12.9,0] },
      h: 8.8,
      floors: [4.6,3.4],
      face: { style: 'arched', bay: 2.7, w: 1, h: 0.64, lights: [2,3], surround: 'arch' },
      base: { h: 0.8, color: '8a8478' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.9,
      dentils: true,
      roof: { type: 'flat', parapet: 0.1 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: 'all', y: 8.9, d: -0.15, color: 'f2efe4', kind: 'wood' },
    { t: 'box', at: [0,0,6.4], size: [9.1,1.1,2.9], color: 'a89a78', deg: 0 },
    { t: 'box', at: [-4.2,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.55,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.9,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.9,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.55,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [4.2,1.1,7.6], size: [0.18,3,0.18], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,4,7.65], size: [9.1,0.3,0.3], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'sheet', slot: 'roof', color: '8e4a3c', faces: [[[-4.6,5,4.9],[-4.6,4.3,8.2],[4.6,4.3,8.2],[4.6,5,4.9]]] },
    { t: 'box', at: [-3.4,1.1,7.75], size: [1.4,0.9,0.08], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.7,1.1,7.75], size: [1.4,0.9,0.08], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.7,1.1,7.75], size: [1.4,0.9,0.08], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.4,1.1,7.75], size: [1.4,0.9,0.08], color: 'f2efe4', deg: 0, slot: 'trim' },
    { t: 'door', mass: 2, edge: 0, y: 1.1, w: 1.4, h: 2.8, head: 'round' },
    { t: 'steps', mass: 2, edge: 0, n: 5, w: 1.6, h: 1.1, out: 3.9 },
    { t: 'chimneys', at: [[-8.4,-2,9.8,0.8,0.8],[8.4,-3,9.8,0.8,0.8]], color: '9a4c3c' },
    { t: 'rods', color: 'e8e8e2', lines: [[[-4.4,8.8,4.7],[-4.4,13,4.7],0.05],[[4.4,8.8,4.7],[4.4,13,4.7],0.05]] }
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

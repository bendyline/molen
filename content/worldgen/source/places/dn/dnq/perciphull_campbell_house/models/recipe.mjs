// Perciphull Campbell House: Two-storey weathered timber farmhouse with a steep metal gable roof, a full-width porch on thin posts, and a big outside chimney of rough stone on one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'perciphull_campbell_house',
  title: 'Perciphull Campbell House',
  anchor: [-80.8422,36.0419],
  heading: 0,
  description: 'Two-storey weathered timber farmhouse with a steep metal gable roof, a full-width porch on thin posts, and a big outside chimney of rough stone on one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5c5148', trim: '8c8275', roof: '6f7070', base: '8a8378', glass: '333c42', door: '463a30' },
  mat: { wall: 'wood_log', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,10.4,6,0] },
      h: 5.4,
      floors: [2.8,2.6],
      face: { bay: 3.2, w: 0.85, h: 0.6, lights: [3,3], surround: 'flat', trim: '8c8275', frame: 'b8b0a2' },
      faces: {
        "1": { bay: 3.2, w: 0.85, h: 0.6, lights: [3,3], surround: 'flat', trim: '8c8275', frame: 'b8b0a2', n: 1 },
        "3": { bay: 3.2, w: 0.85, h: 0.6, lights: [3,3], surround: 'flat', trim: '8c8275', frame: 'b8b0a2', n: 1 }
      },
      base: { h: 0.5 },
      courses: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 37, dir: 0, over: 0.35, verge: 'board', trim: '6a5e52' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      edge: 0,
      y: 0.5,
      depth: 2.5,
      h: 2.3,
      bay: 2.6,
      r: 0.08,
      order: 'square',
      color: '8c8275',
      roof: 0.75,
      roofColor: '75767a',
      rail: 1
    },
    { t: 'door', edge: 0, u: 0.42, y: 0.5, w: 1, h: 2.1 },
    { t: 'steps', edge: 0, u: 0.75, n: 3, w: 1.2, h: 0.5, out: 3.4 },
    { t: 'box', at: [-5.95,0,0], size: [1.5,4.2,2.3], color: '8a8378', deg: 0, slot: 'base' },
    { t: 'box', at: [-5.85,4.2,0], size: [1.1,1.2,1.6], color: '8a8378', deg: 0, slot: 'base' },
    { t: 'box', at: [-5.8,5.4,0], size: [0.85,4.2,1], color: 'd8d6cf', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.72,0.15,-0.9], size: [0.08,0.3,0.42], color: 'a39c90', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,0.59,-0.25000000000000006],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.03,0.3999999999999999],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.47,0.8999999999999998],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,1.91,-0.85], size: [0.08,0.3,0.42], color: '6e675e', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,2.35,-0.20000000000000004],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,2.79,0.29999999999999993],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,3.23,0.9499999999999998],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,3.67,-0.8], size: [0.08,0.3,0.42], color: '968c7c', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,0.15,-0.30000000000000004],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,0.59,0.3499999999999999],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.03,0.9999999999999998],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,1.47,-0.9], size: [0.08,0.3,0.42], color: 'a39c90', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,1.91,-0.25000000000000006],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,2.35,0.3999999999999999],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,2.79,0.8999999999999998],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,3.23,-0.85], size: [0.08,0.3,0.42], color: '6e675e', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,3.67,-0.20000000000000004],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,0.15,0.29999999999999993],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,0.59,0.9499999999999998],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,1.03,-0.8], size: [0.08,0.3,0.42], color: '968c7c', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,1.47,-0.30000000000000004],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.91,0.3499999999999999],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,2.35,0.9999999999999998],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,2.79,-0.9], size: [0.08,0.3,0.42], color: 'a39c90', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,3.23,-0.25000000000000006],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,3.67,0.3999999999999999],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,0.15,0.8999999999999998],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,0.59,-0.85], size: [0.08,0.3,0.42], color: '6e675e', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,1.03,-0.20000000000000004],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.47,0.29999999999999993],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,1.91,0.9499999999999998],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    { t: 'box', at: [-6.72,2.35,-0.8], size: [0.08,0.3,0.42], color: '968c7c', deg: 0, near: 2, slot: 'base' },
    {
      t: 'box',
      at: [-6.72,2.79,-0.30000000000000004],
      size: [0.08,0.3,0.42],
      color: 'a39c90',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,3.23,0.3499999999999999],
      size: [0.08,0.3,0.42],
      color: '6e675e',
      deg: 0,
      near: 2,
      slot: 'base'
    },
    {
      t: 'box',
      at: [-6.72,3.67,0.9999999999999998],
      size: [0.08,0.3,0.42],
      color: '968c7c',
      deg: 0,
      near: 2,
      slot: 'base'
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

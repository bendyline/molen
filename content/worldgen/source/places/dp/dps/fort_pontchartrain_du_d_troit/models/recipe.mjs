// Fort Pontchartrain du Détroit: French trading fort founded in 1701 on the Detroit River, shown as in an old engraving. A tall stake palisade with small watch houses at the corners encloses rows of little gabled cabins; the site holds a hotel tower today.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pontchartrain_du_d_troit',
  title: 'Fort Pontchartrain du Détroit',
  anchor: [-83.0477778,42.3280556],
  heading: 57,
  description: 'French trading fort founded in 1701 on the Detroit River, shown as in an old engraving. A tall stake palisade with small watch houses at the corners encloses rows of little gabled cabins; the site holds a hotel tower today.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[32.95,27.53],[35.81,-29.57],[-15.83,-32.32],[-17.41,24.83]] },
    { ring: [[41.36,8.51],[43.9,6.21],[44.43,4.98],[43.99,2.85],[42.49,1.09],[38.35,-1.86],[34.48,-3.59],[33.68,12.21]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: {
    wall: 'a08b6e',
    wall2: 'cbbda1',
    roof: '9c8a68',
    roof2: '7f6d58',
    trim: '8a745a',
    base: '8d8271',
    glass: '3b3f40',
    door: '5b4632'
  },
  mat: {
    wall: 'wood_log',
    wall2: 'plaster_lime',
    roof: 'thatch',
    roof2: 'shingle_cedar',
    trim: 'wood_vertical',
    base: 'stone_drywall'
  },
  masses: [
    { of: { rect: [9,-2.5,62,67,0] }, h: 4.3, hidden: true },
    {
      of: { rect: [31,-17.6,11.5,7.6,0] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 0.9 },
      base: { h: 0.3 },
      roof: { type: 'gable', pitch: 56, over: 0.35, dir: 0, slot: 'roof2' }
    },
    {
      of: { rect: [21,-26.4,5.6,5.6,0] },
      h: 5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.6, w: 0.8 },
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 0, slot: 'roof2' }
    },
    {
      of: { rect: [32.6,25,6.6,4.8,88] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88 }
    },
    {
      of: { rect: [33,16.6,5,4.6,0] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 0, slot: 'roof2' }
    },
    {
      of: { rect: [32.4,4.4,6,4.8,92] },
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 92 }
    },
    {
      of: { rect: [32.8,-3.4,5,4.8,-2] },
      h: 2.8,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: -2 }
    },
    {
      of: { rect: [32.6,-30,5.4,5,90] },
      h: 2.7,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [22.4,26,5.6,5,2] },
      h: 3.2,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 2, slot: 'roof2' }
    },
    {
      of: { rect: [22,17.4,6.4,4.6,88] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88 }
    },
    {
      of: { rect: [22.4,4,6.2,4.8,90] },
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [22,-4.6,6,4.6,92] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 92 }
    },
    {
      of: { rect: [22.4,-13,5.4,4.8,-2] },
      h: 2.7,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: -2, slot: 'roof2' }
    },
    {
      of: { rect: [12.2,25.4,8,5.4,90] },
      h: 3.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [12,15.6,5.4,4.6,92] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 92 }
    },
    {
      of: { rect: [12.4,3.4,9,4.8,88] },
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88 }
    },
    {
      of: { rect: [12,-8,8.4,4.8,90] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90, slot: 'roof2' }
    },
    {
      of: { rect: [12.2,-18,5.4,4.8,2] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 2 }
    },
    {
      of: { rect: [1.8,22,6,4.8,88] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88 }
    },
    {
      of: { rect: [2,5,5.6,4.6,90] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [1.8,-4.4,5.4,4.6,2] },
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 2, slot: 'roof2' }
    },
    {
      of: { rect: [2,-15.4,11,4.8,88] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88 }
    },
    {
      of: { rect: [-9,18.4,5.4,4.6,0] },
      h: 2.5,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [-9.4,-7,6,4.8,92] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 92 }
    },
    {
      of: { rect: [-9,-22,6,4.8,88] },
      h: 2.6,
      floors: 1,
      slot: 'wall',
      face: { style: 'cottage', bay: 2.5, w: 0.75, h: 0.36, lights: [2,2] },
      base: false,
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 88, slot: 'roof2' }
    },
    {
      of: { rect: [39.4,30.4,3.6,3.6,0] },
      y: 3.4,
      h: 2.7,
      floors: 1,
      slot: 'trim',
      face: { bay: 1.8, w: 0.5, h: 0.3, lights: [1,1], surround: 'none' },
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [39.4,-35.4,3.6,3.6,0] },
      y: 3.4,
      h: 2.7,
      floors: 1,
      slot: 'trim',
      face: { bay: 1.8, w: 0.5, h: 0.3, lights: [1,1], surround: 'none' },
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [-21.4,30.4,3.6,3.6,0] },
      y: 3.4,
      h: 2.7,
      floors: 1,
      slot: 'trim',
      face: { bay: 1.8, w: 0.5, h: 0.3, lights: [1,1], surround: 'none' },
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [-21.4,-35.4,3.6,3.6,0] },
      y: 3.4,
      h: 2.7,
      floors: 1,
      slot: 'trim',
      face: { bay: 1.8, w: 0.5, h: 0.3, lights: [1,1], surround: 'none' },
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, slot: 'roof2' }
    },
    { of: 'plan', h: 1, hidden: true },
    { of: 'plan:1', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-22,31],[40,31],[40,-36],[-22,-36]],
      closed: true,
      thick: 0.34,
      h: 3.9,
      slot: 'trim',
      color: '947d61',
      top: '8a745a'
    },
    { t: 'fins', mass: 0, edges: 'all', bay: 0.42, w: 0.3, h: 4.45, d: 0.12, slot: 'trim', color: '9c8668' },
    {
      t: 'wall',
      path: [[16,-36.2],[16,-47],[-9,-47],[-9,-36.2]],
      thick: 0.3,
      h: 3.4,
      slot: 'trim',
      color: '947d61',
      top: '8a745a'
    },
    { t: 'box', at: [40.12,0,-3.5], size: [0.34,3,2.4], slot: 'door', color: '5b4632' },
    { t: 'box', at: [40.16,2.95,-3.5], size: [0.4,0.3,3], slot: 'trim', color: '80694f' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '80694f',
      at: [[37.9,-1,28.9,0.28,4.45,0.28,0],[40.9,-1,28.9,0.28,4.45,0.28,0],[40.9,-1,31.9,0.28,4.45,0.28,0],[37.9,-1,31.9,0.28,4.45,0.28,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '80694f',
      at: [[37.9,-1,-36.9,0.28,4.45,0.28,0],[40.9,-1,-36.9,0.28,4.45,0.28,0],[40.9,-1,-33.9,0.28,4.45,0.28,0],[37.9,-1,-33.9,0.28,4.45,0.28,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '80694f',
      at: [[-22.9,-1,28.9,0.28,4.45,0.28,0],[-19.9,-1,28.9,0.28,4.45,0.28,0],[-19.9,-1,31.9,0.28,4.45,0.28,0],[-22.9,-1,31.9,0.28,4.45,0.28,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '80694f',
      at: [[-22.9,-1,-36.9,0.28,4.45,0.28,0],[-19.9,-1,-36.9,0.28,4.45,0.28,0],[-19.9,-1,-33.9,0.28,4.45,0.28,0],[-22.9,-1,-33.9,0.28,4.45,0.28,0]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '8f7b60',
      lines: [[[-20,0.9,5],[-9,0.9,5],0.05],[[-9,0.9,5],[-9,0.9,23],0.05],[[-9,0.9,23],[-20,0.9,23],0.05]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '8f7b60',
      lines: [[[-20,0.9,-23],[-9,0.9,-23],0.05],[[-9,0.9,-23],[-9,0.9,-5],0.05],[[-9,0.9,-5],[-20,0.9,-5],0.05]]
    },
    {
      t: 'chimneys',
      from: 2,
      color: 'a99d8a',
      at: [[32.6,26.98,6,0.7,0.6],[32.4,6.2,6,0.7,0.6],[32.6,-28.38,6.2,0.7,0.6],[22,19.32,5.79,0.7,0.6],[22,-2.8,5.79,0.7,0.6],[12.2,27.8,7.31,0.7,0.6],[12.4,6.1,6,0.7,0.6],[13.82,-18,6,0.7,0.6],[2,6.68,5.79,0.7,0.6],[2,-12.1,6,0.7,0.6],[-9.4,-5.2,6,0.7,0.6]]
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

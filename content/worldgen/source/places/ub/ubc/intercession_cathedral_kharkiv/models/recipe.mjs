// Intercession Cathedral, Kharkiv: Intercession Cathedral in Kharkiv: a Cossack baroque church of 1689 with three towers in a row, the middle one the tallest. Each tower steps back in eight-sided storeys, sky blue with white frames, under dark skirt roofs and a gilded dome with a lantern and a small onion top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'intercession_cathedral_kharkiv',
  title: 'Intercession Cathedral, Kharkiv',
  anchor: [36.2289338,49.9916979],
  heading: 90,
  description: 'Intercession Cathedral in Kharkiv: a Cossack baroque church of 1689 with three towers in a row, the middle one the tallest. Each tower steps back in eight-sided storeys, sky blue with white frames, under dark skirt roofs and a gilded dome with a lantern and a small onion top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[8.82,18.72],[13.04,18.72],[13.04,13.53],[8.82,13.73]]}],
  parts: [
    {
      ring: [[-3.46,12.57],[3.83,12.38],[4.98,11.04],[4.6,6.82],[6.52,3.55],[6.33,-2.21],[4.6,-4.32],[4.21,-9.88],[1.53,-12.57],[-2.5,-12.19],[-4.81,-9.31],[-4.62,-4.51],[-6.73,-1.44],[-6.34,4.13],[-4.42,7.2],[-4.23,11.81]]
    },
    { ring: [[-6.15,12.77],[-7.3,14.11],[-7.3,24.48],[-5.58,26.01],[7.09,25.82],[8.82,23.9],[8.82,13.73],[7.09,12.19]] }
  ],
  ground: {
    x: -13,
    z: -18.9,
    step: 6,
    nx: 7,
    h: [0.2,0.2,0.2,0.2,0.2,0.2,-0.1,0.1,0.2,0.2,0.2,0.2,0.2,-0.1,-0.3,0.1,0.2,0.2,0.2,0.2,-0.1,-0.7,-0.1,0.1,0.1,0.1,0.1,-0.2,-1.2,-0.7,-0.4,-0.4,-0.4,-0.4,-0.7,-1.7,-1.2,-1,-1,-1,-1,-1.2,-2.3,-2.1,-1.9,-1.6,-1.5,-1.5,-1.7,-3,-3,-2.7,-2.3,-2.1,-2.1,-2.3,-4.3,-4.1,-3.8,-3.6,-3.5,-3.5,-3.6,-5.6,-5.1,-4.9,-4.9,-4.9,-4.9,-4.9,-6.8,-6.5,-6.3,-6,-5.9,-5.9,-6]
  }
};

const design = {
  tone: {
    wall: '62acd4',
    wall2: 'cfe0dc',
    trim: 'f3f4f0',
    base: 'b9c4c0',
    roof: '5a6358',
    roof2: '5f7a68',
    glass: '39434c',
    door: '5a4632',
    gold: 'd8b04a'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stucco',
    trim: 'plaster_lime',
    base: 'stone_ashlar',
    roof: 'metal_painted',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: 'part:0',
      y: 0,
      h: 4.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.9,
        h: 0.68,
        sillAt: 0.08,
        glass: '9fc7c2',
        lights: [1,1],
        surround: 'arch',
        frame: 'cfe0dc'
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 1.2, trim: '6f6a58', color: '5a6358', pitch: 28, top: 0.9 },
      grow: 1,
      slot: 'wall2'
    },
    {
      of: 'part:0',
      y: 4.6,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 1.35,
        h: 0.5,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 42, top: 2.6 }
    },
    {
      of: { circle: [-0.1,1.05,5,8,22.5] },
      y: 13.2,
      h: 6.3,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 1.1,
        h: 0.56,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 44, top: 1.5 }
    },
    {
      of: { circle: [-0.1,1.05,3.9,8,22.5] },
      y: 20.6,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 0.85,
        h: 0.6,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 30, top: 0.5 }
    },
    {
      of: { circle: [0,-7.5,3.4,8,22.5] },
      y: 13,
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 0.85,
        h: 0.56,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 44, top: 1.1 }
    },
    {
      of: { circle: [0,-7.5,2.6,8,22.5] },
      y: 19.2,
      h: 4.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 0.65,
        h: 0.58,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 30, top: 0.4 }
    },
    {
      of: { circle: [0,9.4,3.4,8,22.5] },
      y: 13,
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 0.85,
        h: 0.56,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 44, top: 1.1 }
    },
    {
      of: { circle: [0,9.4,2.6,8,22.5] },
      y: 19.2,
      h: 4.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 99,
        n: 1,
        w: 0.65,
        h: 0.58,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'pediment',
        trim: 'f3f4f0',
        frame: 'dfe6e8',
        glass: '39434c'
      },
      quoins: 'f3f4f0',
      base: false,
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', over: 0.55, trim: '6f6a58', color: '5a6358', pitch: 30, top: 0.4 }
    },
    {
      of: 'part:1',
      h: 13,
      floors: [4.4,4.4,4.2],
      face: { style: 'arched', bay: 3.8, w: 1.3, h: 0.54, lights: [2,3], surround: 'pediment', trim: 'f3f4f0', frame: 'dfe6e8' },
      quoins: 'f3f4f0',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', slot: 'roof2', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-4.04,27.55],[-1.54,30.04],[2.29,30.04],[4.79,27.93],[4.79,25.6],[-4.04,25.6]] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.5, surround: 'arch' },
      quoins: 'f3f4f0',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', slot: 'roof2', pitch: 28, over: 0.4 }
    },
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      near: 1,
      face: { style: 'arched', bay: 2.6, w: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 0,
      at: [-0.1,1.05],
      slot: 'roof',
      color: 'a08444',
      layers: [[27.4,4.07],[27.93,3.7],[28.99,3.44],[30.17,2.81],[31.1,1.92],[31.76,1.48]]
    },
    { t: 'turned', at: [-0.1,1.05], slot: 'wall', color: '62acd4', n: 8, deg: 22.5, layers: [[31.76,1.33],[34.54,1.33]] },
    {
      t: 'turned',
      at: [-0.1,1.05],
      slot: 'roof',
      color: 'c09a48',
      layers: [[34.4,1.7],[34.8,1.11],[35.46,1.63],[36.25,1.55],[37.05,0.74],[38.1,0.06]]
    },
    { t: 'finial', at: [-0.1,37.84,1.05], h: 3.84, kind: 'cross', color: 'd8b04a' },
    {
      t: 'turned',
      near: 0,
      at: [0,-7.5],
      slot: 'roof',
      color: 'a08444',
      layers: [[24.2,2.75],[24.56,2.5],[25.27,2.33],[26.08,1.9],[26.7,1.3],[27.15,1]]
    },
    { t: 'turned', at: [0,-7.5], slot: 'wall', color: '62acd4', n: 8, deg: 22.5, layers: [[27.15,0.9],[29.02,0.9]] },
    {
      t: 'turned',
      at: [0,-7.5],
      slot: 'roof',
      color: 'c09a48',
      layers: [[28.93,1.15],[29.2,0.75],[29.65,1.1],[30.18,1.05],[30.72,0.5],[31.43,0.06]]
    },
    { t: 'finial', at: [0,31.25,-7.5], h: 2.72, kind: 'cross', color: 'd8b04a' },
    {
      t: 'turned',
      near: 0,
      at: [0,9.4],
      slot: 'roof',
      color: 'a08444',
      layers: [[24.2,2.75],[24.56,2.5],[25.27,2.33],[26.08,1.9],[26.7,1.3],[27.15,1]]
    },
    { t: 'turned', at: [0,9.4], slot: 'wall', color: '62acd4', n: 8, deg: 22.5, layers: [[27.15,0.9],[29.02,0.9]] },
    {
      t: 'turned',
      at: [0,9.4],
      slot: 'roof',
      color: 'c09a48',
      layers: [[28.93,1.15],[29.2,0.75],[29.65,1.1],[30.18,1.05],[30.72,0.5],[31.43,0.06]]
    },
    { t: 'finial', at: [0,31.25,9.4], h: 2.72, kind: 'cross', color: 'd8b04a' },
    { t: 'door', mass: 9, edge: 1, w: 1.8, h: 3.2, head: 'round', surround: 'arch', steps: 4 }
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

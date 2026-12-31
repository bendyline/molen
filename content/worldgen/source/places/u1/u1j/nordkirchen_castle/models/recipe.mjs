// Nordkirchen Castle: A moated baroque palace in Westphalia of the early eighteenth century, often called the Westphalian Versailles. Brick ranges with pale stone trim step back symmetrically round a deep forecourt to a central block with a stone gabled front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nordkirchen_castle',
  title: 'Nordkirchen Castle',
  anchor: [7.5338976,51.7323485],
  heading: -20,
  description: 'A moated baroque palace in Westphalia of the early eighteenth century, often called the Westphalian Versailles. Brick ranges with pale stone trim step back symmetrically round a deep forecourt to a central block with a stone gabled front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-59.63,-30.06],[-64.54,-30.08],[-66.64,-28.09],[-66.79,-22.82],[-64.8,-20.72],[-59.71,-20.64],[-57.78,-22.69],[-57.47,-25.73],[-57.81,-28.02]]
    },
    {
      ring: [[69.38,-28.76],[64.3,-28.84],[62.02,-26.91],[61.88,-21.65],[63.99,-19.89],[67.03,-19.58],[69.25,-19.76],[71.3,-21.57],[71.26,-26.89]]
    }
  ],
  parts: [
    { ring: [[19.13,-24.22],[27.22,-24.82],[27.68,-41.77],[-22.37,-42.68],[-23.12,-26.02],[-15.61,-24.47]] },
    { ring: [[36.34,-7.73],[36.4,-24.63],[27.22,-24.82],[19.13,-24.22],[18.93,-6.38],[31.69,-6.27]] },
    { ring: [[-15.5,-7.5],[-15.61,-24.47],[-23.12,-26.02],[-32.6,-25.92],[-32.73,-10.42],[-29.24,-7.59]] },
    { ring: [[-43.23,11.93],[-29.42,11.83],[-29.24,-7.59],[-32.73,-10.42],[-42.84,-10.76]] },
    { ring: [[45.88,11.49],[46.28,-7.45],[36.34,-7.73],[31.69,-6.27],[31.42,11.74]] },
    { ring: [[33.85,40.77],[65.18,41.74],[65.78,30.35],[45.62,29.5],[45.88,11.49],[34.17,11.76]] },
    { ring: [[-43.5,28.35],[-64.5,28.19],[-64.92,39.65],[-33.41,40.1],[-32.99,11.91],[-43.23,11.93]] }
  ],
  ground: {
    x: -71.8,
    z: -48.6,
    step: 7,
    nx: 23,
    h: [-0.5,-0.9,-1.4,-1.5,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-1,-1.3,-1.5,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.5,-1.5,-1.6,-1.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.2,-1.1,-1.3,-1.6,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.4,-1.3,-1.3,-1.4,-1.5,-1.5,-1.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.3,-1.1,-1,-1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-1.7,-1.6,-1.5,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.3,-1,-0.7,-0.7,-0.6,-0.8,-1.1,-1.3,-1.5,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.3,-1,-0.7,-0.4,-0.3,-0.3,-0.6,-0.9,-1.2,-1.4,-1.7,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.3,-1,-0.7,-0.3,-0.1,0.1,-0.1,-0.3,-0.7,-1.1,-1.4,-1.6,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.2,-1,-0.7,-0.4,0,0.1,0.2,0,-0.3,-0.7,-1,-1.4,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.3,-1,-0.7,-0.4,-0.2,0,0.2,0.2,0.1,-0.2,-0.6,-1,-1.4,-1.5,-1.6,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.2,-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.2,0.1,-0.2,-0.6,-1,-1.2,-1.4,-1.5,-1.5,-1.6,-1.7,-1.7,-1.7,-1.7,-1.6,-1.4,-1,-0.7,-0.4,-0.2,0,0,0.1,0.1,0,-0.3,-0.6,-0.9,-1.1,-1.2,-1.4,-1.5,-1.6,-1.7,-1.7,-1.7,-1.7,-1.6,-1.3,-1,-0.7,-0.4,-0.3,-0.2,-0.1,0,0,-0.1,-0.3,-0.6,-0.8,-0.9,-1.1,-1.3,-1.5,-1.7,-1.7,-1.7,-1.7,-1.6,-1.5,-1.2,-1,-0.7,-0.5,-0.4,-0.3,-0.3,-0.2,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1,-1.3,-1.5,-1.6,-1.7,-1.7,-1.7,-1.6,-1.4,-1.2,-1,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-1,-1.3,-1.5,-1.6,-1.7,-1.7,-1.7,-1.6,-1.4,-1.2,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.6,-0.5,-0.4,-0.5,-0.5,-0.6,-0.8,-1,-1.3,-1.5,-1.6,-1.7]
  }
};

const design = {
  front: 5,
  tone: {
    wall: 'ab6550',
    trim: 'e3d6bb',
    roof: '565a62',
    base: 'c9b99a',
    glass: '3a444c',
    door: '5a4030',
    wall2: 'e6d9bd',
    metal: '5f7a70'
  },
  mat: { wall: 'brick', trim: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: 'part:0',
      h: 12.8,
      floors: [4.8,4.6,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 46, top: 6.2, over: 0.3 }
    },
    {
      of: 'part:1',
      h: 12.8,
      floors: [4.8,4.6,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 46, top: 6.2, over: 0.3 }
    },
    {
      of: 'part:2',
      h: 12.8,
      floors: [4.8,4.6,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 46, top: 6.2, over: 0.3 }
    },
    {
      of: 'part:3',
      h: 11.6,
      floors: [4.6,4,3],
      face: { style: 'classical', bay: 3.3, w: 1.3, h: 0.6, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 46, top: 6.4, over: 0.3 }
    },
    {
      of: 'part:4',
      h: 11.6,
      floors: [4.6,4,3],
      face: { style: 'classical', bay: 3.3, w: 1.3, h: 0.6, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 46, top: 6.4, over: 0.3 }
    },
    {
      of: 'part:5',
      h: 9,
      floors: [4.8,4.2],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.58, lights: [2,4], surround: 'flat' },
      quoins: true,
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.65,
      roof: { type: 'hip', pitch: 46, top: 5.8, over: 0.3 }
    },
    {
      of: 'part:6',
      h: 9,
      floors: [4.8,4.2],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.58, lights: [2,4], surround: 'flat' },
      faces: {
        "3": {
          style: 'classical',
          bay: 3.4,
          w: 1.3,
          h: 0.58,
          lights: [2,4],
          surround: 'flat',
          rows: { "0": { style: 'arched', bay: 3.4, w: 2.2, h: 0.82, sillAt: 0.02, surround: 'arch' } }
        }
      },
      quoins: true,
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.65,
      roof: { type: 'hip', pitch: 46, top: 5.8, over: 0.3 }
    },
    {
      of: { rect: [1.9,-23.7,14.6,3.2,0] },
      h: 15.4,
      floors: [5,4.8,3.6,2],
      slot: 'wall2',
      face: {
        style: 'palazzo',
        bay: 4.4,
        n: 3,
        w: 1.6,
        h: 0.64,
        lights: [2,4],
        rows: {
          "0": { n: 3, head: 'round', w: 1.7, h: 0.72, surround: 'arch', skip: [1] },
          "2": { surround: 'flat' },
          "3": { none: true }
        }
      },
      base: { h: 1.1 },
      courses: [1,2],
      pilasters: { bay: 4.5, w: 0.7, d: 0.22, color: 'efe4cb', under: 2.2 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', dir: 90, pitch: 26, maxGable: 20, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [1.9,-42.6,14.6,2.4,0] },
      h: 15.4,
      floors: [5,4.8,3.6,2],
      slot: 'wall2',
      face: {
        style: 'palazzo',
        bay: 4.4,
        n: 3,
        w: 1.6,
        h: 0.64,
        lights: [2,4],
        rows: {
          "0": { n: 3, head: 'round', w: 1.7, h: 0.72, surround: 'arch', skip: [1] },
          "2": { surround: 'flat' },
          "3": { none: true }
        }
      },
      base: { h: 1.1 },
      courses: [1,2],
      pilasters: { bay: 4.5, w: 0.7, d: 0.22, color: 'efe4cb', under: 2.2 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', dir: 90, pitch: 26, maxGable: 20, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [1.9,-33,13,17,0] },
      y: 12.8,
      h: 3,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 42, top: 4.4 }
    },
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.2 },
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'bell', rise: 5.4, finial: 'ball', finialH: 1.2 }
    },
    {
      of: 'plan:1',
      h: 5.2,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.2 },
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'bell', rise: 5.4, finial: 'ball', finialH: 1.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 7, edge: 0, y: 1.1, w: 2, h: 3.9, head: 'round', steps: 6 },
    { t: 'steps', mass: 7, edge: 0, n: 6, w: 9, h: 1.1, out: 1.6 },
    { t: 'balcony', mass: 7, edge: 0, y: 5.2, w: 4.6, depth: 1.2, rail: '3f4a4a' },
    { t: 'rose', mass: 7, edge: 0, y: 16.7, r: 1, petals: 6 },
    { t: 'door', mass: 5, edge: 5, w: 2.6, h: 3.9, head: 'round', hood: 'pediment' },
    { t: 'dormers', mass: 5, edges: [5], n: 3, w: 1.5, h: 1.5, roof: 'gable' },
    { t: 'dormers', mass: 6, edges: [3], n: 3, w: 1.5, h: 1.5, roof: 'gable' },
    {
      t: 'tower',
      at: [39.6,26],
      y: 14,
      w: 3.4,
      n: 8,
      h: 3.6,
      stages: 1,
      slot: 'wall2',
      belfry: { n: 1, w: 0.9, h: 0.7, surround: 'none' },
      top: 'bell',
      topH: 2.6,
      topColor: '5f7a70',
      finial: 'vane',
      finialH: 1.6
    },
    {
      t: 'chimneys',
      at: [[-10,-33,21.4,1.6,0.9],[14,-33,21.4,1.6,0.9],[-24,-17,21.2,0.9,1.6],[27.6,-17,21.2,0.9,1.6],[-36,1,20,0.9,1.6],[39,1,20,0.9,1.6],[-38,20,16.8,0.9,1.4],[-56,34,16.8,1.4,0.9],[56,35.6,16.8,1.4,0.9]],
      from: 14,
      color: 'a05c48',
      pots: 0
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

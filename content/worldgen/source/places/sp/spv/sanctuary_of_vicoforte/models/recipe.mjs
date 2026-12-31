// Sanctuary of Vicoforte: The Sanctuary of Vicoforte in Piedmont: a great oval drum of orange brick under a shallow green copper dome with a tall lantern, between four tan bell towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanctuary_of_vicoforte',
  title: 'Sanctuary of Vicoforte',
  anchor: [7.862839,44.3636115],
  heading: 141,
  description: 'The Sanctuary of Vicoforte in Piedmont: a great oval drum of orange brick under a shallow green copper dome with a tall lantern, between four tan bell towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.15,20.29],[26.71,9.69],[27.27,-15.4],[22.1,-27.01],[13.73,-27.19],[13.89,-35.85],[-12.87,-36.38],[-12.86,-27.58],[-21.23,-27.76],[-26.27,-16.46],[-26.81,8.64],[-22.18,19.54],[-13.81,19.72],[-13.97,28.39],[-11.54,28.44],[-10.18,31.18],[-7.8,33.65],[-4.71,35.61],[-0.81,36.57],[2.93,36.02],[6.53,34.28],[8.72,31.92],[10.36,28.87],[12.81,28.91],[12.79,20.11]]
    }
  ],
  parts: [
    {
      ring: [[13.57,1.52],[14.5,-4.05],[14.16,-10.08],[12.1,-16.69],[8.46,-21.02],[3.07,-23.18],[-2.55,-23.35],[-6.6,-21.4],[-10.06,-16.8],[-12.33,-10.94],[-13.47,-4.45],[-13.3,1.45],[-11.94,7.23],[-8.66,12.35],[-3.78,15.48],[2.61,15.72],[7.8,13.04],[11.49,7.8]]
    }
  ],
  ground: {
    x: -31.1,
    z: -43.8,
    step: 6,
    nx: 12,
    h: [2.6,2.7,2.7,2.7,2.3,1.7,1,0.1,-0.9,-1.9,-2.9,-3.7,2.8,3,3.1,2.9,2.5,2,1.1,0.1,-0.8,-1.9,-2.9,-3.7,3,3.2,3.3,3,2.6,2.1,1.1,0.1,-0.9,-1.9,-2.9,-3.8,3.1,3.3,3.2,3.1,2.7,1.8,1,0.1,-1,-2.1,-3.1,-3.9,3.2,3.2,3.1,2.9,2.3,1.6,0.7,-0.3,-1.2,-2.3,-3.2,-4,3,3,3,2.5,1.9,1.3,0.4,-0.6,-1.6,-2.5,-3.3,-4.1,2.7,2.7,2.5,2.1,1.5,0.8,-0.1,-1,-1.9,-2.7,-3.5,-4.3,2.5,2.3,2,1.6,1.1,0.3,-0.6,-1.4,-2.1,-3,-3.7,-4.5,2.1,1.8,1.6,1.1,0.5,-0.2,-1,-1.7,-2.5,-3.2,-4,-4.7,1.6,1.4,1.1,0.6,0,-0.6,-1.3,-2.1,-2.8,-3.5,-4.2,-4.9,1.3,0.9,0.5,0.1,-0.4,-1,-1.7,-2.4,-3.1,-3.7,-4.4,-5.1,0.9,0.5,0,-0.4,-0.9,-1.4,-2,-2.7,-3.3,-4,-4.6,-5.3,0.6,0.1,-0.4,-0.8,-1.3,-1.8,-2.4,-3,-3.6,-4.2,-4.8,-5.4,0.2,-0.3,-0.8,-1.2,-1.7,-2.2,-2.7,-3.3,-3.8,-4.4,-5,-5.5,-0.3,-0.7,-1.1,-1.6,-2.1,-2.5,-3,-3.6,-4.1,-4.7,-5.2,-5.6,-0.7,-1.1,-1.6,-2,-2.4,-2.9,-3.4,-3.8,-4.3,-4.8,-5.2,-5.6]
  }
};

const design = {
  front: 5,
  tone: { wall: 'cdae72', trim: 'e6d6ac', roof: '80aa9c', base: 'ab9468', glass: '3a3f44', door: '4a3424', wall2: 'bd7c4a' },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'metal_copper', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [10,9],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 2,
        h: 0.5,
        surround: 'pediment',
        glass: '3a3f44',
        rows: { "1": { style: 'arched', w: 2.2, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      pilasters: { bay: 5.4, w: 1, d: 0.35, color: 'e2cf9e' },
      roof: { type: 'hip', pitch: 14, top: 3, over: 0.3 }
    },
    {
      of: 'part:0',
      grow: 2.4,
      y: 19,
      h: 18,
      floors: [10,8],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 6.6,
        w: 2.6,
        h: 0.62,
        surround: 'pediment',
        glass: '3a3f44',
        rows: { "1": { style: 'arched', h: 0.5, w: 2, surround: 'arch' } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      pilasters: { bay: 6.6, w: 1.3, d: 0.7, color: 'cf9a62' },
      roof: { type: 'flat' }
    },
    {
      of: 'part:0',
      grow: 0.8,
      y: 37,
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.55, surround: 'arch' },
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat' }
    },
    { of: 'part:0', grow: 0.2, y: 43, h: 0.6, floors: 1, face: 'blank', roof: { type: 'dome', rise: 13 } }
  ],
  parts: [
    {
      t: 'tower',
      at: [-17,-31.5],
      w: 8.2,
      h: 45,
      stages: [19,13,13],
      shrink: 0.96,
      faces: {
        "0": { style: 'classical', bay: 9, w: 2, h: 0.4, surround: 'pediment' },
        "1": { style: 'arched', bay: 9, w: 2.2, h: 0.55, surround: 'arch' }
      },
      belfry: { n: 1, w: 2.6, h: 0.66, head: 'round' },
      quoins: true,
      cornice: 'classical',
      top: 'dome',
      topH: 3.6,
      topColor: '80aa9c',
      finial: false
    },
    {
      t: 'tower',
      at: [18,-31.5],
      w: 8.2,
      h: 45,
      stages: [19,13,13],
      shrink: 0.96,
      faces: {
        "0": { style: 'classical', bay: 9, w: 2, h: 0.4, surround: 'pediment' },
        "1": { style: 'arched', bay: 9, w: 2.2, h: 0.55, surround: 'arch' }
      },
      belfry: { n: 1, w: 2.6, h: 0.66, head: 'round' },
      quoins: true,
      cornice: 'classical',
      top: 'dome',
      topH: 3.6,
      topColor: '80aa9c',
      finial: false
    },
    {
      t: 'tower',
      at: [-18,23.8],
      w: 8.2,
      h: 45,
      stages: [19,13,13],
      shrink: 0.96,
      faces: {
        "0": { style: 'classical', bay: 9, w: 2, h: 0.4, surround: 'pediment' },
        "1": { style: 'arched', bay: 9, w: 2.2, h: 0.55, surround: 'arch' }
      },
      belfry: { n: 1, w: 2.6, h: 0.66, head: 'round' },
      quoins: true,
      cornice: 'classical',
      top: 'dome',
      topH: 3.6,
      topColor: '80aa9c',
      finial: false
    },
    {
      t: 'tower',
      at: [17,24.2],
      w: 8.2,
      h: 45,
      stages: [19,13,13],
      shrink: 0.96,
      faces: {
        "0": { style: 'classical', bay: 9, w: 2, h: 0.4, surround: 'pediment' },
        "1": { style: 'arched', bay: 9, w: 2.2, h: 0.55, surround: 'arch' }
      },
      belfry: { n: 1, w: 2.6, h: 0.66, head: 'round' },
      quoins: true,
      cornice: 'classical',
      top: 'dome',
      topH: 3.6,
      topColor: '80aa9c',
      finial: false
    },
    {
      t: 'dome',
      at: [-17,-31.5],
      y: 47.6,
      r: 1.6,
      n: 8,
      drum: 2.2,
      wins: 8,
      rise: 2,
      shape: 'onion',
      dome: '80aa9c',
      color: 'cdae72',
      finial: 'cross',
      finialH: 1.8,
      near: 1
    },
    {
      t: 'dome',
      at: [18,-31.5],
      y: 47.6,
      r: 1.6,
      n: 8,
      drum: 2.2,
      wins: 8,
      rise: 2,
      shape: 'onion',
      dome: '80aa9c',
      color: 'cdae72',
      finial: 'cross',
      finialH: 1.8,
      near: 1
    },
    {
      t: 'dome',
      at: [-18,23.8],
      y: 47.6,
      r: 1.6,
      n: 8,
      drum: 2.2,
      wins: 8,
      rise: 2,
      shape: 'onion',
      dome: '80aa9c',
      color: 'cdae72',
      finial: 'cross',
      finialH: 1.8,
      near: 1
    },
    {
      t: 'dome',
      at: [17,24.2],
      y: 47.6,
      r: 1.6,
      n: 8,
      drum: 2.2,
      wins: 8,
      rise: 2,
      shape: 'onion',
      dome: '80aa9c',
      color: 'cdae72',
      finial: 'cross',
      finialH: 1.8,
      near: 1
    },
    {
      t: 'dome',
      at: [0.4,-4],
      y: 55.2,
      r: 4.8,
      n: 8,
      drum: 7,
      columns: 8,
      wins: 8,
      rise: 4.6,
      shape: 'dome',
      ribs: 8,
      dome: '80aa9c',
      color: 'e2cf9e',
      lantern: 3.4,
      lanternR: 1.5,
      finial: 'cross',
      finialH: 2.6
    },
    { t: 'front', near: 1, mass: 0, edge: 5, w: 18, h: 5.6, shape: 'triangle', thick: 1.2, out: 0.6, trim: 'e6d6ac' },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 5,
      w: 15,
      depth: 1.4,
      y: 1,
      h: 15,
      n: 4,
      r: 0.7,
      order: 'corinthian',
      ped: 0,
      steps: 3,
      back: 1.4
    },
    { t: 'door', mass: 0, edge: 5, w: 3.4, h: 6.4, head: 'round' }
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

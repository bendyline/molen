// Villa Ephrussi de Rothschild: Villa Ephrussi de Rothschild on Cap Ferrat: a pink villa of 1912 with white window frames under low red tiled roofs, a white balustrade over its covered patio, a garden front with a triple arched loggia between two wings, an entrance front with Gothic portals and a tall arcaded corner bay, and a low white arcade wing on the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_ephrussi_de_rothschild',
  title: 'Villa Ephrussi de Rothschild',
  anchor: [7.32840327,43.69660121],
  heading: -10.305,
  description: 'Villa Ephrussi de Rothschild on Cap Ferrat: a pink villa of 1912 with white window frames under low red tiled roofs, a white balustrade over its covered patio, a garden front with a triple arched loggia between two wings, an entrance front with Gothic portals and a tall arcaded corner bay, and a low white arcade wing on the west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.9,
    z: -21.9,
    step: 6,
    nx: 12,
    h: [-5,-3.6,-2.7,-1.8,-1.2,-0.7,-0.3,-0.2,-0.2,-0.7,-1.1,-2.1,-4.8,-3.4,-2.5,-1.6,-1,-0.4,-0.1,0.2,0.2,-0.2,-0.6,-1.6,-4.6,-3.3,-2.3,-1.3,-0.8,-0.2,0.2,0.5,0.5,0.2,-0.2,-1.1,-4.4,-3.2,-2.2,-1.3,-0.7,0,0.4,0.8,0.8,0.6,0.2,-0.6,-4.3,-3.1,-2.1,-1.2,-0.6,0,0.5,0.9,0.9,0.9,0.5,-0.2,-4.3,-3.1,-2,-1.2,-0.5,0.1,0.6,1,1.1,1.2,0.8,0.1,-4.3,-3.1,-1.9,-1.1,-0.4,0.2,0.7,1.1,1.3,1.4,1,0.4,-4.5,-3.2,-1.9,-1.1,-0.3,0.3,0.8,1.2,1.4,1.5,1.1,0.7,-4.6,-3.2,-2,-1.1,-0.2,0.3,0.9,1.2,1.4,1.6,1.3,1]
  }
};

const design = {
  front: 2,
  tone: {
    wall: 'e2a5a0',
    wall2: 'ecdfcd',
    trim: 'f1e8da',
    base: 'e6dac8',
    roof: 'bd6d4c',
    roof2: 'cfc6b6',
    glass: '4a4744',
    door: '5b4a42'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    base: 'stone_limestone',
    roof: 'tile_ceramic',
    roof2: 'membrane'
  },
  masses: [
    {
      of: {
        ring: [[-10,17],[-1.1,17],[-0.9,13.7],[12.5,13.5],[12.6,16.6],[25.6,16.3],[25.6,-5.6],[15.5,-5.6],[-8.2,-5.6],[-10.3,-4.5],[-10,4.6]]
      },
      h: 13.2,
      floors: [6.7,6.5],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.25,
        h: 0.52,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'flat',
        trim: 'f1e8da',
        frame: 'e9e2d4'
      },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'none',
      quoins: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[15.5,-4.4],[15.5,-11.4],[12.7,-14.1],[-8.2,-13.7],[-8.2,-4.4]] },
      h: 13.2,
      floors: [5,4.4,2.6,1.2],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.25,
        h: 0.52,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'flat',
        trim: 'f1e8da',
        frame: 'e9e2d4',
        rows: {
          "0": { head: 'pointed', w: 1.4, h: 0.66 },
          "1": { head: 'round', w: 1.4, h: 0.66 },
          "2": { w: 0.85, h: 0.42 },
          "3": { w: 0.8, h: 0.5, surround: 'none' }
        }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [3],
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-10,17],[-1.1,17],[-0.9,13.7],[12.5,13.5],[12.6,16.6],[25.6,16.3],[25.6,-5.6],[15.5,-5.6],[15.5,-11.4],[12.7,-14.1],[-8.2,-13.7],[-8.2,-4.5],[-10.3,-4.5],[-10,4.6]]
      },
      grow: 0.06,
      y: 13.1,
      h: 0.9,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 21, over: 0.7, top: 2.9 }
    },
    {
      of: { rect: [5.6,0.6,21,9.6,0] },
      y: 15.4,
      h: 2,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[9.8,-8.2],[16.1,-8.2],[16.1,-11.6],[12.95,-14.7],[9.8,-14.7]] },
      y: 0.02,
      h: 14.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.8,
      quoins: 'f1e8da',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { ring: [[-8,-13.5],[-8.1,-15.3],[-12.8,-15.2],[-14.5,-16.4],[-14.5,-4.7],[-8,-4.7]] },
      y: 0.02,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 1.9, w: 1.2, h: 0.62, sillAt: 0.16, lights: [1,3], surround: 'arch', trim: 'f1e8da' },
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[-14.5,-17.5],[-22.7,-17.5],[-25.5,-16.4],[-25.3,-9],[-22.4,-7.8],[-14.2,-8]] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.7, h: 0.74, sillAt: 0.03, lights: [2,4], surround: 'arch', trim: 'f1e8da' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[-9.9,9.9],[-12,9.3],[-15.4,10.2],[-15.2,16.4],[-12.3,17.3],[-9.9,17]] },
      y: 0.02,
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.8, w: 1.7, h: 0.7, sillAt: 0.03, lights: [2,4], surround: 'arch', trim: 'f1e8da' },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat', slot: 'roof2' }
    }
  ],
  parts: [
    { near: 1, t: 'balustrade', mass: 3, edges: 'all', y: 2, h: 1.1 },
    { near: 1, t: 'balustrade', mass: 5, edges: 'all', y: 5.4, h: 0.9 },
    { near: 1, t: 'balustrade', mass: 6, edges: 'all', y: 6.6, h: 0.9 },
    { near: 1, t: 'balustrade', mass: 7, edges: 'all', y: 6, h: 0.9 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 3.5,
      y: 0.9,
      w: 2.2,
      h: 4.4,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.7,
      y: 0.9,
      w: 2.2,
      h: 4.4,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 9.9,
      y: 0.9,
      w: 2.2,
      h: 4.4,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.7,
      y: 7.5,
      w: 1.75,
      h: 4.6,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'f1e8da',
      glass: '2e2a28'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.7,
      y: 7.5,
      w: 1.75,
      h: 4.6,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'f1e8da',
      glass: '2e2a28'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.7,
      y: 7.5,
      w: 1.75,
      h: 4.6,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'f1e8da',
      glass: '2e2a28'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 1.7,
      y: 8,
      w: 1.15,
      h: 2.8,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 11.7,
      y: 8,
      w: 1.15,
      h: 2.8,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'f1e8da'
    },
    { t: 'balcony', near: 1, mass: 0, edge: 2, w: 6.6, depth: 0.9, y: 6.9 },
    { t: 'boxes', slot: 'base', at: [[5.8,0,15.6,13,0.7,4,0]] },
    {
      t: 'portal',
      mass: 1,
      edge: 2,
      x: 4.6,
      w: 3,
      h: 4.4,
      d: 0.55,
      rise: 2.2,
      doorW: 1.5,
      doorH: 3.4,
      color: 'f1e8da',
      roofColor: 'f1e8da'
    },
    {
      t: 'portal',
      mass: 1,
      edge: 2,
      x: 10.4,
      w: 3.4,
      h: 4.8,
      d: 0.55,
      rise: 2.6,
      doorW: 1.8,
      doorH: 3.7,
      color: 'f1e8da',
      roofColor: 'f1e8da'
    },
    {
      t: 'portal',
      mass: 1,
      edge: 2,
      x: 16,
      w: 2.6,
      h: 4.2,
      d: 0.55,
      rise: 2,
      doorW: 1.3,
      doorH: 3.3,
      color: 'f1e8da',
      roofColor: 'f1e8da'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      y: 5.6,
      w: 2.7,
      h: 7.4,
      head: 'round',
      lights: [3,6],
      surround: 'arch',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      y: 1,
      w: 2.7,
      h: 3.8,
      head: 'flat',
      lights: [3,3],
      surround: 'flat',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      y: 5.6,
      w: 1.9,
      h: 7.4,
      head: 'round',
      lights: [2,6],
      surround: 'arch',
      trim: 'f1e8da'
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      y: 5.6,
      w: 1.6,
      h: 7.4,
      head: 'round',
      lights: [2,6],
      surround: 'arch',
      trim: 'f1e8da'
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

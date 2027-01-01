// Archaeological Museum of Agios Nikolaos: Archaeological museum of Agios Nikolaos, Crete: cream flat-roofed wings with a tan roof band on a terrace, a taller white block on a stone base and a white steel pergola to the glass entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_agios_nikolaos',
  title: 'Archaeological Museum of Agios Nikolaos',
  anchor: [25.7153877,35.1937969],
  heading: 0.8584401925934111,
  description: 'Archaeological museum of Agios Nikolaos, Crete: cream flat-roofed wings with a tan roof band on a terrace, a taller white block on a stone base and a white steel pergola to the glass entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.2,
    z: -17.6,
    step: 6,
    nx: 9,
    h: [1.8,1.5,1.3,1.1,0.8,0.5,0.2,-0.2,-0.8,1.4,1.2,1,0.8,0.5,0.2,-0.1,-0.5,-1.1,1.1,0.9,0.7,0.4,0.2,-0.1,-0.5,-0.9,-1.4,0.8,0.6,0.4,0.2,-0.1,-0.5,-0.8,-1.3,-1.7,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.2,-1.6,-2.1,0.3,0.1,-0.2,-0.5,-0.8,-1.2,-1.5,-1.9,-2.3,0,-0.2,-0.5,-0.8,-1.1,-1.4,-1.8,-2.1,-2.5,-0.4,-0.6,-0.8,-1.1,-1.4,-1.7,-2,-2.3,-2.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ddcfae', wall2: 'e8e6df', trim: 'b19a74', roof: 'aaa293', base: '8f897c', glass: '33414a', door: '33414a' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: { rect: [7,-3,22,20,0] },
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4.4, w: 1.8, h: 0.4, sillAt: 0.4, surround: 'none' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'band',
      corniceColor: 'b19a74',
      roof: { type: 'flat', parapet: 0.5, coping: 'b19a74' }
    },
    {
      of: { rect: [-11,-7.5,14,11,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'classical', bay: 4, w: 1.6, h: 0.4, sillAt: 0.4, surround: 'none' },
      base: false,
      cornice: 'band',
      corniceColor: 'b19a74',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-13.5,5.5,9,14,0] },
      y: 0.02,
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 1.2, h: 0.45, surround: 'none' },
      slot: 'wall2',
      base: { h: 3.2, out: 0.1, color: '98938a' },
      cornice: 'simple',
      corniceColor: 'e8e6df',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-4.5,-10.5,6,6,0] },
      y: 0.02,
      h: 9.6,
      floors: 3,
      face: { style: 'classical', bay: 3, w: 0.9, h: 0.4, surround: 'none' },
      slot: 'wall2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 2.4, h: 2.9, steps: 0 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.4,
      y: 0.5,
      w: 3.4,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [4,2],
      frame: 'dedcd4'
    },
    { t: 'relief', mass: 0, edge: 0, u: 0.76, y: 1.5, w: 6.4, h: 2.3, d: 0.45, color: 'e2dac4' },
    { t: 'box', at: [10.6,1.8,7.45], size: [1.2,1.7,0.08], color: '33414a', slot: 'glass' },
    { t: 'box', at: [12.1,1.8,7.45], size: [1.2,1.7,0.08], color: '33414a', slot: 'glass' },
    { t: 'box', at: [13.6,1.8,7.45], size: [1.2,1.7,0.08], color: '33414a', slot: 'glass' },
    { t: 'box', at: [15.1,1.8,7.45], size: [1.2,1.7,0.08], color: '33414a', slot: 'glass' },
    { t: 'rods', color: 'e6e6e2', lines: [[[-8,0,11.6],[-8,3.7,11.6],0.1],[[-8,3.7,11.7],[-8,3.9,6.9],0.08]] },
    { t: 'rods', color: 'e6e6e2', lines: [[[-4.2,0,11.6],[-4.2,3.7,11.6],0.1],[[-4.2,3.7,11.7],[-4.2,3.9,6.9],0.08]] },
    { t: 'rods', color: 'e6e6e2', lines: [[[-0.4,0,11.6],[-0.4,3.7,11.6],0.1],[[-0.4,3.7,11.7],[-0.4,3.9,6.9],0.08]] },
    { t: 'rods', color: 'e6e6e2', lines: [[[3.4,0,11.6],[3.4,3.7,11.6],0.1],[[3.4,3.7,11.7],[3.4,3.9,6.9],0.08]] },
    { t: 'rods', color: 'e6e6e2', lines: [[[7.2,0,11.6],[7.2,3.7,11.6],0.1],[[7.2,3.7,11.7],[7.2,3.9,6.9],0.08]] },
    { t: 'box', at: [-0.4,3.72,11.6], size: [17.6,0.18,0.22], color: 'e6e6e2' },
    { t: 'box', at: [-0.4,3.95,9.3], size: [17.6,0.1,4.9], color: 'c9d0d2' },
    { t: 'wall', path: [[-18,15.5],[18,15.5]], thick: 0.6, h: 1.2, color: '8f877a', slot: 'base' }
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

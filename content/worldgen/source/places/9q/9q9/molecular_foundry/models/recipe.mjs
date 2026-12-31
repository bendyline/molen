// Molecular Foundry: Charcoal metal-clad nanoscience laboratory on a Berkeley hillside, with a framed glass end block toward the bay, a silver stair tower and white base walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'molecular_foundry',
  title: 'Molecular Foundry',
  anchor: [-122.2425,37.87484161],
  heading: -30,
  description: 'Charcoal metal-clad nanoscience laboratory on a Berkeley hillside, with a framed glass end block toward the bay, a silver stair tower and white base walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.93,2.77],[-13.02,2.4],[-12.73,9.91],[22.88,9.51],[22.91,1.91],[44.37,1.52],[43.78,-16.79],[-28.44,-15.21]]
    }
  ],
  parts: [],
  ground: {
    x: -38.2,
    z: -22.4,
    step: 6,
    nx: 16,
    h: [-8.6,-6.1,-3.6,-1.1,0.8,2.5,4.3,5.9,7.4,8.9,10.6,12.1,13.4,14.7,16,17.2,-8.9,-6.4,-4,-1.8,-0.1,1.5,3,4.3,5.8,7.4,9.2,10.9,12.6,14,15.3,16.4,-9.2,-6.7,-4.2,-2.6,-1.1,0.5,1.8,3,4.3,6.1,7.9,9.6,11.3,13,14.6,15.7,-9.3,-6.9,-4.8,-3.3,-1.8,-0.6,0.4,1.7,3.2,5,6.6,8.3,10,11.6,13.3,14.8,-9.4,-7,-5.5,-3.9,-2.5,-1.6,-0.6,0.5,2.2,3.9,5.5,7.1,8.7,10.3,12,13.5,-9.4,-7.5,-5.9,-4.4,-3.4,-2.5,-1.5,-0.1,1.3,2.8,4.5,6.1,7.7,9.2,10.8,12.4,-9.7,-7.9,-6.2,-4.8,-4,-3.2,-2.2,-0.8,0.7,2.2,3.6,5.1,6.7,8.3,9.8,11.3,-10.2,-8.3,-6.5,-5.3,-4.4,-3.6,-2.5,-1.4,0,1.6,3.1,4.5,5.8,7.3,8.9,10.3,-10.6,-8.6,-6.9,-5.7,-4.7,-3.8,-2.7,-1.6,-0.3,1,2.5,3.9,5.3,6.7,7.9,9.4,-10.9,-8.7,-7.2,-5.9,-4.8,-3.8,-2.9,-1.8,-0.4,1,2.3,3.4,4.8,6,7.2,8.5]
  }
};

const design = {
  front: 7,
  tone: { wall: '4a4f57', wall2: 'aab0b4', trim: '30343a', roof: '8a8d8e', base: 'e4e2da', glass: '4c6478', door: '33383e' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 26,
      floors: 6,
      face: { style: 'ribbon', h: 0.42, edge: 2.5 },
      faces: { "5": 'blank' },
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[-28,-12.5],[-33,-12.5],[-33,6],[-28,6]] },
      y: 6.5,
      h: 21.5,
      floors: 5,
      slot: 'trim',
      face: 'blank',
      faces: { "1": { style: 'curtain', bay: 2.2, edge: 1.8 } },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-17,-18.2],[-24,-18.2],[-24,-15],[-17,-15]] },
      h: 30.5,
      floors: 7,
      slot: 'wall2',
      face: { style: 'curtain', bay: 1.7 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-28.5,6.5],[-34,6.5],[-34,22],[-28.5,22]] },
      h: 8.5,
      floors: 2,
      slot: 'base',
      face: { style: 'modern', bay: 4, w: 0.9, h: 0.5 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-6,10],[-28,10],[-28,16],[-6,16]] },
      h: 6.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-20,-8,33,0.9,0.9],[-17.6,-8,33,0.9,0.9],[-15.2,-8,33,0.9,0.9],[-12.8,-8,33,0.9,0.9]],
      color: 'd7dadb'
    },
    { t: 'boxes', slot: 'wall2', color: '9aa0a4', at: [[8,27.1,-6,24,2.6,10,0],[30,27.1,-8,14,1.8,9,0]] },
    { t: 'boxes', slot: 'trim', color: 'aab0b4', at: [[-33.2,6.3,-3.2,0.5,0.7,19.4,0],[-33.2,27.3,-3.2,0.5,0.9,19.4,0]] }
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

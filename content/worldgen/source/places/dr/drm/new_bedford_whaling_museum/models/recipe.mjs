// New Bedford Whaling Museum: The New Bedford Whaling Museum: a block of red brick buildings with tall white sashes, a glazed stone-framed entrance with a blue name canopy and an orange giant squid, and a doorway under a white whale.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_bedford_whaling_museum',
  title: 'New Bedford Whaling Museum',
  anchor: [-70.92318125,41.63510358],
  heading: 83.29,
  description: 'The New Bedford Whaling Museum: a block of red brick buildings with tall white sashes, a glazed stone-framed entrance with a blue name canopy and an orange giant squid, and a doorway under a white whale.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[22.74,21.22],[22.48,4.34],[45.66,3.92],[45.02,-7.84],[56.34,-8.54],[56.8,-21.96],[21.87,-21.13],[21.75,-22.04],[-50.59,-20.21],[-56.66,-14.41],[-56.55,-2.04],[-53.83,-2.18],[-53.78,1.2],[-36.24,1.02],[-36.15,19.46]]
    }
  ],
  parts: [],
  ground: {
    x: -61.2,
    z: -26.6,
    step: 6,
    nx: 22,
    h: [0.7,1,1.2,1.1,1,0.6,0.2,0,-0.2,-0.4,-0.5,-0.6,-1,-1.6,-2,-2.2,-2.4,-2.6,-2.8,-3,-3.4,-3.7,1.5,1.6,1.5,1.1,0.8,0.3,-0.1,-0.1,0,0.1,0.2,0.2,-0.2,-0.8,-1.3,-1.7,-2,-2.4,-2.7,-3.1,-3.5,-3.7,2.2,2.1,1.7,1,0.3,-0.3,-0.9,-0.8,-0.5,-0.2,0,0.2,-0.2,-0.6,-1.1,-1.4,-1.8,-2.3,-2.8,-3.1,-3.5,-3.7,1.5,1.6,1.1,0.4,-0.3,-0.9,-1.7,-1.4,-1,-0.6,-0.1,0.2,-0.2,-0.7,-1.1,-1.5,-1.9,-2.6,-3.2,-3.6,-4,-4.2,0.6,0.7,0.2,-0.6,-1.1,-1.4,-1.7,-1.4,-1,-0.6,-0.1,0.2,-0.2,-0.6,-1.1,-1.6,-2.1,-2.9,-3.7,-4,-4.4,-4.8,-0.3,-0.3,-0.7,-1.4,-1.7,-1.7,-1.7,-1.3,-0.9,-0.5,-0.1,0.2,0,-0.2,-1.1,-1.9,-2.6,-3.4,-4.2,-4.7,-5.1,-5.4,-1.4,-1.5,-1.5,-1.7,-1.6,-1.5,-1.3,-0.9,-0.4,-0.2,0.2,0.3,0.2,0.2,-1.1,-2.3,-3.2,-4,-4.7,-5.4,-6,-6.1,-2.4,-2.7,-2.2,-1.8,-1.5,-1.2,-0.8,-0.2,0.4,0.5,0.7,0.5,0.1,-0.4,-1.4,-2.6,-3.5,-4.4,-5.3,-6,-6.8,-6.8,-2,-2.3,-1.9,-1.5,-1,-0.5,0,0.6,1.2,1.2,1.1,0.6,-0.2,-0.9,-1.8,-2.7,-3.8,-4.9,-5.7,-6.2,-6.8,-6.8,-1.6,-1.8,-1.4,-1.1,-0.1,0.7,1.2,1.4,1.6,1.4,1.2,0.5,-0.3,-1.2,-2.1,-3,-4.1,-5.3,-6.1,-6.5,-6.8,-6.8,-1,-1.1,-0.8,-0.4,0.7,1.9,2.2,2.1,2,1.6,1.2,0.4,-0.4,-1.4,-2.4,-3.4,-4.2,-5.1,-5.7,-6.2,-6.5,-6.5]
  }
};

const design = {
  front: 14,
  tone: { wall: '884a39', trim: 'ddd6c4', roof: '55545a', base: '7d766c', glass: '35444f', door: '4a3b2c', wall2: 'a8a49b' },
  mat: { wall: 'brick', roof: 'slate', wall2: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [5,4.8],
      face: { style: 'georgian', bay: 4.2, w: 1.7, h: 0.6, lights: [4,4], surround: 'lintel', frame: 'e8e3d2' },
      faces: { "14": 'blank' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ddd6c4',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-24,10.5,23,17,0] },
      h: 13,
      floors: [6.2,6.4],
      face: { style: 'georgian', bay: 4.4, w: 2.2, h: 0.68, lights: [4,5], head: 'round', surround: 'arch', frame: 'e8e3d2' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'classical',
      corniceColor: 'ddd6c4',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [-3.4,18.2,17,3.2,0] },
      y: 0.02,
      h: 11.6,
      floors: [5.4,5.6],
      slot: 'wall2',
      face: { style: 'curtain', bay: 1.9, frame: 'd9d9d4' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [13.6,14,15,13.6,0] },
      y: 0.02,
      h: 11,
      floors: [5.3,5.3],
      face: { style: 'georgian', bay: 4.6, w: 1.8, h: 0.58, lights: [4,4], surround: 'lintel', frame: 'eadfb8' },
      faces: {
        "0": {
          style: 'georgian',
          n: 3,
          w: 1.8,
          h: 0.58,
          lights: [4,4],
          surround: 'lintel',
          frame: 'eadfb8',
          rows: { "0": { skip: [1] } }
        }
      },
      quoins: 'd8d2c2',
      base: { h: 0.7, out: 0.1 },
      cornice: 'classical',
      corniceColor: 'ddd6c4',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { rect: [34,-12,24,12,0] },
      y: 10.4,
      h: 2.4,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.1 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: { rect: [-24,10.5,4.4,4.4,0] },
      y: 14.6,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.6, h: 0.7 },
      color: 'ddd6c4',
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 2, color: '5d7f72', finial: 'vane' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.4,4.2,21.6], size: [10,0.9,3.4], color: '2a6fb0' },
    { t: 'box', at: [-3.4,4.25,23.36], size: [7.4,0.34,0.08], color: 'e8ecef' },
    { t: 'door', mass: 2, edge: 0, w: 4.6, h: 3.4, lights: [4,1] },
    { t: 'box', at: [-9.6,5.6,19.95], size: [0.8,11.2,0.34], color: 'a8a49b' },
    { t: 'box', at: [-3.4,5.6,19.95], size: [0.8,11.2,0.34], color: 'a8a49b' },
    { t: 'box', at: [2.8,5.6,19.95], size: [0.8,11.2,0.34], color: 'a8a49b' },
    {
      t: 'sculpt',
      at: [-9.6,20.8],
      y: 5.4,
      h: 4.6,
      color: 'd9602c',
      shapes: [
        { limb: [[0.2,4.6,0,0.1],[0,3.6,0,0.55],[0,2.6,0,0.45]] },
        { limb: [[-0.8,4.1,0,0.06],[0.2,4.6,0,0.1],[1,4,0,0.06]] },
        { limb: [[0,2.5,0,0.22],[-0.8,1.6,0,0.13],[-1.6,1.7,0,0.06]] },
        { limb: [[0,2.5,0,0.22],[-0.2,1.2,0,0.13],[-0.9,0.1,0,0.05]] },
        { limb: [[0,2.5,0,0.22],[0.5,1.3,0,0.13],[0.2,0,0,0.05]] },
        { limb: [[0,2.5,0,0.22],[1.1,1.8,0,0.13],[2.3,2.3,0,0.05]] }
      ]
    },
    {
      t: 'portal',
      mass: 3,
      edge: 0,
      w: 3,
      h: 3.9,
      d: 0.3,
      doorW: 1.7,
      doorH: 2.8,
      rise: 0.9,
      color: 'e0cf96',
      roofColor: 'e0cf96'
    },
    {
      t: 'sculpt',
      at: [13.6,21.1],
      y: 4.5,
      h: 0.9,
      color: 'f0efe8',
      shapes: [
        { limb: [[-1.6,0.45,0,0.45],[-0.3,0.5,0,0.42],[1,0.4,0,0.15],[1.5,0.55,0,0.06]] },
        { limb: [[1.4,0.5,0,0.1],[1.85,0.9,0,0.04]] },
        { limb: [[1.4,0.5,0,0.1],[1.9,0.25,0,0.04]] }
      ]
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

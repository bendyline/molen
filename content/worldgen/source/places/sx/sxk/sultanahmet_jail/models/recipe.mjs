// Sultanahmet Jail: The old Sultanahmet Jail, now a hotel: ochre-yellow ranges round courtyards with arched windows, deep-eaved red tile roofs, a tiled entrance pavilion and a small timber-style watch room on corbels at the street corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sultanahmet_jail',
  title: 'Sultanahmet Jail',
  anchor: [28.98020198,41.00662056],
  heading: 41,
  description: 'The old Sultanahmet Jail, now a hotel: ochre-yellow ranges round courtyards with arched windows, deep-eaved red tile roofs, a tiled entrance pavilion and a small timber-style watch room on corbels at the street corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-7.74,12.88],[-7.84,-15.41],[-15.19,-15.28],[-15.1,12.99]] },
    {
      ring: [[-17.1,-15.41],[40.09,-15.57],[40.17,-35.05],[27.71,-34.96],[27.67,-36.72],[-6.99,-36.75],[-6.95,-34.98],[-17.19,-34.74]]
    },
    { ring: [[-0.38,35.43],[17.35,35.55],[17.32,17.66],[-0.42,17.85]] },
    { ring: [[-12.87,24.49],[-12.84,35.51],[-0.38,35.43],[-0.42,24.72]] },
    { ring: [[-39.04,35.6],[-12.84,35.51],[-12.87,24.49],[-38.92,24.75]] },
    { ring: [[24,22.6],[39.18,22.54],[39.08,12.47],[24.08,12.38]] },
    { ring: [[39.24,35.32],[39.18,22.54],[24,22.6],[24.06,35.38]] },
    { ring: [[40.21,-8.21],[40.09,-15.57],[29.7,-15.5],[29.51,-8.16]] }
  ],
  parts: [],
  ground: {
    x: -44.8,
    z: -41.9,
    step: 6,
    nx: 17,
    h: [3.4,2.9,2.5,2.2,1.9,1.5,1.2,0.8,0.3,-0.1,-0.6,-1,-1.6,-2.1,-2.6,-3.1,-3.6,3.3,2.9,2.5,2.2,1.9,1.5,1.2,0.8,0.4,-0.2,-0.7,-1.2,-1.6,-2.2,-2.7,-3.1,-3.6,3.3,2.9,2.6,2.2,1.9,1.5,1.2,0.8,0.2,-0.3,-0.8,-1.3,-1.8,-2.3,-2.8,-3.2,-3.7,3.3,2.9,2.6,2.2,1.9,1.5,1.1,0.6,0.1,-0.4,-0.9,-1.4,-1.9,-2.4,-2.9,-3.4,-3.9,3.3,2.9,2.6,2.2,1.9,1.4,1,0.5,0,-0.5,-1,-1.5,-2,-2.5,-3,-3.5,-3.9,3.3,2.9,2.6,2.3,1.8,1.4,0.9,0.4,-0.1,-0.6,-1.1,-1.6,-2.1,-2.6,-3.1,-3.5,-4,3.2,3,2.6,2.2,1.8,1.3,0.8,0.3,-0.2,-0.7,-1.2,-1.6,-2.1,-2.6,-3.1,-3.5,-4,3.2,2.9,2.6,2.1,1.7,1.2,0.7,0.2,-0.3,-0.7,-1.2,-1.6,-2.1,-2.6,-3,-3.5,-3.9,3.1,2.8,2.5,2.1,1.6,1.2,0.7,0.2,-0.3,-0.7,-1.1,-1.6,-2.1,-2.5,-3,-3.4,-3.8,3,2.7,2.4,2.1,1.6,1.2,0.7,0.3,-0.2,-0.6,-1.1,-1.6,-2,-2.5,-2.9,-3.3,-3.7,2.9,2.6,2.3,2,1.7,1.2,0.8,0.3,-0.1,-0.6,-1,-1.5,-2,-2.4,-2.8,-3.2,-3.6,2.8,2.5,2.2,1.9,1.6,1.3,0.8,0.4,-0.1,-0.5,-1,-1.4,-1.9,-2.3,-2.7,-3.1,-3.6,2.7,2.4,2.2,1.9,1.5,1.2,0.9,0.4,0,-0.5,-0.9,-1.4,-1.8,-2.3,-2.7,-3.1,-3.5,2.6,2.4,2.1,1.8,1.5,1.2,0.9,0.5,0,-0.4,-0.9,-1.3,-1.8,-2.2,-2.6,-3,-3.5,2.6,2.4,2.1,1.8,1.4,1.1,0.8,0.5,0.1,-0.4,-0.8,-1.3,-1.8,-2.2,-2.6,-3,-3.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd6a44a', wall2: '9a8b78', trim: 'ecdfc0', roof: 'a85a40', base: 'b6a484', glass: '34383c', door: '5a3a24' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', trim: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:1',
      h: 9.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:2',
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:3',
      h: 8.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:4',
      h: 8.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:5',
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:6',
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: 'plan:7',
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.64, lights: [2,3], surround: 'arch', trim: 'ecdfc0', frame: '6a4a32' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: { rect: [-6.4,33.6,9,5,0] },
      h: 11.4,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.8,
        w: 1.3,
        h: 0.64,
        lights: [2,3],
        surround: 'arch',
        trim: 'ecdfc0',
        frame: '6a4a32',
        n: 2,
        rows: { "1": { style: 'arched', n: 1, w: 3.2, h: 0.72, surround: 'arch' } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 24, over: 1.2 },
      y: 0.02
    },
    {
      of: { rect: [-37.9,34.7,4,4,0] },
      y: 6,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 1.6, n: 2, w: 0.9, h: 0.55, surround: 'arch' },
      cornice: 'eaves',
      corniceColor: '5a3c2a',
      roof: { type: 'hip', pitch: 26, over: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 8, edge: 0, w: 2.2, h: 3.4, head: 'round', surround: 'arch', hood: true },
    { t: 'box', at: [-9.8,4.4,36.15], size: [1.5,2.6,0.12], color: '3f6f8a', deg: 0 },
    { t: 'box', at: [-3.0000000000000004,4.4,36.15], size: [1.5,2.6,0.12], color: '3f6f8a', deg: 0 },
    { t: 'box', at: [-6.4,10.2,36.15], size: [5,0.8,0.12], color: '3f6f8a', deg: 0 },
    { t: 'box', at: [-39.3,5.1,36.4], size: [0.35,0.9,1], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-39.6,5.1,33.300000000000004], size: [1,0.9,0.35], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-37.9,5.1,36.4], size: [0.35,0.9,1], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-39.6,5.1,34.7], size: [1,0.9,0.35], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-36.5,5.1,36.4], size: [0.35,0.9,1], color: 'b08a48', deg: 0 },
    { t: 'box', at: [-39.6,5.1,36.1], size: [1,0.9,0.35], color: 'b08a48', deg: 0 },
    {
      t: 'chimneys',
      at: [[-11.4,-8,12.6,0.8,0.8],[-11.4,5,12.6,0.8,0.8],[8,-26,14,1,1],[26,-26,14,1,1]],
      color: 'd6a44a'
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

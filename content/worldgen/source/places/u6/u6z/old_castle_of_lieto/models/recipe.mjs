// Old Castle of Lieto: The manor house of Vanhalinna below the hillfort of the Old Castle of Lieto, a pale yellow two-storey house on an angled plan with white corner strips, a tiled hip roof and two small porches; it now houses the museum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_castle_of_lieto',
  title: 'Old Castle of Lieto',
  anchor: [22.3791812,60.486266],
  heading: 0.57445,
  description: 'The manor house of Vanhalinna below the hillfort of the Old Castle of Lieto, a pale yellow two-storey house on an angled plan with white corner strips, a tiled hip roof and two small porches; it now houses the museum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-13.21,8.63],[9.77,8.6],[9.74,-10.86],[-2.37,-10.82],[-2.27,-3.4],[-13.21,-3.28]]}],
  parts: []
};

const design = {
  front: 2,
  tone: { wall: 'eee2a4', trim: 'f0efe8', roof: '5f4a41', base: '6e5140', glass: '39434c', door: 'e4ddc8', wall2: '9a4534' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 7.3,
      floors: 2,
      face: { style: 'classical', bay: 3.9, w: 1.25, h: 0.52, lights: [2,3], surround: 'flat' },
      faces: {
        "2": {
          style: 'classical',
          n: 3,
          bay: 3.9,
          w: 1.3,
          h: 0.52,
          lights: [2,3],
          surround: 'flat',
          rows: { "0": { skip: [1] } }
        },
        "3": { style: 'classical', bay: 3.3, n: 2, w: 1.15, h: 0.52, lights: [2,3], surround: 'flat' },
        "4": { style: 'classical', n: 3, bay: 3.6, w: 1.3, h: 0.52, lights: [2,3], surround: 'flat' }
      },
      base: { h: 1.1, out: 0.06 },
      quoins: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.55 }
    }
  ],
  parts: [
    {
      t: 'portico',
      edge: 2,
      w: 2.7,
      depth: 1.9,
      y: 1.1,
      h: 3.2,
      cols: 2,
      r: 0.17,
      order: 'doric',
      ped: 1.05,
      steps: 7,
      roofColor: '5f4a41'
    },
    { t: 'door', edge: 2, y: 1.1, w: 1.35, h: 2.4, lights: [2,2] },
    { t: 'box', slot: 'base', color: '6e5140', at: [1.39,0,-11.66], size: [1.8,1.08,1.6], deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[1.39,1.95,-12.36,1.8,0.1,0.2,0],[0.59,1.95,-11.66,0.2,0.1,1.5,0],[0.59,1.08,-12.36,0.24,1.05,0.24,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      at: [[2.14,1.08,-12.36,0.12,0.87,0.12,0],[1.84,1.08,-12.36,0.12,0.87,0.12,0],[1.54,1.08,-12.36,0.12,0.87,0.12,0],[1.24,1.08,-12.36,0.12,0.87,0.12,0],[0.94,1.08,-12.36,0.12,0.87,0.12,0],[0.59,1.08,-12.05,0.12,0.87,0.12,0],[0.59,1.08,-11.75,0.12,0.87,0.12,0],[0.59,1.08,-11.45,0.12,0.87,0.12,0],[0.59,1.08,-11.15,0.12,0.87,0.12,0]]
    },
    { t: 'box', slot: 'base', color: '6e5140', at: [5.99,0,-11.66], size: [1.8,1.08,1.6], deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[5.99,1.95,-12.36,1.8,0.1,0.2,0],[6.79,1.95,-11.66,0.2,0.1,1.5,0],[6.79,1.08,-12.36,0.24,1.05,0.24,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      at: [[5.24,1.08,-12.36,0.12,0.87,0.12,0],[5.54,1.08,-12.36,0.12,0.87,0.12,0],[5.84,1.08,-12.36,0.12,0.87,0.12,0],[6.14,1.08,-12.36,0.12,0.87,0.12,0],[6.44,1.08,-12.36,0.12,0.87,0.12,0],[6.79,1.08,-12.05,0.12,0.87,0.12,0],[6.79,1.08,-11.75,0.12,0.87,0.12,0],[6.79,1.08,-11.45,0.12,0.87,0.12,0],[6.79,1.08,-11.15,0.12,0.87,0.12,0]]
    },
    {
      t: 'portico',
      edge: 4,
      w: 2.7,
      depth: 1.6,
      y: 1.1,
      h: 3.1,
      cols: 2,
      r: 0.15,
      order: 'doric',
      ped: 1,
      steps: 6,
      u: 0.5,
      roofColor: '5f4a41'
    },
    { t: 'door', edge: 4, u: 0.5, y: 1.1, w: 1.5, h: 2.4, lights: [2,2] },
    { t: 'dormers', edge: 2, n: 1, w: 1.5, h: 0.35, in: 1.6, roof: 'round' },
    { t: 'chimneys', at: [[3.2,0.6,12.4,1,0.7],[1.2,2.6,12.4,1,0.7],[-6.2,2.6,11.9,1,0.7]], color: '9a4534', pots: 0 },
    { t: 'flag', at: [-7.2,0,-11.5], h: 12 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

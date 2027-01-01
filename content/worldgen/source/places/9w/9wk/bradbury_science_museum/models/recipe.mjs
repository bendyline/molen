// Bradbury Science Museum: The Bradbury Science Museum in Los Alamos: a brown brick and stucco building whose entrance is a deep red lettered fascia on pairs of square stone piers, beside a tall dark block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bradbury_science_museum',
  title: 'Bradbury Science Museum',
  anchor: [-106.29838453,35.88165036],
  heading: 2.49,
  description: 'The Bradbury Science Museum in Los Alamos: a brown brick and stucco building whose entrance is a deep red lettered fascia on pairs of square stone piers, beside a tall dark block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.88,0.67],[38.08,0.49],[37.83,-22.02],[9.74,-22],[9.69,-23.21],[5.57,-23.03],[5.61,-16.74],[2.21,-16.84],[-2.59,-21.47],[-6.53,-17.67],[-12.61,-23.7],[-36.09,-23.4],[-35.61,-1.39],[-38.4,1.39],[-36.12,3.71],[-35.34,21.61],[-27.25,12.78],[-15.15,23.87]],
      holes: [[[-10.82,-10.46],[-10.81,0.92],[-3.8,0.86],[-3.81,-10.52],[-7.11,-14.01]]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: '8c5a4a', wall2: '6c5650', trim: '9a3a30', roof: '807a72', base: '6a4a40', glass: '2e3a42', door: '262a2e' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 1,
      face: { style: 'modern', bay: 5.5, w: 1.6, h: 0.45 },
      faces: { "17": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, coping: '9a3a30' }
    },
    {
      of: { rect: [1,0.4,5.6,7.4,-48] },
      h: 12,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-25,4,10,10,0] },
      h: 8.4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      y: 0.03,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 17, u: 0.42, w: 19, y: 3.7, h: 2.8, d: 4, color: 'a03c32' },
    { t: 'relief', mass: 0, edge: 17, x: 5.799999999999999, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 6.539999999999999, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 7.279999999999999, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 8.02, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 8.759999999999998, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 9.5, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 10.239999999999998, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 10.979999999999999, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 12.459999999999999, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 13.2, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 13.94, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 14.679999999999998, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 15.419999999999998, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 16.159999999999997, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 17.64, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 18.38, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 19.119999999999997, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 19.86, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'relief', mass: 0, edge: 17, x: 20.6, w: 0.44, y: 4.6, h: 1.05, d: 4.06, color: 'eee8e0' },
    { t: 'box', at: [-9.097,0,22.2442], size: [1.15,3.7,1.15], deg: 48, color: 'a0685a' },
    { t: 'box', at: [-7.830999999999998,0,20.8522], size: [1.15,3.7,1.15], deg: 48, color: 'a0685a' },
    { t: 'box', at: [-0.023999999999999133,0,12.268199999999998], size: [1.15,3.7,1.15], deg: 48, color: 'a0685a' },
    { t: 'box', at: [1.2420000000000027,0,10.876199999999999], size: [1.15,3.7,1.15], deg: 48, color: 'a0685a' },
    { t: 'relief', mass: 0, edge: 17, u: 0.42, w: 9, y: 0, h: 3.3, d: 0.1, color: '2e3a42' },
    { t: 'door', mass: 0, edge: 17, u: 0.42, w: 3, h: 3, color: '262a2e' },
    { t: 'relief', mass: 1, edge: 0, w: 0.9, y: 2, h: 7, d: 0.12, color: '9a3a30' }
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

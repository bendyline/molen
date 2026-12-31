// McGregor Museum: The McGregor Museum in Kimberley, built as the Sanatorium where Rhodes sat out the siege: two storeys of red brick wrapped in white-railed timber verandas, triangular red gables with white barge boards, red roofs and brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcgregor_museum',
  title: 'McGregor Museum',
  anchor: [24.77994622,-28.749477],
  heading: -43.152,
  description: 'The McGregor Museum in Kimberley, built as the Sanatorium where Rhodes sat out the siege: two storeys of red brick wrapped in white-railed timber verandas, triangular red gables with white barge boards, red roofs and brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.53,-10.79],[24.49,-9.5],[27.39,-5.7],[40.33,-17.97],[27.83,-32.2],[22.94,-28.9],[-30.81,-30.12],[-39.87,-23.9],[-40.85,20.02],[-29.16,20.94],[-28.63,31.48],[18.04,31.83]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 5,
  tone: { wall: '97503c', trim: 'ece8de', roof: '8a4438', base: '7a5a4a', glass: '2f3a40', door: '3c2a22' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      grow: -3,
      h: 8.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.3, h: 0.58, frame: 'ece8de', surround: 'lintel' },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [5,7,10,11],
      depth: 2.9,
      h: 4.2,
      floors: 2,
      bay: 3,
      r: 0.1,
      order: 'square',
      rail: true,
      color: 'ece8de',
      roofColor: '8a4438'
    },
    { t: 'gable', mass: 0, edge: 5, u: 0.16, w: 8.4, h: 1.4, rise: 3.4, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 5, u: 0.5, w: 11, h: 1.4, rise: 4.6, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 5, u: 0.84, w: 8.4, h: 1.4, rise: 3.4, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 10, u: 0.25, w: 8, h: 1.4, rise: 3.2, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 10, u: 0.75, w: 8, h: 1.4, rise: 3.2, out: 0.5, window: true },
    { t: 'door', mass: 0, edge: 5, w: 2.6, h: 3.4 },
    {
      t: 'chimneys',
      at: [[-30,-18,14.6,1.3,1,0],[-14,-16,15.6,1.3,1,0],[12,-16,15.6,1.3,1,0],[-28,8,14.6,1.3,1,0],[6,14,15,1.3,1,0],[28,-20,14,1.3,1,0]],
      color: '97503c',
      pots: true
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

// Feodosia Money Museum: Long one-storey house on Kuibysheva Street, mint green with white trim: pedimented windows, a brown arched museum door under an iron canopy, a carriage gate and raised gabled attics above the roofline.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'feodosia_money_museum',
  title: 'Feodosia Money Museum',
  anchor: [35.38009422,45.03004327],
  heading: -4.764,
  description: 'Long one-storey house on Kuibysheva Street, mint green with white trim: pedimented windows, a brown arched museum door under an iron canopy, a carriage gate and raised gabled attics above the roofline.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-25.61,-10.7],[-23.92,-10.77],[-24.36,19.89],[11.82,20.36],[11.82,12.75],[-5.32,12.58],[-5.21,1.16],[-10.72,1.12],[-10.58,-10.73],[26.01,-10.22],[26.17,-19.73],[-25.46,-20.22]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: { wall: 'a5ccb8', trim: 'eeeadf', roof: '8d8b85', base: '8b8a80', glass: '333a40', door: '4a2620' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: {
        bay: 3.4,
        w: 1.3,
        h: 2.5,
        sillAt: 0.22,
        surround: 'flat',
        lights: [2,3],
        frame: '3d2c24',
        glass: '2b3033',
        head: 'flat'
      },
      faces: { "1": 'blank', "11": 'blank' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 1.9,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.9,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 7.9,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 13.9,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 23.2,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 26.2,
      y: 1.2,
      w: 1.3,
      h: 2.5,
      surround: 'pediment',
      lights: [2,3],
      frame: '3d2c24',
      head: 'flat'
    },
    { t: 'door', mass: 0, edge: 1, x: 20.1, y: 0.45, w: 1.5, h: 3.3, head: 'round', color: '4a2620', steps: 3 },
    { t: 'canopy', mass: 0, edge: 1, x: 20.1, y: 3.95, w: 2.4, depth: 0.9, color: '2f5a44' },
    { t: 'door', mass: 0, edge: 1, x: 10.9, y: 0.3, w: 1.4, h: 3, head: 'round', color: '4a2620', steps: 2 },
    { t: 'door', mass: 0, edge: 1, x: 29.2, y: 0.05, w: 2.6, h: 3.9, head: 'round', color: '55483c' },
    { t: 'relief', mass: 0, edge: 1, x: 0.3, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 3.4, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 6.4, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 9.4, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 12.4, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 15.45, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 18.6, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 21.6, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 24.7, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 27.6, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 30.4, y: 0.6, w: 0.42, h: 4.3, d: 0.14, color: 'eeeadf', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 23.2, y: 3.95, w: 1.6, h: 0.55, d: 0.12, color: '2f6a45' },
    { t: 'relief', mass: 0, edge: 1, x: 26.2, y: 3.95, w: 1.6, h: 0.55, d: 0.12, color: '2f6a45' },
    { t: 'window', mass: 0, edge: 11, x: 4.7, y: 1.2, w: 1.3, h: 2.5, surround: 'pediment', lights: [2,3], head: 'flat' },
    { t: 'box', at: [-24.3,5.4,-8.6], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    { t: 'box', at: [-24.3,5.4,-4.199999999999999], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    { t: 'box', at: [-24.3,5.4,0.20000000000000107], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    { t: 'box', at: [-24.3,5.4,4.6], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    { t: 'box', at: [-24.3,5.4,9.000000000000002], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    { t: 'box', at: [-24.3,5.4,13.4], size: [0.6,1.1,0.6], color: 'eeeadf', slot: 'trim' },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 28.3,
      w: 4.6,
      shape: [[0,1],[0.55,0.72],[0.62,0.5],[1,0.45]],
      h: 3.4,
      thick: 0.4,
      holes: [{"x":-0.8,"y":0.4,"w":0.8,"h":1.4,"head":"round"},{"x":0.8,"y":0.4,"w":0.8,"h":1.4,"head":"round"}]
    },
    { t: 'front', mass: 0, edge: 1, x: 3.2, w: 4.2, shape: [[0,1],[0.55,0.7],[0.62,0.5],[1,0.45]], h: 2.6, thick: 0.4 }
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

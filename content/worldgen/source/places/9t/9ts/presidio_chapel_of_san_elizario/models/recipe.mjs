// Presidio Chapel of San Elizario: The Presidio Chapel of San Elizario: a whitewashed adobe church whose front rises into a curving bell gable with hanging bells and a cross, with stepped buttresses, round-headed windows and an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidio_chapel_of_san_elizario',
  title: 'Presidio Chapel of San Elizario',
  anchor: [-106.2728516,31.5848929],
  heading: 328,
  description: 'The Presidio Chapel of San Elizario: a whitewashed adobe church whose front rises into a curving bell gable with hanging bells and a cross, with stepped buttresses, round-headed windows and an arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ecebe6', trim: 'f6f5f0', roof: 'b8b2a6', base: 'c4beb2', glass: '33404a', door: '3a2e26' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,-1.6,19,26,0] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.35 },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 19.3,
      h: 6.2,
      thick: 0.7,
      out: 0.1,
      color: 'ecebe6',
      finial: null,
      shape: [[0,1],[0.1,0.98],[0.18,0.87],[0.22,0.72],[0.23,0.6],[0.3,0.61],[0.34,0.47],[0.44,0.45],[0.47,0.32],[0.6,0.29],[0.64,0.2],[0.82,0.18],[1,0.14]]
    },
    { t: 'box', at: [0,9.4,11.870000000000001], size: [1.9,3.2,0.12], color: '8fb4d8', deg: 0 },
    { t: 'box', at: [0,12.6,11.870000000000001], size: [1.35,0.45,0.12], color: '8fb4d8', deg: 0 },
    { t: 'box', at: [0,11.5,12.02], size: [1.9,0.14,0.14], color: '3a2c20', deg: 0 },
    { t: 'box', at: [0,9.9,12.02], size: [1.9,0.14,0.14], color: '3a2c20', deg: 0 },
    {
      t: 'turned',
      at: [0,12.1],
      slot: 'trim',
      color: '33302c',
      layers: [[11.9,0.41250000000000003],[12.120000000000001,0.30250000000000005],[12.505,0.11000000000000001]]
    },
    {
      t: 'turned',
      at: [-0.4,12.1],
      slot: 'trim',
      color: '33302c',
      layers: [[10.3,0.48750000000000004],[10.56,0.35750000000000004],[11.015,0.13]]
    },
    {
      t: 'turned',
      at: [0.45,12.1],
      slot: 'trim',
      color: '33302c',
      layers: [[10.5,0.41250000000000003],[10.72,0.30250000000000005],[11.105,0.11000000000000001]]
    },
    {
      t: 'rods',
      color: '2a2622',
      lines: [
        [[0,14.2,11.6],[0,16,11.6],0.09],
        [[-0.55,15.4,11.6],[0.55,15.4,11.6],0.09],
        [[0,6.9,11.9],[0,7.9,11.9],0.06],
        [[-0.3,7.6,11.9],[0.3,7.6,11.9],0.06]
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, y: 4.9, w: 1, h: 1.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 3.7, y: 3.2, w: 0.9, h: 2.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 15.3, y: 3.2, w: 0.9, h: 2.7, head: 'round' },
    { t: 'prism', of: { rect: [-8.7,11.950000000000001,1.5,1.1,0] }, y: 0, h: 4.4, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [-8.7,11.76,1.3,0.72,0] }, y: 4.4, h: 1.5, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [-8.7,11.6,1.1,0.4,0] }, y: 5.9, h: 1.3, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [-3,11.950000000000001,1.5,1.1,0] }, y: 0, h: 4.4, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [-3,11.76,1.3,0.72,0] }, y: 4.4, h: 1.5, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [-3,11.6,1.1,0.4,0] }, y: 5.9, h: 1.3, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [3,11.950000000000001,1.5,1.1,0] }, y: 0, h: 4.4, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [3,11.76,1.3,0.72,0] }, y: 4.4, h: 1.5, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [3,11.6,1.1,0.4,0] }, y: 5.9, h: 1.3, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [8.7,11.950000000000001,1.5,1.1,0] }, y: 0, h: 4.4, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [8.7,11.76,1.3,0.72,0] }, y: 4.4, h: 1.5, color: 'ecebe6', slot: 'wall' },
    { t: 'prism', of: { rect: [8.7,11.6,1.1,0.4,0] }, y: 5.9, h: 1.3, color: 'ecebe6', slot: 'wall' },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 1.2, d: 1, h: 6.4 },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 9, h: 0.5, out: 2.6 },
    {
      t: 'wall',
      path: [[-6,12.6],[-5.699999999999999,14.8],[-7.800000000000001,15.8],[-9.600000000000001,15.8]],
      h: [1.6,0.9,0.9,0.9],
      thick: 0.5,
      color: 'ecebe6'
    },
    {
      t: 'wall',
      path: [[6,12.6],[5.699999999999999,14.8],[7.800000000000001,15.8],[9.600000000000001,15.8]],
      h: [1.6,0.9,0.9,0.9],
      thick: 0.5,
      color: 'ecebe6'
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

// Yellowstone Art Museum: The art museum in the old Yellowstone County jail: a tan brick block with rows of windows under a red tile hip roof, a tall plain gallery block and a dark steel and glass entrance pavilion between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yellowstone_art_museum',
  title: 'Yellowstone Art Museum',
  anchor: [-108.50707919,45.78583213],
  heading: 56.31,
  description: 'The art museum in the old Yellowstone County jail: a tan brick block with rows of windows under a red tile hip roof, a tall plain gallery block and a dark steel and glass entrance pavilion between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'bf9a70', wall2: 'a88a66', trim: 'd8cdb6', roof: 'b0583c', base: '98846a', glass: '2c3a40', door: '3a332c' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [23.2,5.4,15.6,30,0] },
      h: 10.4,
      floors: [3.8,3.4,3.2],
      face: { bay: 3.2, w: 1.2, h: 0.55, lights: [2,2], surround: 'lintel', trim: 'd8cdb6' },
      base: { h: 1.3, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    },
    {
      of: { rect: [-23,-1,15.5,38,0] },
      h: 11.6,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.5, dir: 90, gableColor: 'a88a66' }
    },
    {
      of: { rect: [0.2,-7.5,31.6,23,0] },
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [0.2,11,30.6,14,0] },
      h: 7.6,
      floors: [4.4,3.2],
      color: '34383a',
      face: { style: 'curtain', bay: 2.4, frame: '2a2e30', glass: '31454c' },
      cornice: 'band',
      corniceColor: '2a2e30',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'canopy', mass: 3, edge: 0, w: 30, depth: 2.2, y: 4.2, thick: 0.5, color: '2a2e30' },
    { t: 'box', at: [-13.8,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [-9.8,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [-5.800000000000001,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [-1.8000000000000007,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [2.1999999999999993,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [6.199999999999999,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [10.2,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [14.2,0,20], size: [0.28,4.2,0.28], color: '2a2e30', deg: 0 },
    { t: 'box', at: [0.2,7.9,18.1], size: [13,1.3,0.25], color: '23282a', deg: 0 },
    { t: 'box', at: [-4.8,8.2,18.28], size: [1,0.8,0.12], color: '6fae4a', deg: 0 },
    { t: 'box', at: [1.4,8.3,18.28], size: [9,0.55,0.12], color: 'e8e8e4', deg: 0 },
    { t: 'door', mass: 3, edge: 0, w: 3.4, h: 3.2, color: '222628' },
    { t: 'steps', mass: 3, edge: 0, w: 9, h: 0.9, out: 3, n: 5 },
    { t: 'box', at: [-23,3.5,18.15], size: [6,6.6,0.25], color: 'c9b597', deg: 0 },
    { t: 'chimneys', at: [[10,-10,14.6,1.6,1.6,0]] }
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

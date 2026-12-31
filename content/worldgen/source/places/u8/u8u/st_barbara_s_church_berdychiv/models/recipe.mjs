// St. Barbara's Church, Berdychiv: St Barbara’s Church in Berdychiv: pale rose stucco framed by white pilasters and cornices, a tall pedimented front with an arched niche and balcony over the door, lower side aisles and a small onion-capped turret on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_barbara_s_church_berdychiv',
  title: 'St. Barbara\'s Church, Berdychiv',
  anchor: [28.58850888,49.89326984],
  heading: 25.20112365,
  description: 'St Barbara’s Church in Berdychiv: pale rose stucco framed by white pilasters and cornices, a tall pedimented front with an arched niche and balcony over the door, lower side aisles and a small onion-capped turret on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'dcb0a8', trim: 'f4efe6', roof: '7c8a86', base: 'b4928a', glass: '3a4248', door: '5a3826', wall2: 'c8ccc8' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco', wall2: 'metal_painted' },
  masses: [
    {
      of: { rect: [0,-2,13,28,0] },
      h: 12.6,
      floors: [7,5.6],
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.5, rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      pilasters: { bay: 4.6, w: 0.6, d: 0.18, color: 'f4efe6' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-7.9,-3,3.4,26,0] },
      h: 6.6,
      floors: 1,
      y: 0.02,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55 },
      pilasters: { bay: 4.6, w: 0.55, d: 0.18, color: 'f4efe6' },
      cornice: 'classical',
      roof: { type: 'shed', pitch: 20, down: 180 }
    },
    {
      of: { rect: [7.9,-3,3.4,26,0] },
      h: 6.6,
      floors: 1,
      y: 0.02,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55 },
      pilasters: { bay: 4.6, w: 0.55, d: 0.18, color: 'f4efe6' },
      cornice: 'classical',
      roof: { type: 'shed', pitch: 20, down: 0 }
    },
    {
      of: { rect: [0,14,13.6,4.4,0] },
      h: 13.4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      quoins: 'f4efe6',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'gable', pitch: 27, dir: 90, verge: 'coped', over: 0.4 }
    },
    {
      of: { rect: [-7.9,12.6,4,6,0] },
      h: 8,
      floors: 1,
      y: 0.02,
      face: { style: 'palazzo', bay: 4, w: 1.1, h: 0.3, sillAt: 0.4 },
      quoins: 'f4efe6',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [7.9,12.6,4,6,0] },
      h: 8,
      floors: 1,
      y: 0.02,
      face: { style: 'palazzo', bay: 4, w: 1.1, h: 0.3, sillAt: 0.4 },
      quoins: 'f4efe6',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    { t: 'relief', mass: 3, edge: 0, x: 0.8999999999999995, y: 0.8, w: 0.75, h: 11.9, d: 0.3, slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 2.3, y: 0.8, w: 0.75, h: 11.9, d: 0.3, slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 11.3, y: 0.8, w: 0.75, h: 11.9, d: 0.3, slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 12.7, y: 0.8, w: 0.75, h: 11.9, d: 0.3, slot: 'trim' },
    { t: 'window', mass: 3, edge: 0, y: 5.9, w: 3, h: 5.6, head: 'round', surround: 'arch', trim: 'f4efe6' },
    { t: 'balcony', mass: 3, edge: 0, y: 5.5, w: 4.6, depth: 1 },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 4, surround: 'pediment', steps: 3 },
    { t: 'finial', at: [0,16], y: 17, h: 2.8, kind: 'cross' },
    { t: 'turned', at: [0,-9], n: 8, layers: [[14.4,1.6],[18,1.6],[18.2,1.9],[18.4,1.55]], color: 'eee8e0' },
    { t: 'box', at: [0,15.4,-7.42], size: [0.6,1.8,0.12], slot: 'glass' },
    { t: 'box', at: [1.58,15.4,-9], size: [0.12,1.8,0.6], slot: 'glass' },
    { t: 'box', at: [0,15.4,-10.58], size: [0.6,1.8,0.12], slot: 'glass' },
    { t: 'box', at: [-1.58,15.4,-9], size: [0.12,1.8,0.6], slot: 'glass' },
    {
      t: 'turned',
      at: [0,-9],
      n: 8,
      layers: [[18.4,1.5],[18.9,1.8],[19.6,1.5],[20.4,0.5],[21,0.18],[21.5,0.15]],
      color: 'a9b4b4'
    },
    { t: 'finial', at: [0,-9], y: 21.4, h: 1.5, kind: 'cross' }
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

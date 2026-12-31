// Hidimba Devi Temple: Wooden temple of 1553 with four roofs, one above the other: three square roofs of long cedar planks that become smaller upward and a metal cone on top. The walls are timber beams with whitewashed stone between them, and the carved front has an open porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hidimba_devi_temple',
  title: 'Hidimba Devi Temple',
  anchor: [77.18083989,32.24844322],
  heading: 71.56505118,
  description: 'Wooden temple of 1553 with four roofs, one above the other: three square roofs of long cedar planks that become smaller upward and a metal cone on top. The walls are timber beams with whitewashed stone between them, and the carved front has an open porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 3.2,
  tone: {
    wall: 'd3ccc0',
    wall2: '6b4e36',
    roof: 'a3937d',
    roof2: '8d9196',
    trim: '75583f',
    base: '8c8579',
    glass: '2a211b',
    door: '5b3c28'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'wood_vertical',
    roof: 'wood_vertical',
    roof2: 'metal_painted',
    trim: 'wood_painted_lap',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [-0.4,-1,15.4,15,-3.7] },
      h: 0.75,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0, color: '9a9286' }
    },
    {
      of: { rect: [0,0.75,8.5,6.4,-3.7] },
      y: 0.75,
      h: 3.05,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0.1,12.3,11.4,-3.7] },
      y: 3.42,
      h: 0.14,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 33, over: 0.06, top: 5.75, slot: 'roof' }
    },
    {
      of: { rect: [0,0.1,6.5,5.7,-3.7] },
      y: 5.1,
      h: 0.85,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0.1,9.2,8.4,-3.7] },
      y: 5.85,
      h: 0.14,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 38, over: 0.06, top: 8.35, slot: 'roof' }
    },
    {
      of: { rect: [0,0.1,3.7,3.3,-3.7] },
      y: 7.6,
      h: 0.95,
      slot: 'wall2',
      face: { style: 'shoji', bay: 0.95, w: 0.72, h: 0.6, sillAt: 0.2, lights: [1,1], glass: '241b15' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0.1,5.3,4.9,-3.7] },
      y: 8.5,
      h: 0.13,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.05, top: 9.75, slot: 'roof2', color: '9da1a5' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0.1],
      slot: 'roof2',
      color: '9da1a5',
      layers: [[9.35,1.05],[9.8,1.2],[10.35,0.72],[11.05,0.27],[11.7,0.04]]
    },
    {
      t: 'turned',
      at: [0,0.1],
      near: 2,
      slot: 'trim',
      color: 'b08d3c',
      layers: [[11.5,0.1],[11.62,0.2],[11.8,0.24],[11.95,0.1],[12.05,0.16],[12.18,0.06],[12.5,0.02]]
    },
    { t: 'bands', mass: 1, edges: [0,1,2,3], ys: [0.75,1.45,2.15,2.75], h: 0.17, out: 0.06, color: '75583f' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '6b4e36',
      at: [[-3.63,0.78,-3.0965000000000003,0.26,2.75,0.26,-3.7],[-1.08,0.78,-3.26225,0.26,2.75,0.26,-3.7],[1.62,0.78,-3.4377500000000003,0.26,2.75,0.26,-3.7],[4.17,0.78,-3.6035,0.26,2.75,0.26,-3.7]]
    },
    { t: 'boxes', near: 1, slot: 'trim', color: '6b4e36', at: [] },
    { t: 'relief', mass: 1, edge: 2, near: 1, slot: 'wall2', color: '5f4430', w: 7.6, y: 0.1, h: 2.85, d: 0.1 },
    { t: 'door', mass: 1, edge: 2, y: 0, w: 1.05, h: 1.65, steps: 0, hood: false, color: '3b281b' },
    { t: 'relief', mass: 1, edge: 2, near: 2, slot: 'trim', color: '80603f', w: 2.2, y: 1.95, h: 0.22, d: 0.2 },
    { t: 'relief', mass: 1, edge: 2, near: 2, x: 3.25, slot: 'trim', color: '80603f', w: 0.24, y: 0.05, h: 2.1, d: 0.18 },
    { t: 'relief', mass: 1, edge: 2, near: 2, x: 5.25, slot: 'trim', color: '80603f', w: 0.24, y: 0.05, h: 2.1, d: 0.18 },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      near: 1,
      x: 1.6,
      y: 1,
      w: 1.1,
      h: 1.2,
      head: 'flat',
      lights: [3,3],
      glass: '2a1d15',
      frame: '80603f'
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      near: 1,
      x: 6.9,
      y: 1,
      w: 1.1,
      h: 1.2,
      head: 'flat',
      lights: [3,3],
      glass: '2a1d15',
      frame: '80603f'
    },
    { t: 'relief', mass: 1, edge: 1, near: 1, x: 4.75, slot: 'wall2', color: '6b4e36', w: 2.7, y: 0.3, h: 2.45, d: 0.09 },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      near: 1,
      x: 4.75,
      y: 1,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      lights: [3,3],
      glass: '2a1d15',
      frame: '80603f'
    },
    { t: 'relief', mass: 1, edge: 3, near: 1, x: 1.65, slot: 'wall2', color: '6b4e36', w: 2.7, y: 0.3, h: 2.45, d: 0.09 },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      near: 1,
      x: 1.65,
      y: 1,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      lights: [3,3],
      glass: '2a1d15',
      frame: '80603f'
    },
    { t: 'steps', mass: 0, edge: 2, w: 6.4, n: 13, h: 0.75, rise: 0.26, out: 0.35, color: '9a9286' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

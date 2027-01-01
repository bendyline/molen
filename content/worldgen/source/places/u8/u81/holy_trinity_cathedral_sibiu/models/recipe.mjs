// Holy Trinity Cathedral, Sibiu: Holy Trinity Cathedral in Sibiu: a Byzantine-style church striped in buff and red, a broad ribbed grey-green dome on an arcaded drum, half domes over rounded apses, and two tall front towers with dark curved caps framing a great arched window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_cathedral_sibiu',
  title: 'Holy Trinity Cathedral, Sibiu',
  anchor: [24.1481613,45.7945539],
  heading: 138,
  description: 'Holy Trinity Cathedral in Sibiu: a Byzantine-style church striped in buff and red, a broad ribbed grey-green dome on an arcaded drum, half domes over rounded apses, and two tall front towers with dark curved caps framing a great arched window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c79a68', trim: 'd6bd90', roof: '56615e', base: '8d7d66', glass: '2b3038', door: '4a3222', gold: 'd2aa45' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-3,21,19,0] },
      h: 15,
      floors: [8,7],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.3, surround: 'arch', trim: 'd6bd90' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { rect: [0,12.6,16,13,0] },
      h: 14,
      floors: [8,6],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.3, surround: 'arch', trim: 'd6bd90' },
      cornice: 'corbel',
      roof: { type: 'barrel', dir: 90, rise: 3.6 }
    },
    {
      of: { apse: [0,-13,7.6,270,7,0.3] },
      h: 13,
      floors: [6.5,6.5],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.3, surround: 'arch', trim: 'd6bd90' },
      cornice: 'corbel',
      roof: { type: 'dome', rise: 4.56, color: '56615e' }
    },
    {
      of: { apse: [10.2,-3,5.2,0,7,0.3] },
      h: 11,
      floors: [5.5,5.5],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.3, surround: 'arch', trim: 'd6bd90' },
      cornice: 'corbel',
      roof: { type: 'dome', rise: 3.12, color: '56615e' }
    },
    {
      of: { apse: [-10.2,-3,5.2,180,7,0.3] },
      h: 11,
      floors: [5.5,5.5],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, sillAt: 0.3, surround: 'arch', trim: 'd6bd90' },
      cornice: 'corbel',
      roof: { type: 'dome', rise: 3.12, color: '56615e' }
    },
    {
      of: { rect: [-9.4,20.6,6.8,7,0] },
      h: 29,
      floors: [8,7,7,7],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.3,
        h: 0.45,
        sillAt: 0.3,
        surround: 'arch',
        trim: 'd6bd90',
        n: 1,
        rows: { "3": { style: 'arched', n: 2, w: 1.3, h: 0.68, surround: 'arch', trim: 'd6bd90', glass: '222428' } }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [9.4,20.6,6.8,7,0] },
      h: 29,
      floors: [8,7,7,7],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.3,
        h: 0.45,
        sillAt: 0.3,
        surround: 'arch',
        trim: 'd6bd90',
        n: 1,
        rows: { "3": { style: 'arched', n: 2, w: 1.3, h: 0.68, surround: 'arch', trim: 'd6bd90', glass: '222428' } }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,19.8,12,3,0] },
      h: 14,
      floors: [7,7],
      face: 'blank',
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.6,4.2,6.800000000000001,9.4,12], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    { t: 'bands', mass: 1, ys: [1.6,4.2,6.800000000000001,9.4], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    { t: 'bands', mass: 2, ys: [1.6,4.2,6.800000000000001,9.4], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    { t: 'bands', mass: 3, ys: [1.6,4.2,6.800000000000001], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    { t: 'bands', mass: 4, ys: [1.6,4.2,6.800000000000001], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    {
      t: 'bands',
      mass: 5,
      ys: [1.6,4.2,6.800000000000001,9.4,12,14.6,17.200000000000003,19.8,22.400000000000002,25.000000000000004],
      h: 0.8,
      out: 0.04,
      color: '9c523a',
      near: 1
    },
    {
      t: 'bands',
      mass: 6,
      ys: [1.6,4.2,6.800000000000001,9.4,12,14.6,17.200000000000003,19.8,22.400000000000002,25.000000000000004],
      h: 0.8,
      out: 0.04,
      color: '9c523a',
      near: 1
    },
    { t: 'bands', mass: 7, ys: [1.6,4.2,6.800000000000001,9.4], h: 0.8, out: 0.04, color: '9c523a', near: 1 },
    { t: 'front', mass: 7, edge: 0, shape: 'arch', h: 6, w: 12, thick: 0.8, finial: 'cross', finialH: 2 },
    { t: 'window', mass: 7, edge: 0, y: 8.4, w: 7.6, h: 7.4, head: 'round' },
    { t: 'door', mass: 7, edge: 0, w: 3, h: 5.4, head: 'round', surround: 'arch' },
    {
      t: 'dome',
      at: [0,-3],
      y: 15.5,
      r: 9.2,
      drum: 7,
      rise: 8.6,
      shape: 'dome',
      n: 'round',
      wins: 20,
      columns: 20,
      ribs: 24,
      ribColor: '6c7774',
      dome: '56615e',
      roofSlot: 'roof',
      lantern: 2.6,
      lanternR: 1.3,
      finial: 'cross',
      finialH: 2.4
    },
    {
      near: 1,
      t: 'dome',
      at: [-9.4,-12],
      y: 13,
      r: 2.3,
      drum: 0.3,
      rise: 1.518,
      shape: 'dome',
      n: 'round',
      wins: 0,
      ribs: 12,
      dome: '56615e',
      roofSlot: 'roof',
      finialH: 0.9
    },
    {
      near: 1,
      t: 'dome',
      at: [9.4,-12],
      y: 13,
      r: 2.3,
      drum: 0.3,
      rise: 1.518,
      shape: 'dome',
      n: 'round',
      wins: 0,
      ribs: 12,
      dome: '56615e',
      roofSlot: 'roof',
      finialH: 0.9
    },
    { t: 'turned', at: [-9.4,20.6], slot: 'wall', color: 'c79a68', n: 8, deg: 22.5, layers: [[29,3.3],[33.6,3.2]] },
    {
      near: 1,
      t: 'turned',
      at: [-9.4,20.6],
      slot: 'wall',
      color: '9c523a',
      n: 8,
      deg: 22.5,
      layers: [[31,3.33],[31.4,3.32]]
    },
    {
      t: 'turned',
      at: [-9.4,20.6],
      slot: 'roof',
      color: '3c3f44',
      n: 8,
      deg: 22.5,
      layers: [[33.6,3.8],[35.4,3.3],[37.8,1],[40,1.1],[41,1.4],[43.4,0.1]]
    },
    { near: 1, t: 'finial', at: [-9.4,20.6], y: 43.4, h: 2.4, kind: 'cross' },
    { t: 'turned', at: [9.4,20.6], slot: 'wall', color: 'c79a68', n: 8, deg: 22.5, layers: [[29,3.3],[33.6,3.2]] },
    {
      near: 1,
      t: 'turned',
      at: [9.4,20.6],
      slot: 'wall',
      color: '9c523a',
      n: 8,
      deg: 22.5,
      layers: [[31,3.33],[31.4,3.32]]
    },
    {
      t: 'turned',
      at: [9.4,20.6],
      slot: 'roof',
      color: '3c3f44',
      n: 8,
      deg: 22.5,
      layers: [[33.6,3.8],[35.4,3.3],[37.8,1],[40,1.1],[41,1.4],[43.4,0.1]]
    },
    { near: 1, t: 'finial', at: [9.4,20.6], y: 43.4, h: 2.4, kind: 'cross' }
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

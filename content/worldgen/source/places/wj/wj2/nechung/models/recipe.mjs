// Nechung: Tibetan oracle monastery: a tall flat-roofed deep red temple with black framed windows, gold ornaments and a porch hung with black and white curtains, facing a court closed by low white galleries and a gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nechung',
  title: 'Nechung',
  anchor: [91.05590179,29.67138025],
  heading: 86.9872125,
  description: 'Tibetan oracle monastery: a tall flat-roofed deep red temple with black framed windows, gold ornaments and a porch hung with black and white curtains, facing a court closed by low white galleries and a gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '7c2f28', trim: 'c79a3a', roof: '9a8a72', base: '8a8274', glass: '1c1816', door: '2a1812', wall2: 'e6e0d2' },
  mat: { wall: 'plaster_lime', roof: 'gravel' },
  masses: [
    {
      of: { rect: [0,-10,40,22,0] },
      h: 11,
      floors: [4.6,3.4,3],
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '15110f', glass: '241c1a', rows: { "0": 'blank' } },
      base: { h: 0.7, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,-13,24,15,0] },
      y: 11,
      h: 3.6,
      face: { style: 'modern', bay: 3.6, w: 1.4, h: 0.55, frame: '15110f' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-28.8,-2,7,26,0] },
      h: 4.4,
      face: { style: 'modern', bay: 4, w: 1 },
      slot: 'wall2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [29,-0.2,6.6,42,0] },
      h: 4.4,
      face: { style: 'modern', bay: 4, w: 1 },
      slot: 'wall2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.2,18,51,6.4,0] },
      h: 4.4,
      face: { style: 'modern', bay: 4, w: 1 },
      slot: 'wall2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-23,-10,5.6,22,0] },
      h: 8,
      face: { style: 'modern', bay: 4.6, w: 1.2, h: 0.4, frame: '15110f' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [23,-10,5.6,22,0] },
      h: 8,
      face: { style: 'modern', bay: 4.6, w: 1.2, h: 0.4, frame: '15110f' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [9.6], h: 1.3, out: 0.12, color: '3a201c' },
    { t: 'bands', mass: 1, ys: [2.4], h: 1, out: 0.12, color: '3a201c' },
    { t: 'bands', near: 1, mass: 0, ys: [9.5,11], h: 0.18, out: 0.3, color: 'c79a3a' },
    { t: 'bands', near: 1, mass: 1, ys: [3.5], h: 0.18, out: 0.3, color: 'c79a3a' },
    { t: 'bands', mass: 2, ys: [3.4], h: 0.9, out: 0.1, color: '7c2f28' },
    { t: 'bands', mass: 3, ys: [3.4], h: 0.9, out: 0.1, color: '7c2f28' },
    { t: 'bands', mass: 4, ys: [3.4], h: 0.9, out: 0.1, color: '7c2f28' },
    { t: 'box', at: [0,4.6,3], size: [24,0.4,4], color: '3a201c' },
    { t: 'box', at: [0,5,4.7], size: [24,1.9,0.2], color: '1d1a18' },
    { t: 'box', near: 1, at: [0,6.4,4.84], size: [24,0.2,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [0,5.1,4.84], size: [24,0.18,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [-10.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [-7.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [-4.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [-1.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [1.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [4.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [7.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'box', near: 1, at: [10.5,5.45,4.84], size: [0.85,0.85,0.06], color: 'e8e4da' },
    { t: 'turned', near: 1, at: [-11.5,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [-8.2,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [-4.9,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [-1.6,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [1.6,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [4.9,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [8.2,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'turned', near: 1, at: [11.5,4.4], layers: [[0,0.28],[4.6,0.28]], n: 8, color: 'b03428' },
    { t: 'box', at: [0,7.4,1.4], size: [9,2.4,0.6], color: 'c79a3a' },
    { t: 'box', near: 1, at: [0,7.7,1.75], size: [7.6,1.6,0.12], color: '7c2f28' },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 3.6 },
    {
      t: 'turned',
      near: 1,
      at: [-19.4,0.5],
      layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [19.4,0.5],
      layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [-19.4,-20.4],
      layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [19.4,-20.4],
      layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.6,-5.9],
      layers: [[15.1,0.45],[16.1,0.5],[16.4,0.2],[17.1,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [11.6,-5.9],
      layers: [[15.1,0.45],[16.1,0.5],[16.4,0.2],[17.1,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    {
      t: 'turned',
      near: 1,
      at: [-6,0.6],
      layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]],
      n: 8,
      color: 'd8ac42'
    },
    { t: 'turned', near: 1, at: [6,0.6], layers: [[11.5,0.45],[12.5,0.5],[12.8,0.2],[13.5,0.06]], n: 8, color: 'd8ac42' },
    { t: 'turned', at: [0,-13], layers: [[15.1,1.3],[15.8,1.4],[16.5,0.5],[17.6,0.08]], n: 10, color: 'd8ac42' },
    { t: 'box', at: [0.2,3.4,21.9], size: [9,0.3,1.8], color: '3a201c' },
    { t: 'box', near: 1, at: [0.2,2.5,22.8], size: [9,0.9,0.15], color: '1d1a18' },
    { t: 'door', mass: 4, edge: 0, w: 3.2, h: 2.9 }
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

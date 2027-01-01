// Perm Opera and Ballet Theatre: The Perm Opera and Ballet Theatre: a pale grey and white classical house whose front has a tall projecting portico of giant white columns over the entrance balcony, a pediment with a gilded emblem and crest, and lower wings with tall arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'perm_opera_and_ballet_theatre',
  title: 'Perm Opera and Ballet Theatre',
  anchor: [56.2458525,58.0159806],
  heading: 151.821,
  description: 'The Perm Opera and Ballet Theatre: a pale grey and white classical house whose front has a tall projecting portico of giant white columns over the entrance balcony, a pediment with a gilded emblem and crest, and lower wings with tall arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'd8d8d4', trim: 'eeeee8', roof: '8c9296', base: '8e8c88', glass: '33404a', door: '4a3428', gold: 'c9a03a' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0.3999999999999986,-21.3,42,18.6,0] },
      h: 17,
      floors: [4.6,8,4.4],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.6,
        lights: [2,4],
        frame: 'eeeee8',
        surround: 'arch',
        trim: 'eeeee8',
        rows: { "0": { style: 'georgian', w: 1.3, h: 0.5 }, "1": { h: 0.72 }, "2": { style: 'georgian', w: 1.2, h: 0.5 } }
      },
      base: { h: 0.8, out: 0.12, color: '8e8c88' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0.09999999999999964,10.600000000000001,41.8,45.2,0] },
      y: 0.02,
      h: 15.5,
      floors: 3,
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.6, lights: [2,4], frame: 'eeeee8', surround: 'arch', trim: 'eeeee8' },
      faces: { "2": 'blank' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { rect: [-0.04999999999999982,9.3,24.9,19.4,0] },
      y: 15,
      h: 9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.4, gableColor: 'd8d8d4' }
    },
    {
      of: { rect: [0.5,-30.7,21.4,5.399999999999999,0] },
      y: 0.04,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b4b6b8',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.5,-27.6,21.4,7.199999999999999,0] },
      y: 4.4,
      h: 13.4,
      floors: [8.6,4.8],
      face: 'blank',
      faces: {
        "2": {
          style: 'arched',
          bay: 4.2,
          w: 1.6,
          h: 0.6,
          lights: [2,4],
          frame: 'eeeee8',
          surround: 'arch',
          trim: 'eeeee8',
          n: 5,
          rows: { "1": { style: 'georgian', w: 1.3, h: 0.5 } }
        }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.2, gableColor: 'd8d8d4' }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-9,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [-9,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [-7.5,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [-7.5,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [-3.4,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [-3.4,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [-1.9,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [-1.9,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [2.9,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [2.9,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [4.4,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [4.4,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [8.5,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [8.5,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [10,-32.9],
      color: 'eeeee8',
      layers: [[4.4,0.625],[4.8500000000000005,0.55],[4.9,0.5],[15,0.425]]
    },
    { t: 'turned', near: 1, at: [10,-32.9], color: 'eeeee8', layers: [[15,0.425],[15.7,0.675],[16,0.725]] },
    { t: 'box', at: [0.5,16,-32.3], size: [21.6,1.8,2.2], color: 'eeeee8' },
    { t: 'front', mass: 4, edge: 2, shape: 'triangle', w: 22.6, h: 5.2, thick: 1, out: 2 },
    { t: 'sheet', slot: 'metal', color: 'c9a03a', faces: [[[-3.6,18.5,-34.35],[4.6,18.5,-34.35],[0.5,20.6,-34.35]]] },
    { t: 'finial', at: [0.5,-33.4], y: 22.6, h: 1.8, kind: 'spire', color: 'c9a03a' },
    { t: 'balustrade', mass: 3, edges: [1,2,3], kind: 'stone', y: 4.45, d: -0.2 },
    { t: 'door', mass: 3, edge: 2, x: 17.6, w: 2, h: 3.3, lights: [2,2] },
    { t: 'door', mass: 3, edge: 2, x: 14.1, w: 2, h: 3.3, lights: [2,2] },
    { t: 'door', mass: 3, edge: 2, x: 10.7, w: 2, h: 3.3, lights: [2,2] },
    { t: 'door', mass: 3, edge: 2, x: 7.299999999999999, w: 2, h: 3.3, lights: [2,2] },
    { t: 'door', mass: 3, edge: 2, x: 3.799999999999999, w: 2, h: 3.3, lights: [2,2] },
    { t: 'box', at: [0.5,7,-31.55], size: [3.6,7.4,0.12], color: 'a84436' },
    { t: 'sign', at: [0.5,-31.7], deg: 180, y: 9.4, h: 0.7, text: 'OPERA\nBALLET', color: 'f2ece0', w: 3 }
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

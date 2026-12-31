// Hamm (Westfalen) Hauptbahnhof: Hamm central station: the reception building of 1920. A high entrance hall with red walls, white pilasters and a row of eight round-arched windows under a huge dark hipped roof carries a clock with stone figures; lower red wings with white window frames run along the tracks on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hamm_westfalen_hauptbahnhof',
  title: 'Hamm (Westfalen) Hauptbahnhof',
  anchor: [7.80876359,51.67823712],
  heading: -102,
  description: 'Hamm central station: the reception building of 1920. A high entrance hall with red walls, white pilasters and a row of eight round-arched windows under a huge dark hipped roof carries a clock with stone figures; lower red wings with white window frames run along the tracks on both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'e7e4da',
    wall2: 'a6443a',
    trim: 'e7e4da',
    base: 'bdb8ab',
    roof: '4a4b50',
    roof2: '8f8d86',
    glass: '4b5760',
    door: '4a4640',
    gold: 'b99b55'
  },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stone_limestone', base: 'stone_ashlar', roof: 'slate', roof2: 'membrane' },
  masses: [
    {
      of: { ring: [[-3.7,32.5],[27.9,32.45],[27.9,11],[-3.8,11]] },
      h: 14.6,
      floors: [4.2,10.4],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 3.6249999999999996,
        w: 2.3,
        h: 0.62,
        sillAt: 0.05,
        edge: 1.3,
        lights: [3,5],
        surround: 'arch',
        trim: 'e7e4da',
        frame: 'e6e4da',
        glass: '55636c',
        rows: { "0": 'blank' }
      },
      pilasters: { bay: 3.6249999999999996, w: 0.95, d: 0.35, y: 4.4, under: 1.9, color: 'e7e4da', caps: true },
      base: false,
      cornice: 'classical',
      corniceScale: 1.35,
      corniceColor: 'e7e4da',
      roof: { type: 'hip', pitch: 47, top: 9.6, over: 0.6 }
    },
    {
      of: { ring: [[-4,33.6],[28.2,33.6],[28.2,31],[-4,31]] },
      h: 4.6,
      floors: 1,
      face: { style: 'classical', bay: 3.5, w: 2.1, h: 0.56, lights: [3,2], surround: 'none' },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-3.7,32.5],[27.9,32.45],[27.9,11],[-3.8,11]] },
      grow: 0.14,
      y: 12.75,
      h: 1.75,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-24.7,28.8],[-3,28.7],[-3,14.6],[-25,14.6]] },
      h: 8.6,
      floors: [4.6,4],
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { ring: [[27,29.6],[48.2,28.8],[49,14.6],[27,14.6]] },
      h: 8.6,
      floors: [4.6,4],
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { ring: [[-46.5,25.5],[-35.5,25.4],[-35.4,31.08],[-24.6,31.09],[-24.2,6],[-46.5,6]] },
      h: 9.6,
      floors: [4.6,4],
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: { ring: [[-51.3,17.5],[-45,17.4],[-45,-1.07],[-51.3,-1.07]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { ring: [[48.27,30.12],[59.1,29.96],[59.18,14.4],[48.17,14.5]] },
      h: 9.6,
      floors: [4.6,4],
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: { ring: [[59.1,23.35],[71.53,23.14],[71.34,7.9],[61.69,7.9],[61.69,15.1],[59,15.2]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { ring: [[-24.8,14.8],[-0.9,14.8],[-0.94,-4.57],[-24.8,-4.53]] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    },
    {
      of: { ring: [[-0.9,11.4],[12.8,11.4],[12.7,-1.1],[-0.9,-1.1]] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    },
    {
      of: { ring: [[12.6,14.8],[48.2,14.8],[48.2,7.9],[12.6,7.4]] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.9, h: 0.56, lights: [3,3], surround: 'flat', trim: 'e7e4da', frame: 'eeeade' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      base: { h: 0.8, color: 'bdb8ab' },
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    },
    {
      of: { ring: [[36,8.2],[71.9,8],[71.8,-1.4],[36,-1.1]] },
      near: 1,
      h: 4.2,
      floors: 1,
      slot: 'wall',
      face: 'ribbon',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'rose', mass: 0, edge: 0, x: 3.11, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 6.74, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 10.36, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 13.99, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 17.61, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 21.24, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 24.86, y: 12, r: 0.55, petals: 0, near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 28.49, y: 12, r: 0.55, petals: 0, near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'dcd7ca',
      at: [[12.1,14.7,32.6,5.4,1.3,0.8,0],[12.1,16,32.5,3,2.9,0.9,0],[12.1,18.9,32.5,2,0.5,0.9,0]]
    },
    { t: 'rods', near: 1, slot: 'trim', color: 'f3f1e8', lines: [[[12.1,17.5,32.9],[12.1,17.5,33.12],1.1]] },
    { t: 'statue', at: [10,32.6], y: 16, h: 2.3, pedestal: [0.6,0], color: 'dcd7ca', near: 1 },
    { t: 'statue', at: [14.2,32.6], y: 16, h: 2.3, pedestal: [0.6,0], color: 'dcd7ca', near: 1 },
    { t: 'boxes', slot: 'glass', color: '2f3438', at: [[12.1,14.85,33.06,4.8,0.95,0.1,0]] },
    { t: 'canopy', mass: 1, edge: 0, w: 9, depth: 2.4, y: 3.2, color: '4a4b50', near: 1 },
    { t: 'door', near: 1, mass: 1, edge: 0, x: 13.54, w: 1.8, h: 2.7, lights: [1,1] },
    { t: 'door', near: 0, mass: 1, edge: 0, x: 16.1, w: 1.8, h: 2.7, lights: [1,1] },
    { t: 'door', near: 1, mass: 1, edge: 0, x: 18.66, w: 1.8, h: 2.7, lights: [1,1] }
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

// Bristol Old Vic: Bristol's Theatre Royal on King Street: the Palladian Coopers' Hall front with four Corinthian columns and a pediment, beside a brown brick wing with small gables, the old auditorium behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bristol_old_vic',
  title: 'Bristol Old Vic',
  anchor: [-2.594209,51.4522291],
  heading: 0,
  description: 'Bristol\'s Theatre Royal on King Street: the Palladian Coopers\' Hall front with four Corinthian columns and a pediment, beside a brown brick wing with small gables, the old auditorium behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd9c9a2', wall2: '75604c', trim: 'e6d9b6', base: 'b7a684', roof: '5c6064', glass: '30393f', door: '3a2c22' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[16.03,9.62],[-0.39,14.02],[3.03,26.78],[19.45,22.38]] },
      h: 14.6,
      floors: [4.6,4.2,2.8,3],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.3,
        h: 0.66,
        surround: 'flat',
        trim: 'eee2c2',
        rows: {
          "0": { style: 'arched', w: 1.5, h: 0.66, sillAt: 0.05 },
          "1": { surround: 'pediment', head: 'flat' },
          "2": { h: 0.6 },
          "3": { h: 0.5 }
        }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'gable', pitch: 24, dir: 75, over: 0.3, gableColor: 'd9c9a2' }
    },
    {
      of: { ring: [[-10.79,15.78],[-15.62,17.07],[-12.21,29.82],[-7.38,28.53]] },
      h: 8.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.6, w: 2.4, h: 0.4, sillAt: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 75, over: 0.1, gableColor: '75604c' }
    },
    {
      of: { ring: [[-5.96,14.49],[-10.79,15.78],[-7.38,28.53],[-2.55,27.24]] },
      h: 8.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.6, w: 2.4, h: 0.4, sillAt: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 75, over: 0.1, gableColor: '75604c' }
    },
    {
      of: { ring: [[-0.75,13.09],[-5.97,14.48],[-2.55,27.23],[2.67,25.84]] },
      h: 8.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.6, w: 2.4, h: 0.4, sillAt: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 75, over: 0.1, gableColor: '75604c' }
    },
    {
      of: { ring: [[13.6,-31],[-20.2,-31],[-20.2,12],[13.6,12]] },
      h: 9.5,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', pitch: 14, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'column', at: [6.4,26.24], y: 4.6, h: 6.9, r: 0.36, order: 'corinthian', color: 'e6d9b6' },
    { t: 'column', at: [9.59,25.38], y: 4.6, h: 6.9, r: 0.36, order: 'corinthian', color: 'e6d9b6' },
    { t: 'column', at: [13.07,24.45], y: 4.6, h: 6.9, r: 0.36, order: 'corinthian', color: 'e6d9b6' },
    { t: 'column', at: [16.25,23.59], y: 4.6, h: 6.9, r: 0.36, order: 'corinthian', color: 'e6d9b6' },
    { t: 'boxes', slot: 'trim', color: 'e6d9b6', at: [[11.33,11.5,24.92,11.6,0.75,1.1,-15]] },
    { t: 'boxes', slot: 'trim', color: 'e6d9b6', at: [[11.31,4.2,24.87,11.6,0.4,1.2,-15]] },
    { t: 'boxes', slot: 'trim', color: 'b9a67e', at: [[11.26,15.6,24.67,2.4,1.3,0.14,-15]] },
    { t: 'finial', at: [3.28,26.19], y: 15.2, h: 1.3, color: 'd9c9a2' },
    { t: 'finial', at: [18.93,22], y: 15.2, h: 1.3, color: 'd9c9a2' },
    { t: 'boxes', slot: 'trim', color: 'e8e4da', at: [[-9.65,1.6,29.33,2.6,1,0.16,-15]] },
    { t: 'boxes', slot: 'trim', color: 'd8a824', at: [[-5.98,1.6,28.34,2.6,1,0.16,-15]] },
    { t: 'boxes', slot: 'trim', color: 'e8e4da', at: [[-2.31,1.6,27.36,2.6,1,0.16,-15]] },
    { t: 'boxes', slot: 'trim', color: 'e8e4da', at: [[0.78,1.6,26.53,2.6,1,0.16,-15]] },
    { t: 'boxes', slot: 'trim', color: 'cfc4a4', at: [[-4.74,4.7,27.95,1.8,1.3,0.12,-15]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '8a2a3a', at: [[6.66,4.9,26.84,1.2,1.5,0.1,-15]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '8a2a3a', at: [[11.49,4.9,25.54,1.2,1.5,0.1,-15]], near: 2 },
    { t: 'boxes', slot: 'trim', color: '8a2a3a', at: [[16.32,4.9,24.25,1.2,1.5,0.1,-15]], near: 2 }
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

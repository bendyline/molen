// Härnösand Cathedral: Harnosand Cathedral: a white neoclassical cross church with pilasters and tall round-headed windows, a pedimented west portico between two small domed towers, and a tall clock tower with dome, lantern and spire over the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'harnosand_cathedral',
  title: 'Härnösand Cathedral',
  anchor: [17.94162462,62.63100246],
  heading: 111.03751103,
  description: 'Harnosand Cathedral: a white neoclassical cross church with pilasters and tall round-headed windows, a pedimented west portico between two small domed towers, and a tall clock tower with dome, lantern and spire over the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeebe2', trim: 'fbf9f2', roof: '7f9698', base: 'a8a298', glass: '333a40', door: '4a3a2a', gold: 'd0a840' },
  mat: { wall: 'stucco', roof: 'metal_copper', trim: 'stucco', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-9.7,1,19,40,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.2, h: 0.6, sillAt: 0.2, surround: 'arch', lights: [3,5], frame: 'd8d0c0' },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      pilasters: { bay: 6, w: 1, d: 0.2 },
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5, maxGable: 20, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [-9.7,-12,26.8,13.8,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.2, h: 0.6, sillAt: 0.2, surround: 'arch', lights: [3,5], frame: 'd8d0c0' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      pilasters: { bay: 6, w: 1, d: 0.2 },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4, gableColor: 'eeebe2' },
      y: 0.02
    },
    {
      of: { apse: [-10,-19.2,5.6,180,12,0.8] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.2, h: 0.6, sillAt: 0.2, surround: 'arch', lights: [3,5], frame: 'd8d0c0' },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'saucer', rise: 2.4 },
      y: 0.02
    },
    {
      of: { rect: [13,-11.5,19.6,9,0] },
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 3.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { rect: [-10.1,23,10.2,4,0] },
      h: 10,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: 'eeebe2' },
      y: 0.02
    },
    {
      of: { rect: [-16.4,18.3,4.6,4.6,0] },
      y: 10.5,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.56, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3,18.3,4.6,4.6,0] },
      y: 10.5,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.56, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.7,-12.5,7.4,7.4,0] },
      y: 10,
      h: 17,
      floors: [7,10],
      face: { style: 'arched', bay: 6, w: 2, h: 0.6, surround: 'arch', rows: { "0": { style: 'arched', w: 1, h: 0.4 } } },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      quoins: true,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'dome', at: [-16.4,18.3], y: 18.5, r: 2.2, drum: 0.3, rise: 2.3, n: 8, wins: 0, dome: '6c8688', finial: 'none' },
    { t: 'turned', at: [-16.4,18.3], n: 8, slot: 'trim', layers: [[20.9,0.6],[22,0.6],[22.2,0.8]] },
    { t: 'turned', at: [-16.4,18.3], n: 8, slot: 'roof', color: '6c8688', layers: [[22.2,0.85],[22.9,0.5],[23.5,0.08]] },
    { t: 'dome', at: [-3,18.3], y: 18.5, r: 2.2, drum: 0.3, rise: 2.3, n: 8, wins: 0, dome: '6c8688', finial: 'none' },
    { t: 'turned', at: [-3,18.3], n: 8, slot: 'trim', layers: [[20.9,0.6],[22,0.6],[22.2,0.8]] },
    { t: 'turned', at: [-3,18.3], n: 8, slot: 'roof', color: '6c8688', layers: [[22.2,0.85],[22.9,0.5],[23.5,0.08]] },
    { t: 'dome', at: [-9.7,-12.5], y: 27, r: 3.8, drum: 0.6, rise: 3.8, n: 8, wins: 0, dome: '6c8688', finial: 'none' },
    { t: 'turned', at: [-9.7,-12.5], n: 8, slot: 'trim', layers: [[30.9,1.5],[33.6,1.5],[34,1.9]] },
    {
      t: 'turned',
      at: [-9.7,-12.5],
      n: 8,
      slot: 'roof',
      color: '4c5c60',
      layers: [[34,1.9],[35.4,1.2],[36.2,0.45],[41,0.08]]
    },
    { t: 'finial', at: [-9.7,-12.5], y: 40.8, h: 1.8, kind: 'cross' },
    { t: 'clock', mass: 7, edge: 0, y: 14.4, r: 1 },
    { t: 'clock', mass: 7, edge: 1, y: 14.4, r: 1 },
    { t: 'clock', mass: 7, edge: 2, y: 14.4, r: 1 },
    { t: 'clock', mass: 7, edge: 3, y: 14.4, r: 1 },
    { t: 'portico', mass: 4, edge: 0, w: 10, depth: 1.4, h: 8, n: 4, r: 0.5, order: 'ionic', ped: 2.2, y: 1 },
    { t: 'door', mass: 4, edge: 0, w: 2.2, h: 4, y: 1 },
    { t: 'steps', mass: 4, edge: 0, n: 5, w: 11, h: 1, out: 3 }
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

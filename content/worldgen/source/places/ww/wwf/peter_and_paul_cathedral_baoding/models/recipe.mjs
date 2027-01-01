// Peter and Paul Cathedral (Baoding): Baoding Catholic cathedral of 1905: grey brick front with two square towers carrying eight-sided drums and small pale domes, a gable with cross between them and a long arched-window nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peter_and_paul_cathedral_baoding',
  title: 'Peter and Paul Cathedral (Baoding)',
  anchor: [115.49345737,38.85832354],
  heading: 10.43747535,
  description: 'Baoding Catholic cathedral of 1905: grey brick front with two square towers carrying eight-sided drums and small pale domes, a gable with cross between them and a long arched-window nave.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[8.59,-13.93],[4.35,-13.86],[4.2,-24.93],[-5.24,-24.85],[-5.17,-14.23],[-8.96,-14.24],[-8.87,24.76],[8.87,24.79]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'a19886', trim: 'cfc7b4', roof: '8e918f', base: '8a8272', glass: '2e3440', door: '8a2a20' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [5,6.4],
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.66, sillAt: 0.16, surround: 'arch', trim: 'cfc7b4' },
      faces: { "6": 'blank' },
      base: { h: 1, color: '8a8272' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'cfc7b4',
      pilasters: { bay: 4.2, w: 0.7, d: 0.4 },
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.4, color: '8e918f', verge: 'coped', gableColor: 'a19886', maxGable: 20 }
    },
    {
      of: { rect: [-6.3,23.3,5.6,5.4,0] },
      y: 0.02,
      h: 19.4,
      floors: [5,6,4.6,3.8],
      face: 'blank',
      base: { h: 1, color: '8a8272' },
      courses: [1,2,3],
      cornice: 'classical',
      corniceColor: 'cfc7b4',
      pilasters: { bay: 5.4, w: 0.75, d: 0.25 },
      roof: { type: 'flat', parapet: 0.9, coping: 'cfc7b4' }
    },
    {
      of: { rect: [6.3,23.3,5.6,5.4,0] },
      y: 0.02,
      h: 19.4,
      floors: [5,6,4.6,3.8],
      face: 'blank',
      base: { h: 1, color: '8a8272' },
      courses: [1,2,3],
      cornice: 'classical',
      corniceColor: 'cfc7b4',
      pilasters: { bay: 5.4, w: 0.75, d: 0.25 },
      roof: { type: 'flat', parapet: 0.9, coping: 'cfc7b4' }
    },
    {
      of: { circle: [-6.3,23.3,2,8,22.5] },
      y: 19.4,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 0.6, h: 0.55, surround: 'arch', trim: 'cfc7b4' },
      cornice: 'classical',
      corniceColor: 'cfc7b4',
      roof: { type: 'dome', rise: 2.2, color: 'bab3a2', finial: 'ball' }
    },
    {
      of: { circle: [6.3,23.3,2,8,22.5] },
      y: 19.4,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 0.6, h: 0.55, surround: 'arch', trim: 'cfc7b4' },
      cornice: 'classical',
      corniceColor: 'cfc7b4',
      roof: { type: 'dome', rise: 2.2, color: 'bab3a2', finial: 'ball' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, x: 2.05, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 0, x: 2.05, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 1, edge: 0, x: 2.05, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 0, x: 3.55, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 0, x: 3.55, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 1, edge: 0, x: 3.55, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 3, x: 1.95, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 3, x: 1.95, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 1, edge: 3, x: 1.95, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 3, x: 3.45, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 1, edge: 3, x: 3.45, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 1, edge: 3, x: 3.45, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 3.4, head: 'round', surround: 'arch', color: '8a2a20', y: 0.3 },
    { t: 'steps', mass: 1, edge: 0, n: 2, w: 2.6, h: 0.3, out: 0.6 },
    { t: 'window', mass: 2, edge: 0, x: 2.05, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 0, x: 2.05, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 2, edge: 0, x: 2.05, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 0, x: 3.55, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 0, x: 3.55, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 2, edge: 0, x: 3.55, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 1, x: 1.95, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 1, x: 1.95, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 2, edge: 1, x: 1.95, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 1, x: 3.45, y: 12, w: 1, h: 3, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 2, edge: 1, x: 3.45, y: 16, w: 0.9, h: 2.4, head: 'round', surround: 'arch', lights: [1,2] },
    { t: 'window', mass: 2, edge: 1, x: 3.45, y: 6.2, w: 1, h: 3.2, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'door', mass: 2, edge: 0, w: 1.7, h: 3.4, head: 'round', surround: 'arch', color: '8a2a20', y: 0.3 },
    { t: 'steps', mass: 2, edge: 0, n: 2, w: 2.6, h: 0.3, out: 0.6 },
    { t: 'front', mass: 0, edge: 6, shape: 'triangle', w: 7.2, h: 5.6, thick: 0.6, finial: 'cross', finialH: 2.2 },
    { t: 'portal', mass: 0, edge: 6, w: 4, h: 5, d: 0.5, doorW: 2.2, doorH: 3.8, rise: 1.4 },
    {
      t: 'window',
      mass: 0,
      edge: 6,
      x: 7.300000000000001,
      y: 7.2,
      w: 1,
      h: 2.8,
      head: 'round',
      surround: 'arch',
      lights: [1,3]
    },
    { t: 'window', mass: 0, edge: 6, x: 8.9, y: 7.2, w: 1, h: 3.4, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'window', mass: 0, edge: 6, x: 10.5, y: 7.2, w: 1, h: 2.8, head: 'round', surround: 'arch', lights: [1,3] },
    { t: 'rose', mass: 0, edge: 6, x: 8.9, y: 12.6, r: 1.3, petals: 8 },
    { t: 'relief', mass: 0, edge: 6, x: 8.9, w: 7, h: 0.4, y: 10.9, d: 0.25, color: 'cfc7b4' },
    { t: 'statue', at: [-3,27.6], y: 0, h: 1.6, pedestal: [0.8,1.4], color: 'e4e0d6', wear: 'robe' },
    { t: 'statue', at: [3,27.6], y: 0, h: 1.6, pedestal: [0.8,1.4], color: 'e4e0d6', wear: 'robe' }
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

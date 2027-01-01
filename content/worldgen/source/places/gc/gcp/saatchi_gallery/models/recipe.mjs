// Saatchi Gallery: The Saatchi Gallery in the Duke of York’s Headquarters, Chelsea: a long brown brick block with pale stone bands, arched ground-floor windows and a central portico of giant white columns under a pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saatchi_gallery',
  title: 'Saatchi Gallery',
  anchor: [-0.15869155,51.49069941],
  heading: 51.843,
  description: 'The Saatchi Gallery in the Duke of York’s Headquarters, Chelsea: a long brown brick block with pale stone bands, arched ground-floor windows and a central portico of giant white columns under a pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.27,19.32],[-9.33,25.42],[8.47,24.74],[8.88,19.39],[32.78,19.97],[32.84,-2.68],[2.53,-2.62],[2.6,-5.41],[3.93,-5.31],[3.85,-4.9],[9.42,-4.77],[9.54,-24.78],[-9.02,-24.94],[-9.1,-4.67],[-4.2,-4.6],[-4.17,-5.52],[-2.72,-5.57],[-2.69,-2],[-13.55,-2.01],[-13.42,-3.09],[-33.01,-3.12],[-32.84,19.24]]
    },
    { ring: [[37.78,-2.35],[37.99,-26.07],[28.84,-26.16],[28.6,-2.71]] },
    { ring: [[-29.29,-3.04],[-28.87,-24.94],[-36.83,-25.04],[-37.11,-3.03]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: '98704e', trim: 'ddd6c2', roof: '62605c', base: 'b9b09c', glass: '2e3840', door: '332c28' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [4.6,4.8,4],
      face: {
        style: 'georgian',
        bay: 3.5,
        w: 1.4,
        h: 0.62,
        lights: [3,4],
        surround: 'lintel',
        frame: 'e8e4d6',
        edge: 0.6,
        rows: { "0": { style: 'arched', w: 1.6, h: 0.66, head: 'round', surround: 'arch', frame: 'e8e4d6' } }
      },
      faces: { "1": 'blank' },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      corniceColor: 'ddd6c2',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.56 },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: 'plan:2',
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.56 },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'portico', edge: 1, w: 17, depth: 2.6, h: 12.4, n: 6, r: 0.55, order: 'doric', ped: 3.4, color: 'e6e1d2' },
    {
      t: 'window',
      edge: 1,
      x: 3.3000000000000007,
      y: 1,
      w: 1.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 3.3000000000000007,
      y: 5.8,
      w: 1.4,
      h: 2.9,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 3.3000000000000007,
      y: 10.2,
      w: 1.4,
      h: 2,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 1,
      x: 6.1000000000000005,
      y: 1,
      w: 1.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 6.1000000000000005,
      y: 5.8,
      w: 1.4,
      h: 2.9,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 6.1000000000000005,
      y: 10.2,
      w: 1.4,
      h: 2,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,3]
    },
    { t: 'window', edge: 1, x: 8.9, y: 1, w: 1.6, h: 3, head: 'round', surround: 'arch', frame: 'e8e4d6', lights: [3,4] },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 8.9,
      y: 5.8,
      w: 1.4,
      h: 2.9,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 8.9,
      y: 10.2,
      w: 1.4,
      h: 2,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 1,
      x: 11.7,
      y: 1,
      w: 1.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 11.7,
      y: 5.8,
      w: 1.4,
      h: 2.9,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 11.7,
      y: 10.2,
      w: 1.4,
      h: 2,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 1,
      x: 14.5,
      y: 1,
      w: 1.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 14.5,
      y: 5.8,
      w: 1.4,
      h: 2.9,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,4]
    },
    {
      t: 'window',
      head: 'flat',
      edge: 1,
      x: 14.5,
      y: 10.2,
      w: 1.4,
      h: 2,
      surround: 'flat',
      frame: 'e8e4d6',
      lights: [3,3]
    },
    { t: 'box', at: [-12.9,2.6,28], size: [1.3,8,0.12], color: '6c5a66' },
    { t: 'box', at: [12.1,2.6,28], size: [1.3,8,0.12], color: '6c5a66' },
    { t: 'rods', color: '33322f', lines: [[[-12.9,0,27.9],[-12.9,11,27.9],0.08]] },
    { t: 'rods', color: '33322f', lines: [[[12.1,0,27.9],[12.1,11,27.9],0.08]] },
    { t: 'chimneys', at: [[-24,2,18,1.6,1],[-12,2,18,1.6,1],[12,2,18,1.6,1],[24,2,18,1.6,1]], color: '8d6448' }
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

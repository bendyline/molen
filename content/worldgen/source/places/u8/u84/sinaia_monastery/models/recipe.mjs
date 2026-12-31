// Sinaia Monastery: The New Church of Sinaia Monastery: walls striped in red brick and cream stone, an arched open porch, a large octagonal tower over the sanctuary end and two smaller ones over the front, with dark green metal caps and gilt crosses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sinaia_monastery',
  title: 'Sinaia Monastery',
  anchor: [25.5497606,45.355316],
  heading: 85,
  description: 'The New Church of Sinaia Monastery: walls striped in red brick and cream stone, an arched open porch, a large octagonal tower over the sanctuary end and two smaller ones over the front, with dark green metal caps and gilt crosses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.75,12.42],[8.01,12.53],[8.5,6.89],[7.25,6.78],[8.22,-4.3],[9.99,-7.73],[8.93,-12.45],[9.77,-12.38],[9.91,-14.05],[9.08,-14.12],[9.15,-14.96],[6.85,-15.16],[6.96,-16.42],[4.48,-19.37],[0.76,-20.12],[-2.77,-18.32],[-3.6,-16.08],[-5.9,-16.28],[-6.18,-13.14],[-7.97,-9.51],[-7.05,-5.64],[-8.01,5.44],[-9.27,5.33],[-9.76,10.97],[-8.51,11.08],[-9.19,18.82],[5.87,20.14]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a4563a', trim: 'e4d6b4', roof: '4f6e66', base: 'a39a88', glass: '2c2a2e', door: '4a2a1c', gold: 'd8b04a' },
  mat: { wall: 'brick', roof: 'metal_copper', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1, h: 0.62, sillAt: 0.18, surround: 'arch', trim: 'e4d6b4', frame: 'e4d6b4' },
      base: { h: 1.4, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'e4d6b4',
      roof: { type: 'hip', pitch: 30, over: 0.7, top: 12.6 }
    },
    {
      of: { circle: [0.8,-8.5,3.1,8,22.5] },
      y: 12.700000000000001,
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.8, h: 0.72, surround: 'arch', edge: 0.05, trim: 'e4d6b4', frame: 'e4d6b4' },
      courses: [],
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-5.8,8.6,1.9,8,22.5] },
      y: 11.5,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.6, h: 0.72, surround: 'arch', edge: 0.05, trim: 'e4d6b4', frame: 'e4d6b4' },
      courses: [],
      roof: { type: 'flat' }
    },
    {
      of: { circle: [5.7,9.4,1.9,8,22.5] },
      y: 11.5,
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.6, h: 0.72, surround: 'arch', edge: 0.05, trim: 'e4d6b4', frame: 'e4d6b4' },
      courses: [],
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', near: 1, mass: 0, ys: [3], h: 0.42, d: 0.06, color: 'e4d6b4' },
    { t: 'bands', near: 1, mass: 0, ys: [3.7], h: 0.42, d: 0.06, color: 'e4d6b4' },
    { t: 'bands', near: 1, mass: 0, ys: [5.4], h: 0.42, d: 0.06, color: 'e4d6b4' },
    { t: 'bands', near: 1, mass: 0, ys: [6.1], h: 0.42, d: 0.06, color: 'e4d6b4' },
    { t: 'bands', near: 1, mass: 0, ys: [7.8], h: 0.42, d: 0.06, color: 'e4d6b4' },
    {
      t: 'turned',
      at: [0.8,-8.5],
      n: 8,
      slot: 'wall',
      color: 'a4563a',
      layers: [[11.4,3.565],[12.6,3.565],[12.700000000000001,3.1]]
    },
    {
      t: 'turned',
      at: [0.8,-8.5],
      n: 8,
      slot: 'trim',
      color: 'e4d6b4',
      layers: [[19.1,3.2550000000000003],[19.6,4.03],[20,3.4100000000000006]]
    },
    {
      t: 'turned',
      at: [0.8,-8.5],
      n: 8,
      slot: 'roof',
      color: '4f6e66',
      layers: [[20,4.03],[20.4,3.4100000000000006],[22.65,2.635],[24.15,0.9299999999999999],[25.4,1.054],[25.700000000000003,0.24800000000000003]]
    },
    { t: 'finial', at: [0.8,-8.5], y: 25.6, h: 1.6, kind: 'cross', slot: 'gold' },
    {
      t: 'turned',
      at: [-5.8,8.6],
      n: 8,
      slot: 'wall',
      color: 'a4563a',
      layers: [[10.2,2.1849999999999996],[11.399999999999999,2.1849999999999996],[11.5,1.9]]
    },
    {
      t: 'turned',
      at: [-5.8,8.6],
      n: 8,
      slot: 'trim',
      color: 'e4d6b4',
      layers: [[15.7,1.9949999999999999],[16.2,2.4699999999999998],[16.599999999999998,2.09]]
    },
    {
      t: 'turned',
      at: [-5.8,8.6],
      n: 8,
      slot: 'roof',
      color: '4f6e66',
      layers: [[16.599999999999998,2.4699999999999998],[17,2.09],[18.62,1.615],[19.7,0.57],[20.6,0.646],[20.900000000000002,0.152]]
    },
    { t: 'finial', at: [-5.8,8.6], y: 20.8, h: 1.6, kind: 'cross', slot: 'gold' },
    {
      t: 'turned',
      at: [5.7,9.4],
      n: 8,
      slot: 'wall',
      color: 'a4563a',
      layers: [[10.2,2.1849999999999996],[11.399999999999999,2.1849999999999996],[11.5,1.9]]
    },
    {
      t: 'turned',
      at: [5.7,9.4],
      n: 8,
      slot: 'trim',
      color: 'e4d6b4',
      layers: [[15.7,1.9949999999999999],[16.2,2.4699999999999998],[16.599999999999998,2.09]]
    },
    {
      t: 'turned',
      at: [5.7,9.4],
      n: 8,
      slot: 'roof',
      color: '4f6e66',
      layers: [[16.599999999999998,2.4699999999999998],[17,2.09],[18.62,1.615],[19.7,0.57],[20.6,0.646],[20.900000000000002,0.152]]
    },
    { t: 'finial', at: [5.7,9.4], y: 20.8, h: 1.6, kind: 'cross', slot: 'gold' },
    {
      t: 'arcade',
      mass: 0,
      edge: 25,
      depth: 3.2,
      h: 6.6,
      bay: 3.6,
      w: 2.8,
      head: 'round',
      color: 'e4d6b4',
      roofColor: '4f6e66'
    },
    { t: 'door', mass: 0, edge: 25, w: 2, h: 3.6, head: 'round', surround: 'arch', y: 1.4 },
    { t: 'steps', mass: 0, edge: 25, n: 6, w: 9, h: 1.3, out: 2.2 },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 25,
      shape: 'arch',
      w: 8,
      h: 3.2,
      thick: 0.6,
      out: 0.1,
      color: 'a4563a',
      finial: 'cross'
    }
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

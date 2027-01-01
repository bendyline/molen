// Confitería del Molino: Art Nouveau coffee house of 1916 opposite the Argentine Congress: a corner block with rows of small balconies and round-topped bays, and a tapering openwork spire with windmill sails over the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'confiteria_del_molino',
  title: 'Confitería del Molino',
  anchor: [-58.39224206,-34.60885152],
  heading: 86.1,
  description: 'Art Nouveau coffee house of 1916 opposite the Argentine Congress: a corner block with rows of small balconies and round-topped bays, and a tapering openwork spire with windmill sails over the corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[22.23,15.87],[21.9,-8.29],[12.26,-14.86],[-13.33,-15.37],[-13.93,-2.85],[-7.06,-2.39],[-7.21,3.27],[-9.41,3.12],[-9.39,10.01],[-15.03,9.63],[-14.61,3.5],[-21.98,3.25],[-22.33,15.54]]
    }
  ],
  parts: [],
  ground: {
    x: -26.8,
    z: -20.2,
    step: 6,
    nx: 10,
    h: [-1,-1.2,-1.2,-1.3,-1.3,-1.3,-1.2,-0.5,0.2,0.5,-0.6,-0.8,-0.8,-0.8,-0.9,-0.9,-0.8,-0.3,0.3,0.6,-0.2,-0.4,-0.4,-0.4,-0.5,-0.5,-0.4,0,0.4,0.7,0.1,0,-0.1,-0.1,-0.1,-0.1,0,0.3,0.7,1,0.4,0.3,0.3,0.3,0.2,0.2,0.4,0.7,1.1,1.4,0.6,0.5,0.5,0.5,0.5,0.5,0.7,1.1,1.5,1.9,0.5,0.5,0.5,0.5,0.5,0.5,0.7,1.2,1.6,1.9,0.5,0.5,0.5,0.5,0.5,0.5,0.8,1.2,1.6,1.9]
  }
};

const design = {
  front: 1,
  tone: { wall: 'cdbb9b', trim: 'd9caad', roof: '77736a', base: '9f9079', glass: '3b4247', door: '4a382c', gold: 'a89a7c' },
  mat: { wall: 'stucco', trim: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 26.4,
      floors: [6.2,4.4,4.2,4.2,3.8,3.6],
      face: {
        bay: 3.3,
        w: 1.5,
        h: 0.66,
        lights: [2,4],
        surround: 'flat',
        rows: {
          "0": { style: 'shop', bay: 4.4, w: 3.4, h: 0.72, head: 'round', sillAt: 0.05, lights: [3,3] },
          "2": { head: 'round' },
          "4": { h: 0.6 },
          "5": { w: 1.2, h: 0.5, lights: [2,2] }
        }
      },
      faces: { "3": { bay: 5, w: 1.1, h: 0.4, lights: [2,2] }, "11": { bay: 5, w: 1.1, h: 0.4, lights: [2,2] }, "12": 'blank' },
      base: { h: 1.2 },
      courses: [1,5],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1, coping: 'd9caad' }
    },
    {
      of: { rect: [16.4,-10.6,8.8,3.4,214.6] },
      h: 27.6,
      floors: [6.2,4.4,4.2,4.2,4.4,4.2],
      face: {
        bay: 9,
        n: 1,
        w: 2.4,
        h: 0.68,
        lights: [3,4],
        head: 'round',
        surround: 'arch',
        rows: { "0": { w: 4, h: 0.8, sillAt: 0.02 } }
      },
      base: { h: 1.2 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.8,-13.9,6.4,3.6,0] },
      h: 27.2,
      floors: [6.2,4.4,4.2,4.2,4.2,4],
      face: {
        bay: 9,
        n: 1,
        w: 2.3,
        h: 0.68,
        lights: [3,4],
        head: 'round',
        surround: 'arch',
        rows: { "0": { w: 3.6, h: 0.8, sillAt: 0.02 } }
      },
      base: { h: 1.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [20.6,11.8,3.6,6.4,0] },
      h: 27.2,
      floors: [6.2,4.4,4.2,4.2,4.2,4],
      face: {
        bay: 9,
        n: 1,
        w: 2.3,
        h: 0.68,
        lights: [3,4],
        head: 'round',
        surround: 'arch',
        rows: { "0": { w: 3.6, h: 0.8, sillAt: 0.02 } }
      },
      base: { h: 1.2 },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[20.4,14.4],[20.2,-7.4],[11.8,-13.2],[-12,-13.6],[-12.2,-4.6],[-5.6,-4],[-5.6,14.2]] },
      y: 26.4,
      h: 2.6,
      floors: 1,
      face: { bay: 3.3, w: 1.4, h: 0.6, lights: [2,2], surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'mansard', lower: 0.9, lowerRise: 1.2, deck: true }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, y: 27.6, w: 8.4, h: 3.6, thick: 1.4, shape: 'arch', out: 0.3 },
    { t: 'front', mass: 2, edge: 2, y: 27.2, w: 6.4, h: 2.6, thick: 1.4, shape: 'arch', out: 0.3 },
    { t: 'front', mass: 3, edge: 1, y: 27.2, w: 6.4, h: 2.6, thick: 1.4, shape: 'arch', out: 0.3 },
    { near: 1, t: 'bands', mass: 4, ys: [0], h: 0.3, out: 0.3 },
    { near: 2, t: 'balcony', mass: 1, edge: 0, y: 7, w: 3.6, depth: 1.2 },
    { near: 2, t: 'balcony', mass: 2, edge: 2, y: 7, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 3, edge: 1, y: 7, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 1, edge: 0, y: 11.3, w: 3.6, depth: 1.2 },
    { near: 2, t: 'balcony', mass: 2, edge: 2, y: 11.3, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 3, edge: 1, y: 11.3, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 1, edge: 0, y: 15.6, w: 3.6, depth: 1.2 },
    { near: 2, t: 'balcony', mass: 2, edge: 2, y: 15.6, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 3, edge: 1, y: 15.6, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 1, edge: 0, y: 19.8, w: 3.6, depth: 1.2 },
    { near: 2, t: 'balcony', mass: 2, edge: 2, y: 19.8, w: 3.2, depth: 1.1 },
    { near: 2, t: 'balcony', mass: 3, edge: 1, y: 19.8, w: 3.2, depth: 1.1 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 20.1, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 16.799999999999997, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 13.5, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 10.2, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 2.2, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 5.5, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 8.8, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 12, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 15.2, y: 7, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 20.1, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 16.799999999999997, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 13.5, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 10.2, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 2.2, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 5.5, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 8.8, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 12, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 15.2, y: 11.3, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 20.1, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 16.799999999999997, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 13.5, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 0, x: 10.2, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 2.2, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 5.5, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 8.8, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 12, y: 15.6, w: 2.1, depth: 0.7 },
    { near: 3, t: 'balcony', mass: 0, edge: 2, x: 15.2, y: 15.6, w: 2.1, depth: 0.7 },
    {
      t: 'tower',
      at: [14.6,-8],
      deg: 34.6,
      w: 7.6,
      y: 27,
      h: 9.6,
      stages: [4,5.6],
      shrink: 0.92,
      face: { none: true },
      belfry: { n: 1, w: 2.6, h: 0.62, head: 'round', sillAt: 0.16 },
      buttress: true,
      cornice: 'corbel',
      color: 'cdbb9b',
      top: 'kicked',
      topH: 1.9,
      topColor: '9c8e74',
      finial: false
    },
    { t: 'turned', slot: 'glass', color: '4d5a5c', n: 8, at: [14.6,-8], layers: [[37.4,2.6],[51.4,0.85]] },
    {
      t: 'rods',
      color: 'b3a382',
      slot: 'trim',
      lines: [
        [[17.325,36.6,-6.871],[15.505,51.6,-7.625],0.3],
        [[15.729,36.6,-5.275],[14.975,51.6,-7.095],0.3],
        [[13.471,36.6,-5.275],[14.225,51.6,-7.095],0.3],
        [[11.875,36.6,-6.871],[13.695,51.6,-7.625],0.3],
        [[11.875,36.6,-9.129],[13.695,51.6,-8.375],0.3],
        [[13.471,36.6,-10.725],[14.225,51.6,-8.905],0.3],
        [[15.729,36.6,-10.725],[14.975,51.6,-8.905],0.3],
        [[17.325,36.6,-9.129],[15.505,51.6,-8.375],0.3]
      ]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'b3a382',
      n: 8,
      at: [14.6,-8],
      layers: [[40.6,2.2199999999999998],[40.6,2.64],[41,2.6],[41,2.2199999999999998]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'b3a382',
      n: 8,
      at: [14.6,-8],
      layers: [[44.2,1.74],[44.2,2.16],[44.6,2.12],[44.6,1.74]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'b3a382',
      n: 8,
      at: [14.6,-8],
      layers: [[47.8,1.26],[47.8,1.68],[48.199999999999996,1.64],[48.199999999999996,1.26]]
    },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c2b18e',
      n: 14,
      at: [14.6,-8],
      layers: [[51,0.9],[51.6,1.9],[52.4,2.1],[52.8,1.4],[53.2,1.25],[54.4,1.3],[55.2,0.8],[56,0.3],[60.6,0.04]]
    },
    {
      t: 'rods',
      color: '4b4943',
      slot: 'trim',
      lines: [
        [[17.382,32.6,-12.033],[14.88,35.641,-13.76],0.12],
        [[17.382,32.6,-12.033],[19.885,35.641,-10.307],0.12],
        [[17.382,32.6,-12.033],[19.885,29.559,-10.307],0.12],
        [[17.382,32.6,-12.033],[14.88,29.559,-13.76],0.12]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8b8472',
      faces: [
        [[16.741,33.484,-12.536],[14.995,35.605,-13.741],[15.461,36.171,-13.42],[17.207,34.05,-12.215]],
        [[18.138,33.413,-11.573],[19.885,35.534,-10.368],[20.35,34.969,-10.047],[18.604,32.847,-11.251]],
        [[18.08,31.716,-11.613],[19.826,29.595,-10.408],[19.361,29.029,-10.729],[17.615,31.15,-11.934]],
        [[16.683,31.787,-12.576],[14.937,29.666,-13.781],[14.471,30.231,-14.102],[16.218,32.353,-12.898]]
      ]
    }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

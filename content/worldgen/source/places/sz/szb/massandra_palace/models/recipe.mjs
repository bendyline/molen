// Massandra Palace: Small palace of Alexander III above Yalta in the manner of a Louis XIII chateau: ochre walls with pale stone trim, a pavilion with a steep mansard roof at one end of the garden front, loggias and terraces in the middle, and a square tower with a tall pointed roof at the other end. Two round turrets flank the entrance on the uphill side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'massandra_palace',
  title: 'Massandra Palace',
  anchor: [34.20271479,44.51711442],
  heading: 63.43494882,
  description: 'Small palace of Alexander III above Yalta in the manner of a Louis XIII chateau: ochre walls with pale stone trim, a pavilion with a steep mansard roof at one end of the garden front, loggias and terraces in the middle, and a square tower with a tall pointed roof at the other end. Two round turrets flank the entrance on the uphill side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 7,
  tone: {
    wall: 'dfb468',
    wall2: 'cfc9bc',
    roof: '8b9198',
    trim: 'd8d3c7',
    base: 'bdb6a8',
    glass: '3b4046',
    door: '5b4632',
    metal: '5d6067'
  },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-17,-7.4],[-6.4,-7.4],[-6.4,-10.4],[2.4,-10.4],[2.4,-7.4],[17,-7.4],[17,8],[11.6,8],[11.6,10.4],[-6.6,10.4],[-6.6,10.8],[-17,10.8]]
      },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 1.7, h: 0.62, surround: 'flat', lights: [2,2] },
      base: { h: 0.7, out: 0.12 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0, slot: 'base', color: 'b9b3a6' }
    },
    {
      of: { rect: [1.8,-0.6,20.6,12.6,0] },
      y: 4.38,
      h: 7.8,
      floors: [4,3.8],
      face: { style: 'georgian', bay: 3, w: 1.35, h: 0.62, surround: 'flat', lights: [2,2] },
      base: false,
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'hip', pitch: 26, over: 0.4, top: 3 }
    },
    {
      of: { rect: [-11.8,4.6,9.8,11,0] },
      y: 4.38,
      h: 8.6,
      floors: [4.3,4.3],
      face: { style: 'georgian', bay: 3.1, w: 1.4, h: 0.64, surround: 'pediment', lights: [2,2] },
      base: false,
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'mansard', lower: 2.3, lowerRise: 6.4, deck: true, over: 0.35, crest: false }
    },
    {
      of: { rect: [14.6,4.8,6.2,6.4,0] },
      h: 13.4,
      floors: [4.4,4.6,4.4],
      face: {
        style: 'georgian',
        n: 1,
        bay: 3,
        w: 1.7,
        h: 0.56,
        surround: 'pediment',
        lights: [2,2],
        rows: { "0": { style: 'arched', n: 1, bay: 3, w: 1.6, h: 0.6, surround: 'flat' } }
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      quoins: true,
      roof: { type: 'pyramid', rise: 9.6, over: 0.35, finial: false }
    },
    {
      of: { rect: [-3,8,6.8,5,0] },
      y: 4.38,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 2.9, w: 1.9, h: 0.74, surround: 'flat', lights: [2,3] },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0, slot: 'base', color: 'b9b3a6' }
    },
    {
      of: { rect: [-2,-7.4,8.4,6.2,0] },
      y: 4.38,
      h: 9.4,
      floors: [4.8,4.6],
      slot: 'wall2',
      face: { style: 'arched', n: 3, bay: 2.6, w: 1.5, h: 0.66, surround: 'flat', lights: [2,3] },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.5, lowerRise: 3.4, upper: 24, over: 0.3 }
    },
    {
      of: { rect: [-12.2,-3.9,9.6,6.6,0] },
      y: 4.38,
      h: 5.2,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.35, h: 0.6, surround: 'flat', lights: [2,2] },
      base: false,
      cornice: 'classical',
      quoins: true,
      roof: { type: 'mansard', lower: 1.6, lowerRise: 2.4, upper: 14, over: 0.3 }
    },
    {
      of: { apse: [-17,-3.9,2.9,180,6,0.3] },
      h: 8.4,
      floors: [4.4,4],
      face: { style: 'georgian', bay: 2.9, w: 1.2, h: 0.56, surround: 'flat', lights: [2,2] },
      base: { h: 0.7, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'cone', rise: 2.8, over: 0.3 }
    },
    {
      of: { rect: [14,-3.4,6,7.6,0] },
      y: 4.38,
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.35, h: 0.52, surround: 'flat', lights: [2,2] },
      base: false,
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat', parapet: 0.9, slot: 'base', color: 'b9b3a6' }
    },
    {
      of: { circle: [-9,-7.6,2,14] },
      h: 12.2,
      floors: [4.4,4,3.8],
      face: { style: 'georgian', n: 1, bay: 1, edge: 0.1, w: 0.9, h: 0.56, surround: 'flat', lights: [1,2] },
      base: { h: 0.7, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'cone', rise: 6.6, over: 0.3, finial: false }
    },
    {
      of: { circle: [5.2,-7.6,2,14] },
      h: 12.2,
      floors: [4.4,4,3.8],
      face: { style: 'georgian', n: 1, bay: 1, edge: 0.1, w: 0.9, h: 0.56, surround: 'flat', lights: [1,2] },
      base: { h: 0.7, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'cone', rise: 6.6, over: 0.3, finial: false }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', at: [[5.9,8.1,8.1,11.2,0.7,4.8,0]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'e0dbd0',
      lines: [
        [[0.95,4.4,10.1],[0.95,8.15,10.1],0.3],
        [[2.37,4.4,10.1],[2.37,8.15,10.1],0.2],
        [[3.79,4.4,10.1],[3.79,8.15,10.1],0.2],
        [[5.21,4.4,10.1],[5.21,8.15,10.1],0.2],
        [[6.63,4.4,10.1],[6.63,8.15,10.1],0.2],
        [[8.049999999999999,4.4,10.1],[8.049999999999999,8.15,10.1],0.2],
        [[9.469999999999999,4.4,10.1],[9.469999999999999,8.15,10.1],0.2],
        [[10.889999999999999,4.4,10.1],[10.889999999999999,8.15,10.1],0.3]
      ]
    },
    { t: 'balustrade', mass: 0, edges: [7,9,11], near: 1, y: 4.42, h: 0.95, color: 'ddd8cc' },
    { t: 'balustrade', mass: 4, edges: [0,1,3], near: 1, y: 5.2, h: 0.95, color: 'ddd8cc' },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: 'ddd8cc',
      lines: [
        [[0.5,9.75,10.3],[11.4,9.75,10.3],0.09],
        [[0.6,8.8,10.3],[0.6,9.72,10.3],0.055],
        [[0.8999999999999999,8.8,10.3],[0.8999999999999999,9.72,10.3],0.055],
        [[1.2,8.8,10.3],[1.2,9.72,10.3],0.055],
        [[1.5,8.8,10.3],[1.5,9.72,10.3],0.055],
        [[1.7999999999999998,8.8,10.3],[1.7999999999999998,9.72,10.3],0.055],
        [[2.1,8.8,10.3],[2.1,9.72,10.3],0.055],
        [[2.4,8.8,10.3],[2.4,9.72,10.3],0.055],
        [[2.7,8.8,10.3],[2.7,9.72,10.3],0.055],
        [[3,8.8,10.3],[3,9.72,10.3],0.055],
        [[3.3,8.8,10.3],[3.3,9.72,10.3],0.055],
        [[3.6,8.8,10.3],[3.6,9.72,10.3],0.055],
        [[3.9,8.8,10.3],[3.9,9.72,10.3],0.055],
        [[4.199999999999999,8.8,10.3],[4.199999999999999,9.72,10.3],0.055],
        [[4.5,8.8,10.3],[4.5,9.72,10.3],0.055],
        [[4.8,8.8,10.3],[4.8,9.72,10.3],0.055],
        [[5.1,8.8,10.3],[5.1,9.72,10.3],0.055],
        [[5.3999999999999995,8.8,10.3],[5.3999999999999995,9.72,10.3],0.055],
        [[5.699999999999999,8.8,10.3],[5.699999999999999,9.72,10.3],0.055],
        [[5.999999999999999,8.8,10.3],[5.999999999999999,9.72,10.3],0.055],
        [[6.3,8.8,10.3],[6.3,9.72,10.3],0.055],
        [[6.6,8.8,10.3],[6.6,9.72,10.3],0.055],
        [[6.8999999999999995,8.8,10.3],[6.8999999999999995,9.72,10.3],0.055],
        [[7.199999999999999,8.8,10.3],[7.199999999999999,9.72,10.3],0.055],
        [[7.499999999999999,8.8,10.3],[7.499999999999999,9.72,10.3],0.055],
        [[7.799999999999999,8.8,10.3],[7.799999999999999,9.72,10.3],0.055],
        [[8.1,8.8,10.3],[8.1,9.72,10.3],0.055],
        [[8.4,8.8,10.3],[8.4,9.72,10.3],0.055],
        [[8.7,8.8,10.3],[8.7,9.72,10.3],0.055],
        [[9,8.8,10.3],[9,9.72,10.3],0.055],
        [[9.299999999999999,8.8,10.3],[9.299999999999999,9.72,10.3],0.055],
        [[9.6,8.8,10.3],[9.6,9.72,10.3],0.055],
        [[9.899999999999999,8.8,10.3],[9.899999999999999,9.72,10.3],0.055],
        [[10.2,8.8,10.3],[10.2,9.72,10.3],0.055],
        [[10.5,8.8,10.3],[10.5,9.72,10.3],0.055],
        [[10.799999999999999,8.8,10.3],[10.799999999999999,9.72,10.3],0.055],
        [[11.1,8.8,10.3],[11.1,9.72,10.3],0.055],
        [[11.399999999999999,8.8,10.3],[11.399999999999999,9.72,10.3],0.055]
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'ddd8cc',
      at: [[0.55,8.75,10.3,0.4,1.1,0.4,0],[5.9,8.75,10.3,0.4,1.1,0.4,0],[11.35,8.75,10.3,0.4,1.1,0.4,0]]
    },
    { t: 'balcony', mass: 2, edge: 0, w: 9.8, depth: 1.5, y: 4.2, near: 1, color: 'ddd8cc' },
    { t: 'dormers', mass: 2, edges: 'all', near: 1, n: 1, w: 2.4, h: 3.4, in: 0.3, roof: 'round' },
    { t: 'dormers', mass: 2, edges: [0,3], near: 2, n: 2, w: 1, h: 1.8, in: 0.25, roof: 'gable' },
    { t: 'dormers', mass: 5, edges: [2], near: 1, n: 1, w: 2.6, h: 2.8, in: 0.25, roof: 'round' },
    {
      t: 'rods',
      near: 1,
      color: '4d5157',
      lines: [
        [[-14.6,19.8,1.6],[-9,19.8,1.6],0.07],
        [[-9,19.8,1.6],[-9,19.8,7.6],0.07],
        [[-9,19.8,7.6],[-14.6,19.8,7.6],0.07],
        [[-14.6,19.8,7.6],[-14.6,19.8,1.6],0.07],
        [[-14.6,19.2,1.6],[-14.6,21,1.6],0.1],
        [[-9,19.2,1.6],[-9,21,1.6],0.1],
        [[-9,19.2,7.6],[-9,21,7.6],0.1],
        [[-14.6,19.2,7.6],[-14.6,21,7.6],0.1]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '4d5157',
      lines: [
        [[-14.6,19.3,7.6],[-14.6,20.15,7.6],0.04],
        [[-14.133,19.3,7.6],[-14.133,20.15,7.6],0.04],
        [[-13.666,19.3,7.6],[-13.666,20.15,7.6],0.04],
        [[-13.199,19.3,7.6],[-13.199,20.15,7.6],0.04],
        [[-12.732,19.3,7.6],[-12.732,20.15,7.6],0.04],
        [[-12.265,19.3,7.6],[-12.265,20.15,7.6],0.04],
        [[-11.798,19.3,7.6],[-11.798,20.15,7.6],0.04],
        [[-11.331,19.3,7.6],[-11.331,20.15,7.6],0.04],
        [[-10.863999999999999,19.3,7.6],[-10.863999999999999,20.15,7.6],0.04],
        [[-10.396999999999998,19.3,7.6],[-10.396999999999998,20.15,7.6],0.04],
        [[-9.93,19.3,7.6],[-9.93,20.15,7.6],0.04],
        [[-9.463,19.3,7.6],[-9.463,20.15,7.6],0.04],
        [[-8.995999999999999,19.3,7.6],[-8.995999999999999,20.15,7.6],0.04],
        [[-14.6,19.3,1.6],[-14.6,20.15,1.6],0.04],
        [[-14.133,19.3,1.6],[-14.133,20.15,1.6],0.04],
        [[-13.666,19.3,1.6],[-13.666,20.15,1.6],0.04],
        [[-13.199,19.3,1.6],[-13.199,20.15,1.6],0.04],
        [[-12.732,19.3,1.6],[-12.732,20.15,1.6],0.04],
        [[-12.265,19.3,1.6],[-12.265,20.15,1.6],0.04],
        [[-11.798,19.3,1.6],[-11.798,20.15,1.6],0.04],
        [[-11.331,19.3,1.6],[-11.331,20.15,1.6],0.04],
        [[-10.863999999999999,19.3,1.6],[-10.863999999999999,20.15,1.6],0.04],
        [[-10.396999999999998,19.3,1.6],[-10.396999999999998,20.15,1.6],0.04],
        [[-9.93,19.3,1.6],[-9.93,20.15,1.6],0.04],
        [[-9.463,19.3,1.6],[-9.463,20.15,1.6],0.04],
        [[-8.995999999999999,19.3,1.6],[-8.995999999999999,20.15,1.6],0.04],
        [[-9,19.3,1.6],[-9,20.15,1.6],0.04],
        [[-9,19.3,2.1],[-9,20.15,2.1],0.04],
        [[-9,19.3,2.6],[-9,20.15,2.6],0.04],
        [[-9,19.3,3.1],[-9,20.15,3.1],0.04],
        [[-9,19.3,3.6],[-9,20.15,3.6],0.04],
        [[-9,19.3,4.1],[-9,20.15,4.1],0.04],
        [[-9,19.3,4.6],[-9,20.15,4.6],0.04],
        [[-9,19.3,5.1],[-9,20.15,5.1],0.04],
        [[-9,19.3,5.6],[-9,20.15,5.6],0.04],
        [[-9,19.3,6.1],[-9,20.15,6.1],0.04],
        [[-9,19.3,6.6],[-9,20.15,6.6],0.04],
        [[-9,19.3,7.1],[-9,20.15,7.1],0.04],
        [[-9,19.3,7.6],[-9,20.15,7.6],0.04],
        [[-14.6,19.3,1.6],[-14.6,20.15,1.6],0.04],
        [[-14.6,19.3,2.1],[-14.6,20.15,2.1],0.04],
        [[-14.6,19.3,2.6],[-14.6,20.15,2.6],0.04],
        [[-14.6,19.3,3.1],[-14.6,20.15,3.1],0.04],
        [[-14.6,19.3,3.6],[-14.6,20.15,3.6],0.04],
        [[-14.6,19.3,4.1],[-14.6,20.15,4.1],0.04],
        [[-14.6,19.3,4.6],[-14.6,20.15,4.6],0.04],
        [[-14.6,19.3,5.1],[-14.6,20.15,5.1],0.04],
        [[-14.6,19.3,5.6],[-14.6,20.15,5.6],0.04],
        [[-14.6,19.3,6.1],[-14.6,20.15,6.1],0.04],
        [[-14.6,19.3,6.6],[-14.6,20.15,6.6],0.04],
        [[-14.6,19.3,7.1],[-14.6,20.15,7.1],0.04],
        [[-14.6,19.3,7.6],[-14.6,20.15,7.6],0.04]
      ]
    },
    {
      t: 'turned',
      at: [14.6,4.8],
      near: 0,
      slot: 'roof',
      color: '4d5157',
      n: 6,
      layers: [[22.7,0.22],[23.4,0.3],[23.6,0.12],[24.2,0.3],[24.5,0.08],[26,0.03]]
    },
    {
      t: 'turned',
      at: [-9,-7.6],
      near: 1,
      slot: 'roof',
      color: '4d5157',
      n: 6,
      layers: [[18.5,0.14],[19,0.22],[19.3,0.08],[20.2,0.03]]
    },
    {
      t: 'turned',
      at: [5.2,-7.6],
      near: 1,
      slot: 'roof',
      color: '4d5157',
      n: 6,
      layers: [[18.5,0.14],[19,0.22],[19.3,0.08],[20.2,0.03]]
    },
    { t: 'flag', at: [-2,17.4,-7.4], h: 8, near: 1, color: 'd9d9dd' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd2ccbf',
      near: 0,
      at: [[-5.2,12,2.6,1.5,6.6,1,0],[3.2,12,2.8,1.5,6.8,1,0],[10.8,12,3.4,1.3,5.6,1.4,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd2ccbf',
      near: 1,
      at: [[-5.2,18.4,2.6,1.9,0.5,1.4,0],[3.2,18.6,2.8,1.9,0.5,1.4,0],[10.8,17.4,3.4,1.7,0.5,1.8,0],[-6.6,11,-4,1.2,6.2,1,0],[2.8,11,-4,1.2,6.2,1,0],[9.8,11,-4.4,1.2,6,1,0]]
    },
    { t: 'dormers', mass: 1, edges: [0,2], near: 2, n: 2, w: 1.2, h: 1.3, in: 0.8, roof: 'round' },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.2, steps: 2, head: 'round', hood: false },
    { t: 'steps', mass: 0, edge: 1, u: 0.3, w: 4, n: 10, h: 2.6, rise: 0.26, going: 0.34, near: 2 },
    { t: 'steps', mass: 0, edge: 3, u: 0.7, w: 4, n: 10, h: 2.6, rise: 0.26, going: 0.34, near: 2 },
    { t: 'door', mass: 0, edge: 9, w: 1.8, h: 3, steps: 3, head: 'round', hood: false, near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

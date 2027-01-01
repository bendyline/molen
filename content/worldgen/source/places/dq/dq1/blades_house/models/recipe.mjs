// Blades House: William B. Blades House in New Bern, a white Queen Anne house on a corner lot: a round corner tower with a tall slate cone, a second smaller cone at the side, broad gables, brick chimneys and a porch with paired columns on a brick base that wraps round both street sides. No building is mapped on the lot; size and turn are estimates that keep both streets free.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blades_house',
  title: 'Blades House',
  anchor: [-77.0388046,35.111102],
  heading: 0,
  description: 'William B. Blades House in New Bern, a white Queen Anne house on a corner lot: a round corner tower with a tall slate cone, a second smaller cone at the side, broad gables, brick chimneys and a porch with paired columns on a brick base that wraps round both street sides. No building is mapped on the lot; size and turn are estimates that keep both streets free.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: 8,
  front: 0,
  tone: {
    wall: 'eff0ec',
    wall2: 'e6e8e5',
    trim: 'f6f6f2',
    roof: '6f747b',
    base: '9c5f49',
    glass: '3d474b',
    door: '4a3a2e',
    metal: '4a4d50',
    gold: '5a4a3a'
  },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [1.41,-1.42,13.6,13,8] },
      h: 8.6,
      floors: [4.5,4.1],
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.6, lights: [1,2], surround: 'flat', glass: '3d474b', frame: 'f4f4f0' },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 42, over: 0.5, top: 14.4 }
    },
    {
      of: { rect: [-4.74,-5.11,6.6,7,8] },
      h: 8.6,
      floors: [4.5,4.1],
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 0.6, lights: [1,2], surround: 'flat', glass: '3d474b', frame: 'f4f4f0' },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 41, over: 0.55, gables: [3], verge: 'board', gableColor: 'e6e8e5' }
    },
    {
      of: { rect: [3.97,4.8,5.4,3,8] },
      h: 8.6,
      floors: [4.5,4.1],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1.05,
        h: 0.6,
        lights: [1,2],
        surround: 'flat',
        glass: '3d474b',
        frame: 'f4f4f0',
        n: 2
      },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 44, over: 0.5, gables: [0], verge: 'board', gableColor: 'e6e8e5' }
    },
    {
      of: { circle: [-4.01,2.67,3.5,14,0] },
      h: 8.8,
      floors: [4.6,4.2],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 0.95,
        h: 0.6,
        lights: [1,2],
        surround: 'flat',
        glass: '3d474b',
        frame: 'f4f4f0',
        n: 1,
        edge: 0.1
      },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'cone', rise: 3.6, over: 0.5 }
    },
    {
      of: { circle: [-4.01,2.67,2.15,12,0] },
      y: 9.6,
      h: 4.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 0.7,
        h: 0.5,
        lights: [1,2],
        surround: 'none',
        glass: '3d474b',
        frame: 'f4f4f0',
        n: 1,
        edge: 0.08
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'cone', rise: 6.6, over: 0.45, finial: 'spire' }
    },
    {
      of: { circle: [7.62,4.71,1.7,10,0] },
      h: 10.2,
      floors: [4.6,3.8,1.8],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 0.62,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        glass: '3d474b',
        frame: 'f4f4f0',
        n: 1,
        edge: 0.08,
        rows: { "2": { none: true } }
      },
      base: { h: 1, out: 0.08 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 4.4, over: 0.4, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-10.52,4.05,-9.96],[-12.55,4.05,4.5],[-8.65,5,1.21],[-7.15,5,-9.49]],
        [[-12.55,4.05,4.5],[-10.79,4.05,7.77],[-8.05,5,4.12],[-8.65,5,1.21]],
        [[-10.79,4.05,7.77],[-7.79,4.05,9.41],[-6.29,5,5.98],[-8.05,5,4.12]],
        [[-7.79,4.05,9.41],[8.85,4.05,11.75],[7.4,5,7.7],[-6.29,5,5.98]],
        [[8.85,4.05,11.75],[11.08,4.05,10.24],[7.91,5,6.97],[7.4,5,7.7]],
        [[11.08,4.05,10.24],[11.92,4.05,4.3],[8.35,5,3.8],[7.91,5,6.97]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      faces: [
        [[-10.12,3.5,-9.9],[-12.12,3.5,4.36],[-12.12,4.02,4.36],[-10.12,4.02,-9.9]],
        [[-12.12,3.5,4.36],[-10.45,3.5,7.52],[-10.45,4.02,7.52],[-12.12,4.02,4.36]],
        [[-10.45,3.5,7.52],[-7.53,3.5,9.04],[-7.53,4.02,9.04],[-10.45,4.02,7.52]],
        [[-7.53,3.5,9.04],[8.71,3.5,11.32],[8.71,4.02,11.32],[-7.53,4.02,9.04]],
        [[8.71,3.5,11.32],[10.71,3.5,9.99],[10.71,4.02,9.99],[8.71,4.02,11.32]],
        [[10.71,3.5,9.99],[11.52,3.5,4.24],[11.52,4.02,4.24],[10.71,4.02,9.99]]
      ]
    },
    {
      t: 'prism',
      slot: 'base',
      of: {
        ring: [[8.5,-7.29],[6.97,3.6],[11.52,4.24],[10.71,9.99],[8.71,11.32],[-7.53,9.04],[-10.45,7.52],[-12.12,4.36],[-10.12,-9.9]]
      },
      y: 0,
      h: 1,
      top: 'b9b4a8'
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'f6f6f2',
      lines: [
        [[-9.85,1,-9.7],[-9.85,3.55,-9.7],0.13],
        [[-9.91,1,-9.23],[-9.91,3.55,-9.23],0.13],
        [[-10.29,1,-6.54],[-10.29,3.55,-6.54],0.13],
        [[-10.36,1,-6.06],[-10.36,3.55,-6.06],0.13],
        [[-10.74,1,-3.37],[-10.74,3.55,-3.37],0.13],
        [[-10.8,1,-2.89],[-10.8,3.55,-2.89],0.13],
        [[-11.18,1,-0.2],[-11.18,3.55,-0.2],0.13],
        [[-11.25,1,0.28],[-11.25,3.55,0.28],0.13],
        [[-11.6,1,2.77],[-11.6,3.55,2.77],0.13],
        [[-11.67,1,3.25],[-11.67,3.55,3.25],0.13],
        [[-10.52,1,7],[-10.52,3.55,7],0.13],
        [[-10.04,1,7.07],[-10.04,3.55,7.07],0.13],
        [[-7.73,1,8.71],[-7.73,3.55,8.71],0.13],
        [[-7.25,1,8.78],[-7.25,3.55,8.78],0.13],
        [[-3.96,1,9.24],[-3.96,3.55,9.24],0.13],
        [[-3.49,1,9.3],[-3.49,3.55,9.3],0.13],
        [[-0.2,1,9.77],[-0.2,3.55,9.77],0.13],
        [[0.27,1,9.83],[0.27,3.55,9.83],0.13],
        [[3.56,1,10.3],[3.56,3.55,10.3],0.13],
        [[4.04,1,10.36],[4.04,3.55,10.36],0.13],
        [[7.72,1,10.88],[7.72,3.55,10.88],0.13],
        [[8.2,1,10.95],[8.2,3.55,10.95],0.13],
        [[10.56,1,8.92],[10.56,3.55,8.92],0.13],
        [[10.5,1,9.39],[10.5,3.55,9.39],0.13],
        [[11.15,1,4.76],[11.15,3.55,4.76],0.13],
        [[11.08,1,5.23],[11.08,3.55,5.23],0.13]
      ]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: 'f6f6f2',
      lines: [
        [[-9.88,1.25,-9.47],[-11.63,1.25,3.01],0.05],
        [[-9.88,1.85,-9.47],[-11.63,1.85,3.01],0.05],
        [[-7.49,1.25,8.74],[7.96,1.25,10.91],0.05],
        [[-7.49,1.85,8.74],[7.96,1.85,10.91],0.05],
        [[7.96,1.25,10.91],[10.53,1.25,9.15],0.05],
        [[7.96,1.85,10.91],[10.53,1.85,9.15],0.05],
        [[10.53,1.25,9.15],[11.11,1.25,5],0.05],
        [[10.53,1.85,9.15],[11.11,1.85,5],0.05]
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: 'b5aa98',
      at: [[-9.5,0,8.66,3,0.8,1,38],[-9.93,0,8.99,3,0.55,1,38],[-10.37,0,9.32,3,0.28,1,38]]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'f6f6f2',
      lines: [
        [[-8.53,5,-8.27],[-8.53,8.5,-8.27],0.13],
        [[-8.89,5,-5.69],[-8.89,8.5,-5.69],0.13],
        [[-9.26,5,-3.12],[-9.26,8.5,-3.12],0.13],
        [[-8.53,5.7,-8.27],[-9.26,5.7,-3.12],0.05],
        [[-8.53,6,-8.27],[-9.26,6,-3.12],0.05]
      ]
    },
    { t: 'boxes', near: 1, slot: 'trim', at: [[-8.4,8.4,-5.62,1.2,0.4,6.6,8]] },
    { t: 'window', near: 1, mass: 1, edge: 3, y: 9.7, w: 1.9, h: 1.3, lights: [3,1] },
    { t: 'dormers', near: 1, mass: 0, edge: 3, n: 1, w: 1.7, h: 1.9, in: 1.2, roof: 'round' },
    { t: 'door', near: 1, mass: 2, edge: 0, y: 1, w: 1.5, h: 2.5, color: '4a3a2e' },
    {
      t: 'chimneys',
      slot: 'base',
      color: '8a5c48',
      at: [[0.73,-0.91,17,1.1,1,8],[-1.63,-5.68,15.8,1.1,0.9,8],[7.63,-2.56,15.2,1,1,8]]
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

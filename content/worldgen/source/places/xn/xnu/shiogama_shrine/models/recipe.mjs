// Shiogama shrine: The two-storey gate of Shiogama Shrine at the head of the long stone stairs: vermilion posts and lattice bays with an open middle passage, a railed upper storey with white panels and gold fittings and a broad green copper hip-and-gable roof with lifted corners, with low corridors at both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shiogama_shrine',
  title: 'Shiogama shrine',
  anchor: [141.0124987,38.3184042],
  heading: -0.26555,
  description: 'The two-storey gate of Shiogama Shrine at the head of the long stone stairs: vermilion posts and lattice bays with an open middle passage, a railed upper storey with white panels and gold fittings and a broad green copper hip-and-gable roof with lifted corners, with low corridors at both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[7.28,-2.7],[7.22,2.41],[10.56,2.23],[10.72,9.96],[16.52,9.83],[16.2,-2.94]] },
    { ring: [[-11.03,2.27],[-7.4,2.25],[-7.62,-3.03],[-16.09,-2.91],[-15.97,8.23],[-10.92,8.07]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a23c2c', trim: 'e2dccd', roof: '8da596', base: '9b968a', glass: '2f2a26', door: 'a23c2c', gold: 'c9a24c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_copper', base: 'stone_granite', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,0,12.6,8,0] },
      h: 0.3,
      floors: 1,
      slot: 'base',
      color: '9b968a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,11.6,6.6,0] },
      y: 6,
      h: 3.6,
      floors: 1,
      color: 'a23c2c',
      face: { style: 'shoji', bay: 2.2, w: 1.5, h: 0.6, sillAt: 0.2, glass: '4a2a22', frame: 'e2dccd' },
      pilasters: { bay: 2.2, w: 0.34, d: 0.18, color: 'a23c2c' },
      base: false,
      roof: { type: 'irimoya', rise: 4.2, over: 2.7, lift: 1, gablet: 0.55, trim: '50604f', gableColor: 'a23c2c' }
    },
    {
      of: 'plan',
      h: 3,
      floors: 1,
      color: 'e2dccd',
      face: { style: 'slits', bay: 1.8, w: 1.1, h: 0.5, sillAt: 0.3 },
      pilasters: { bay: 1.8, w: 0.22, d: 0.1, color: 'a23c2c' },
      roof: { type: 'gable', pitch: 30, over: 0.6 }
    },
    {
      of: 'plan:1',
      h: 3,
      floors: 1,
      color: 'e2dccd',
      face: { style: 'slits', bay: 1.8, w: 1.1, h: 0.5, sillAt: 0.3 },
      pilasters: { bay: 1.8, w: 0.22, d: 0.1, color: 'a23c2c' },
      roof: { type: 'gable', pitch: 30, over: 0.6 }
    }
  ],
  parts: [
    { t: 'turned', at: [-5.6,-2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [-5.6,0], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [-5.6,2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [-1.9,-2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [-1.9,0], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [-1.9,2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [1.9,-2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [1.9,0], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [1.9,2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [5.6,-2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [5.6,0], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'turned', at: [5.6,2.8], layers: [[0.3,0.3],[4.8,0.3]], n: 6, color: 'a23c2c', near: 1 },
    { t: 'box', at: [-3.75,0.3,0], size: [3.4,4.2,4.8], color: '6a2a22', deg: 0 },
    { t: 'box', at: [-3.75,0.8,2.6], size: [3.3,2.3,0.16], color: '2f2a26', deg: 0, near: 1 },
    { t: 'box', at: [-4.95,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-4.35,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-3.15,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-2.55,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,3.4,2.62], size: [3.3,0.8,0.14], color: 'e2dccd', deg: 0, near: 1 },
    { t: 'box', at: [3.75,0.3,0], size: [3.4,4.2,4.8], color: '6a2a22', deg: 0 },
    { t: 'box', at: [3.75,0.8,2.6], size: [3.3,2.3,0.16], color: '2f2a26', deg: 0, near: 1 },
    { t: 'box', at: [2.55,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [3.15,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [3.75,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [4.35,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [4.95,0.8,2.72], size: [0.1,2.3,0.08], color: '8a7a5a', deg: 0, near: 1 },
    { t: 'box', at: [3.75,3.4,2.62], size: [3.3,0.8,0.14], color: 'e2dccd', deg: 0, near: 1 },
    { t: 'box', at: [0,4.6,0], size: [12.2,0.4,6.4], color: 'a23c2c', deg: 0 },
    { t: 'box', at: [0,5,0], size: [12.6,0.35,6.9], color: 'e2dccd', deg: 0, near: 1 },
    { t: 'box', at: [0,5.35,0], size: [13.4,0.3,7.8], color: 'a23c2c', deg: 0, near: 1 },
    { t: 'box', at: [0,5.65,0], size: [14,0.35,8.4], color: '3c2f28', deg: 0 },
    { t: 'box', at: [-5.6,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [-4.4799999999999995,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [-3.3599999999999994,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [-2.2399999999999993,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [-1.1199999999999992,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [8.881784197001252e-16,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [1.120000000000001,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [2.240000000000001,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [3.360000000000001,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [4.480000000000002,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    { t: 'box', at: [5.600000000000001,4.9,3.6], size: [0.32,0.5,0.5], color: 'c9a24c', deg: 0, near: 1 },
    {
      near: 1,
      t: 'rods',
      color: 'a23c2c',
      lines: [
        [[-6.9,7.05,4.1],[6.9,7.05,4.1],0.1],
        [[-6.9,6.55,4.1],[6.9,6.55,4.1],0.07],
        [[-6.9,6,4.1],[-6.9,7.2,4.1],0.08],
        [[-5.6454545454545455,6,4.1],[-5.6454545454545455,7.2,4.1],0.08],
        [[-4.390909090909091,6,4.1],[-4.390909090909091,7.2,4.1],0.08],
        [[-3.1363636363636362,6,4.1],[-3.1363636363636362,7.2,4.1],0.08],
        [[-1.8818181818181818,6,4.1],[-1.8818181818181818,7.2,4.1],0.08],
        [[-0.6272727272727279,6,4.1],[-0.6272727272727279,7.2,4.1],0.08],
        [[0.6272727272727279,6,4.1],[0.6272727272727279,7.2,4.1],0.08],
        [[1.8818181818181827,6,4.1],[1.8818181818181827,7.2,4.1],0.08],
        [[3.1363636363636367,6,4.1],[3.1363636363636367,7.2,4.1],0.08],
        [[4.390909090909091,6,4.1],[4.390909090909091,7.2,4.1],0.08],
        [[5.645454545454545,6,4.1],[5.645454545454545,7.2,4.1],0.08],
        [[6.9,6,4.1],[6.9,7.2,4.1],0.08]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: 'a23c2c',
      lines: [
        [[-6.9,7.05,-4.1],[6.9,7.05,-4.1],0.1],
        [[-6.9,6.55,-4.1],[6.9,6.55,-4.1],0.07],
        [[-6.9,6,-4.1],[-6.9,7.2,-4.1],0.08],
        [[-5.6454545454545455,6,-4.1],[-5.6454545454545455,7.2,-4.1],0.08],
        [[-4.390909090909091,6,-4.1],[-4.390909090909091,7.2,-4.1],0.08],
        [[-3.1363636363636362,6,-4.1],[-3.1363636363636362,7.2,-4.1],0.08],
        [[-1.8818181818181818,6,-4.1],[-1.8818181818181818,7.2,-4.1],0.08],
        [[-0.6272727272727279,6,-4.1],[-0.6272727272727279,7.2,-4.1],0.08],
        [[0.6272727272727279,6,-4.1],[0.6272727272727279,7.2,-4.1],0.08],
        [[1.8818181818181827,6,-4.1],[1.8818181818181827,7.2,-4.1],0.08],
        [[3.1363636363636367,6,-4.1],[3.1363636363636367,7.2,-4.1],0.08],
        [[4.390909090909091,6,-4.1],[4.390909090909091,7.2,-4.1],0.08],
        [[5.645454545454545,6,-4.1],[5.645454545454545,7.2,-4.1],0.08],
        [[6.9,6,-4.1],[6.9,7.2,-4.1],0.08]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: 'a23c2c',
      lines: [
        [[-6.9,7.05,-4.1],[-6.9,7.05,4.1],0.1],
        [[-6.9,6,-4.1],[-6.9,7.2,-4.1],0.08],
        [[-6.9,6,-2.7333333333333334],[-6.9,7.2,-2.7333333333333334],0.08],
        [[-6.9,6,-1.3666666666666667],[-6.9,7.2,-1.3666666666666667],0.08],
        [[-6.9,6,0],[-6.9,7.2,0],0.08],
        [[-6.9,6,1.3666666666666663],[-6.9,7.2,1.3666666666666663],0.08],
        [[-6.9,6,2.7333333333333334],[-6.9,7.2,2.7333333333333334],0.08],
        [[-6.9,6,4.1],[-6.9,7.2,4.1],0.08]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: 'a23c2c',
      lines: [
        [[6.9,7.05,-4.1],[6.9,7.05,4.1],0.1],
        [[6.9,6,-4.1],[6.9,7.2,-4.1],0.08],
        [[6.9,6,-2.7333333333333334],[6.9,7.2,-2.7333333333333334],0.08],
        [[6.9,6,-1.3666666666666667],[6.9,7.2,-1.3666666666666667],0.08],
        [[6.9,6,0],[6.9,7.2,0],0.08],
        [[6.9,6,1.3666666666666663],[6.9,7.2,1.3666666666666663],0.08],
        [[6.9,6,2.7333333333333334],[6.9,7.2,2.7333333333333334],0.08],
        [[6.9,6,4.1],[6.9,7.2,4.1],0.08]
      ]
    },
    { t: 'box', at: [-4.6,13.3,0], size: [0.5,0.9,0.9], color: 'c9a24c', deg: 0 },
    { t: 'box', at: [4.6,13.3,0], size: [0.5,0.9,0.9], color: 'c9a24c', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 9, h: 0.3, out: 1.5 },
    {
      t: 'turned',
      at: [-6.2,6.6],
      layers: [[0,0.55],[0.5,0.28],[1.5,0.24],[1.7,0.55],[2.2,0.55],[2.7,0.08]],
      n: 6,
      color: '9a978c',
      near: 1
    },
    {
      t: 'turned',
      at: [6.2,6.6],
      layers: [[0,0.55],[0.5,0.28],[1.5,0.24],[1.7,0.55],[2.2,0.55],[2.7,0.08]],
      n: 6,
      color: '9a978c',
      near: 1
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

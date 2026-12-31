// Shuxiang Temple: The Great Manjusri Hall of Shuxiang Temple on Mount Wutai: red walls and green lattice between columns, two tiers of grey tiled eaves edged in amber, painted brackets, a blue name board and two stone tablets in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shuxiang_temple',
  title: 'Shuxiang Temple',
  anchor: [113.5864721,39.00285014],
  heading: 8.13010235,
  description: 'The Great Manjusri Hall of Shuxiang Temple on Mount Wutai: red walls and green lattice between columns, two tiers of grey tiled eaves edged in amber, painted brackets, a blue name board and two stone tablets in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8372b', trim: 'b7813a', roof: '5d5f60', base: '99948a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'tile_glazed', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.3,0.1,15.6,9.6,0] },
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '99948a' }
    },
    {
      of: { rect: [-0.3,-0.1,13.4,7.6,0] },
      y: 0.7,
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.65, w: 2.1, h: 0.66, sillAt: 0.03, frame: '3d6a52', trim: '3d6a52', glass: '26302a' }
      },
      cornice: 'none',
      roof: { type: 'flared', rise: 3, over: 1.7, lift: 0.8, top: 1.5 }
    },
    {
      of: { rect: [-0.3,-0.1,11.4,5.6,0] },
      y: 6.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.3, over: 1.7, lift: 0.9, gableColor: 'a8372b' }
    }
  ],
  parts: [
    { t: 'box', at: [-6.85,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [-4.23,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [-1.61,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [1.01,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [3.63,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [6.25,0.7,3.85], size: [0.34,4.2,0.34], color: 'a8372b', deg: 0 },
    { t: 'box', at: [-0.3,4.88,3.82], size: [13.6,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [-0.3,4.7,3.84], size: [13.6,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-6.8,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-5.871,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.943,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.014,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.086,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.157,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.229,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.3,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0.629,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.557,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.486,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.414,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [4.343,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.271,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [6.2,5,4.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.3,8.180000000000001,2.82], size: [11.6,0.62,0.22], color: '33606a', deg: 0 },
    { t: 'box', at: [-0.3,8,2.84], size: [11.6,0.18,0.24], color: '8f9c7c', deg: 0 },
    { t: 'box', at: [-5.8,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-4.883,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.967,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-3.05,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-2.133,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-1.217,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.3,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [0.617,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [1.533,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [2.45,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [3.367,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [4.283,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [5.2,8.3,3.04], size: [0.34,0.42,0.3], color: '8f9c7c', deg: 0, near: 2 },
    { t: 'box', at: [-0.3,6.75,2.85], size: [11.4,0.6,0.12], color: '2f5560', deg: 0 },
    { t: 'box', at: [-0.3,4.55,4.65], size: [4.2,1.25,0.14], color: 'c9a33c', deg: 0 },
    { t: 'box', at: [-0.3,4.68,4.75], size: [3.9,1,0.08], color: '1f4790', deg: 0 },
    { t: 'box', at: [-1.65,4.9,4.81], size: [0.5,0.55,0.03], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [-0.75,4.9,4.81], size: [0.5,0.55,0.03], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [0.15,4.9,4.81], size: [0.5,0.55,0.03], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [1.05,4.9,4.81], size: [0.5,0.55,0.03], color: 'e0bd55', deg: 0, near: 2 },
    {
      t: 'turned',
      at: [-4.5,5.4],
      layers: [[3.7,0.12],[3.8400000000000003,0.34],[4.12,0.38],[4.38,0.3],[4.5,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [3.9,5.4],
      layers: [[3.7,0.12],[3.8400000000000003,0.34],[4.12,0.38],[4.38,0.3],[4.5,0.1]],
      color: 'b92d22',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-0.3,11.85,-0.1], size: [8.2,0.4675,0.45], color: '4a4c4e', deg: 0 },
    { t: 'box', at: [-4.4,11.9,-0.1], size: [0.4675,0.8925,0.55], color: '4a4c4e', deg: 0, near: 1 },
    { t: 'box', at: [-4.111,12.765,-0.1], size: [0.28900000000000003,0.3825,0.4], color: '4a4c4e', deg: 0, near: 1 },
    { t: 'box', at: [3.8,11.9,-0.1], size: [0.4675,0.8925,0.55], color: '4a4c4e', deg: 0, near: 1 },
    { t: 'box', at: [3.511,12.765,-0.1], size: [0.28900000000000003,0.3825,0.4], color: '4a4c4e', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-0.3,-0.1],
      layers: [[12,0.28900000000000003],[12.4675,0.3825],[12.8075,0.153],[13.105,0.23800000000000002],[13.7,0.04]],
      color: 'c9a33c',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-5.5,0,7.1], size: [1.5,0.6,1.1], color: '8a877e', deg: 0, near: 1 },
    { t: 'box', at: [-5.5,0.6,7.1], size: [1.1,3,0.45], color: 'b3ae9f', deg: 0 },
    { t: 'box', at: [-5.5,3.6,7.1], size: [1.35,0.8,0.55], color: 'a8a394', deg: 0, near: 1 },
    { t: 'box', at: [4.9,0,7.1], size: [1.5,0.6,1.1], color: '8a877e', deg: 0, near: 1 },
    { t: 'box', at: [4.9,0.6,7.1], size: [1.1,3,0.45], color: 'b3ae9f', deg: 0 },
    { t: 'box', at: [4.9,3.6,7.1], size: [1.35,0.8,0.55], color: 'a8a394', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 4, h: 0.7, n: 4, out: 0.35, color: '99948a' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

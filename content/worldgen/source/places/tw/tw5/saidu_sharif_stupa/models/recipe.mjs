// Saidu Sharif Stupa: Excavated Gandharan stupa terrace: the square stone plinth of the main stupa with a stair up one side and broken courses on top, and rows of small square bases of votive stupas with round drum stumps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saidu_sharif_stupa',
  title: 'Saidu Sharif Stupa',
  anchor: [72.36214568,34.75746878],
  heading: 1,
  description: 'Excavated Gandharan stupa terrace: the square stone plinth of the main stupa with a stair up one side and broken courses on top, and rows of small square bases of votive stupas with round drum stumps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a08d6e', trim: 'b3a284', roof: '8f8068', base: '7e6f58', glass: '332c22', door: '332c22' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [
    {
      of: { rect: [0,-6,18,18,0] },
      h: 3.8,
      face: 'blank',
      base: { h: 0.7, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-6,10.5,10.5,0] },
      y: 3.8,
      h: 0.7,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    { of: { rect: [1,-7,5,4.5,0] }, y: 4.5, h: 0.5, face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'box', at: [0,0,7.8], size: [3.6,0.32,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,7.3999999999999995], size: [3.6,0.64,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,7], size: [3.6,0.96,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,6.6], size: [3.6,1.28,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,6.199999999999999], size: [3.6,1.6,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,5.8], size: [3.6,1.92,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,5.3999999999999995], size: [3.6,2.24,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,5], size: [3.6,2.56,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,4.6], size: [3.6,2.88,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,4.199999999999999], size: [3.6,3.2,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,3.8], size: [3.6,3.52,0.45], color: 'bcae92' },
    { t: 'box', at: [0,0,3.3999999999999995], size: [3.6,3.84,0.45], color: 'bcae92' },
    { t: 'turned', at: [0,-6], layers: [[4.5,4],[5,3.9],[5,3.2],[5.5,3.1]], n: 16, color: '93836a' },
    {
      t: 'turned',
      at: [-9.5,8],
      layers: [[0,2.1920310216782974],[0.25,2.1920310216782974]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-9.5,8],
      layers: [[0.25,1.9798989873223332],[1.35,1.9798989873223332]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [-9.5,8],
      layers: [[1.35,1.1199999999999999],[1.6500000000000001,1.1199999999999999],[1.6500000000000001,0.84],[2.1,0.84]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [-9.5,13],
      layers: [[0,2.1920310216782974],[0.25,2.1920310216782974]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-9.5,13],
      layers: [[0.25,1.9798989873223332],[1.55,1.9798989873223332]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [-9.5,13],
      layers: [[1.55,1.1199999999999999],[1.85,1.1199999999999999],[1.85,0.84],[2.3,0.84]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [-5,10.5],
      layers: [[0,1.9091883092036783],[0.25,1.9091883092036783]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-5,10.5],
      layers: [[0.25,1.697056274847714],[1.25,1.697056274847714]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [-5,10.5],
      layers: [[1.25,0.96],[1.55,0.96],[1.55,0.72],[2,0.72]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [5,9],
      layers: [[0,2.0506096654409878],[0.25,2.0506096654409878]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [5,9],
      layers: [[0.25,1.8384776310850237],[1.45,1.8384776310850237]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    { t: 'turned', at: [5,9], layers: [[1.45,1.04],[1.75,1.04],[1.75,0.78],[2.2,0.78]], n: 10, near: 1, color: '93836a' },
    {
      t: 'turned',
      at: [9.5,8],
      layers: [[0,1.7677669529663689],[0.25,1.7677669529663689]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [9.5,8],
      layers: [[0.25,1.5556349186104048],[1.15,1.5556349186104048]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [9.5,8],
      layers: [[1.15,0.8800000000000001],[1.4500000000000002,0.8800000000000001],[1.4500000000000002,0.66],[1.9,0.66]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [9.5,13.5],
      layers: [[0,2.1920310216782974],[0.25,2.1920310216782974]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [9.5,13.5],
      layers: [[0.25,1.9798989873223332],[1.35,1.9798989873223332]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [9.5,13.5],
      layers: [[1.35,1.1199999999999999],[1.6500000000000001,1.1199999999999999],[1.6500000000000001,0.84],[2.1,0.84]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [4.5,14.5],
      layers: [[0,1.6263455967290592],[0.25,1.6263455967290592]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [4.5,14.5],
      layers: [[0.25,1.4142135623730951],[1.25,1.4142135623730951]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    { t: 'turned', at: [4.5,14.5], layers: [[1.25,0.8],[1.55,0.8],[1.55,0.6],[2,0.6]], n: 10, near: 1, color: '93836a' },
    {
      t: 'turned',
      at: [-4.5,16],
      layers: [[0,1.6263455967290592],[0.25,1.6263455967290592]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-4.5,16],
      layers: [[0.25,1.4142135623730951],[1.05,1.4142135623730951]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    { t: 'turned', at: [-4.5,16], layers: [[1.05,0.8],[1.35,0.8],[1.35,0.6],[1.8,0.6]], n: 10, near: 1, color: '93836a' },
    {
      t: 'turned',
      at: [14,2],
      layers: [[0,1.9091883092036783],[0.25,1.9091883092036783]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [14,2],
      layers: [[0.25,1.697056274847714],[1.25,1.697056274847714]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    { t: 'turned', at: [14,2], layers: [[1.25,0.96],[1.55,0.96],[1.55,0.72],[2,0.72]], n: 10, near: 1, color: '93836a' },
    {
      t: 'turned',
      at: [14,-5],
      layers: [[0,2.0506096654409878],[0.25,2.0506096654409878]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [14,-5],
      layers: [[0.25,1.8384776310850237],[1.45,1.8384776310850237]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [14,-5],
      layers: [[1.45,1.04],[1.75,1.04],[1.75,0.78],[2.2,0.78]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [-14,-1],
      layers: [[0,2.0506096654409878],[0.25,2.0506096654409878]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-14,-1],
      layers: [[0.25,1.8384776310850237],[1.25,1.8384776310850237]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [-14,-1],
      layers: [[1.25,1.04],[1.55,1.04],[1.55,0.78],[2,0.78]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    {
      t: 'turned',
      at: [-14,-9],
      layers: [[0,1.7677669529663689],[0.25,1.7677669529663689]],
      n: 4,
      deg: 45,
      color: '8a7b63'
    },
    {
      t: 'turned',
      at: [-14,-9],
      layers: [[0.25,1.5556349186104048],[1.35,1.5556349186104048]],
      n: 4,
      deg: 45,
      color: '9d8c6f'
    },
    {
      t: 'turned',
      at: [-14,-9],
      layers: [[1.35,0.8800000000000001],[1.6500000000000001,0.8800000000000001],[1.6500000000000001,0.66],[2.1,0.66]],
      n: 10,
      near: 1,
      color: '93836a'
    },
    { t: 'wall', path: [[-16,4],[-16,19],[-6,19]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[2,18.5],[15,18.5],[15,7]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[-8,5],[-3.5,5]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[-16,-14],[-16,-2]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[17,-13],[17,4]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[-2,12],[2,12]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[-12,-18],[10,-18]], h: 1, thick: 0.7, color: '8d7d63' },
    { t: 'wall', path: [[-8.4,-14.4],[8.4,-14.4],[8.4,2.4]], y: 3.8, h: 0.7, thick: 0.6, color: '8d7d63' }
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

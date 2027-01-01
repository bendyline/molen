// Catawba Two Kings Casino: The first Catawba Two Kings Casino at Kings Mountain: a long low prefabricated gaming hall in white with a red band, a flat roof with plant on it, a canopied entrance and the roadside sign with its red CASINO letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'catawba_two_kings_casino',
  title: 'Catawba Two Kings Casino',
  anchor: [-81.37232643,35.20191617],
  heading: -25.201,
  description: 'The first Catawba Two Kings Casino at Kings Mountain: a long low prefabricated gaming hall in white with a red band, a flat roof with plant on it, a canopied entrance and the roadside sign with its red CASINO letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-97.49,13.57],[-87.89,13.23],[-87.63,1.22],[-84.57,1.04],[-84.51,12.94],[-73.16,12.89],[-73.67,9.95],[-70.28,10.2],[-68.9,13],[92.64,13.51],[92.82,7.4],[97.41,7.4],[96.95,-2.52],[93.02,-2.76],[93.19,-4.83],[90.01,-5.52],[89.89,-10.43],[82.69,-10.03],[71.23,-10.31],[71.23,-5.73],[67.3,-5.42],[66.65,-10.31],[49.72,-10.45],[49.72,-5.87],[21.55,-6.18],[21.27,-13.6],[-15.73,-13.48],[-15.87,-5.73],[-41.77,-6.86],[-41.76,-11.44],[-70.49,-12.28],[-89.37,-12.27],[-88.79,-6.06],[-97.41,-6.07]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 8,
  tone: { wall: 'e2e0da', trim: 'a9372f', roof: '8c8c88', base: '6e6e6a', glass: '2c3a44', door: '26282a' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.22, frame: '55585a' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.04,
      y: 6.2,
      h: 1.4,
      color: 'a9372f',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'e2e0da',
      roof: { type: 'flat', parapet: 0.5, color: 'e4e5e2' }
    },
    {
      of: { rect: [3,9,22,10,0] },
      h: 9.2,
      floors: 1,
      color: '2c5a8a',
      face: { style: 'curtain', bay: 2.6 },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'band',
      corniceColor: 'e2e0da',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'roof',
      color: '4d5054',
      at: [[-42.5,7.62,4.3,54.6,0.12,15.6,0],[-5,7.62,8,20.4,0.12,9.6,0],[-79.2,7.62,4.4,12,0.12,14.4,0],[-91.8,7.62,4.4,9,0.12,14.4,0]]
    },
    { t: 'canopy', mass: 2, edge: 0, y: 3.8, w: 18, depth: 4, color: 'd8d6d0' },
    { t: 'sign', mass: 2, edge: 0, y: 6.4, h: 1.7, text: 'CASINO', color: 'd8342c', board: 'e8e6e0' },
    { t: 'box', at: [40,0,24], size: [11,0.9,2], color: '2a2a28' },
    { t: 'box', at: [37.2,0.9,24], size: [4.4,4.6,0.8], color: '1f4a80' },
    { t: 'box', at: [42.3,0.9,24], size: [5.4,4.6,0.3], color: 'd4d6d6' },
    { t: 'box', at: [42.3,4.4,24], size: [5.5,1.1,0.5], color: '2f7cc0' },
    { t: 'sign', at: [37.2,24.45], deg: 0, y: 2, h: 0.75, text: 'TWO\nKINGS', color: 'f2f2ee', w: 4 },
    { t: 'sign', at: [42,24.2], deg: 0, y: 5.7, h: 1.2, text: 'CASINO', color: 'c2322c', w: 6 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9cbc9',
      near: 1,
      at: [[-66,7.7,6,3.4,1.2,2.4,0],[-56.6,7.7,-1,3.4,1.2,2.4,0],[-47.2,7.7,6,3.4,1.2,2.4,0],[-37.8,7.7,-1,3.4,1.2,2.4,0],[-28.4,7.7,6,3.4,1.2,2.4,0],[-19,7.7,-1,3.4,1.2,2.4,0],[-9.599999999999994,7.7,6,3.4,1.2,2.4,0],[-0.20000000000000284,7.7,-1,3.4,1.2,2.4,0],[9.200000000000003,7.7,6,3.4,1.2,2.4,0],[24,7.7,-3,3.4,1.2,2.4,0],[34.2,7.7,3,3.4,1.2,2.4,0],[44.4,7.7,-3,3.4,1.2,2.4,0],[54.599999999999994,7.7,3,3.4,1.2,2.4,0],[64.8,7.7,-3,3.4,1.2,2.4,0],[75,7.7,3,3.4,1.2,2.4,0],[85.19999999999999,7.7,-3,3.4,1.2,2.4,0]]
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

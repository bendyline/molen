// Gongkar Chö Monastery: Gongkar Chö monastery: a broad Tibetan assembly building with battered whitewashed walls, black framed windows and a dark red frieze, an upper storey set back with red walls, and small gilded pavilion roofs and ornaments on top. The elevations are estimated: no photograph of the outside was available.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gongkar_cho_monastery',
  title: 'Gongkar Chö Monastery',
  anchor: [90.8130988,29.26786637],
  heading: -9.46232221,
  description: 'Gongkar Chö monastery: a broad Tibetan assembly building with battered whitewashed walls, black framed windows and a dark red frieze, an upper storey set back with red walls, and small gilded pavilion roofs and ornaments on top. The elevations are estimated: no photograph of the outside was available.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.63,6.91],[-26.34,7.17],[-26.64,16.88],[-21.11,17.01],[-21.83,29.3],[-9.25,29.82],[-8.99,23.52],[10.66,24.41],[11.09,18.68],[15.03,18.81],[15.42,11.74],[32.16,12.69],[33.31,-10.09],[21.28,-10.78],[21.75,-18.35],[13.1,-18.74],[13.7,-28.68],[0.6,-29.28],[0.04,-16.43],[-24.06,-17.54],[-24.79,-6.84],[-31.86,-7.23]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: {
    wall: 'd8d3c6',
    wall2: '6e2e2c',
    trim: '5c2826',
    roof: '9a8a72',
    roof2: 'c39a40',
    base: '8c8272',
    glass: '2a201c',
    door: '6a2a24',
    gold: 'c39a40'
  },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'gravel', roof2: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    { of: 'plan', h: 0.4, floors: 1, face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [2,-4,28,22,0] },
      y: 10.5,
      h: 5,
      floors: 1,
      color: 'e0dac8',
      face: { style: 'modern', bay: 4, w: 1.4, h: 0.45, frame: '2a2422' },
      cornice: 'band',
      corniceColor: '6e2e2c',
      base: false,
      roof: { type: 'flat', parapet: 0.7, coping: '6e2e2c' }
    },
    {
      of: { rect: [2,-20,12,8,0] },
      y: 10.5,
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.38, frame: '2a2422' },
      cornice: 'band',
      corniceColor: '2a2422',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: 'plan',
      h: 10.5,
      inset: 0.7,
      color: 'd8d3c6',
      top: '9a8a72',
      band: 1.7,
      bandColor: '6e2e2c',
      rows: [
        { y: 1.4, h: 1.1, w: 0.8, bay: 5, frame: '2a2422', hood: '8a3a32', color: '2a201c' },
        { y: 4.2, h: 2, w: 1.3, bay: 4.2, frame: '2a2422', hood: '8a3a32', color: '2a201c' },
        { y: 6.9, h: 1.7, w: 1.2, bay: 4.2, frame: '2a2422', hood: '8a3a32', color: '2a201c' }
      ]
    },
    { t: 'box', at: [2,17.6,-20], size: [6.3,1.8,4.199999999999999], color: '6e2e2c' },
    { t: 'prism', of: { rect: [2,-20,9,6,0] }, y: 19.400000000000002, h: 0.35, inset: 0, color: 'c39a40' },
    {
      t: 'prism',
      of: { rect: [2,-20,8.280000000000001,5.5200000000000005,0] },
      y: 19.75,
      h: 1.9,
      inset: 2.4000000000000004,
      color: 'c39a40',
      top: 'c39a40'
    },
    { t: 'finial', at: [2,-20], y: 21.6, kind: 'spire', h: 1.6, color: 'c39a40' },
    { t: 'box', at: [2,15.5,-3], size: [7.699999999999999,1.8,5.6], color: '6e2e2c' },
    { t: 'prism', of: { rect: [2,-3,11,8,0] }, y: 17.3, h: 0.35, inset: 0, color: 'c39a40' },
    {
      t: 'prism',
      of: { rect: [2,-3,10.120000000000001,7.36,0] },
      y: 17.65,
      h: 1.9,
      inset: 3.2,
      color: 'c39a40',
      top: 'c39a40'
    },
    { t: 'finial', at: [2,-3], y: 19.5, kind: 'spire', h: 1.6, color: 'c39a40' },
    {
      t: 'turned',
      at: [-10.5,6.2],
      layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]],
      color: 'c39a40',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [13.5,6.2],
      layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]],
      color: 'c39a40',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.5,-14],
      layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]],
      color: 'c39a40',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [15,-14], layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]], color: 'c39a40', n: 8, near: 1 },
    { t: 'turned', at: [-30,-6], layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]], color: 'c39a40', n: 8, near: 1 },
    {
      t: 'turned',
      at: [30.5,-8.5],
      layers: [[10.4,0.5],[11.8,0.5],[12,0.62],[12.15,0.2]],
      color: 'c39a40',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [1,22.5],
      layers: [[10.5,0.2],[11,0.2],[11.1,0.9],[11.5,0.9],[11.6,0.15]],
      color: 'c39a40',
      n: 12
    },
    { t: 'box', at: [0.9,0,25.4], size: [13,0.6,4], color: '8c8272' },
    { t: 'box', at: [-4.5,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [-2.3000000000000003,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [-0.20000000000000007,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [2,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [4.1000000000000005,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [6.300000000000001,0.6,26.7], size: [0.45,5,0.45], color: '8a2e28' },
    { t: 'box', at: [0.9,5.6,25.2], size: [13,0.9,4], color: '2a2422' },
    { t: 'box', at: [0.9,6.5,25.2], size: [13.6,0.4,4.6], color: 'c39a40' },
    { t: 'box', at: [0.9,0.6,23.55], size: [12,4.8,0.25], color: '6e2e2c' },
    { t: 'box', at: [0.9,0.6,23.72], size: [2.6,3.8,0.12], color: '4a1e1a' },
    { t: 'steps', at: [0.9,28], deg: 0, w: 7, h: 0.6, n: 4, out: 0.4, color: '8c8272' }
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

// Tainan Judicial Museum: The former Tainan District Court of 1914, now the Judicial Museum: a long red brick building with pale stone trim and dark slate mansard roofs, an entrance portico of banded stone columns under a pediment, a gabled west pavilion and a domed octagonal tower toward the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tainan_judicial_museum',
  title: 'Tainan Judicial Museum',
  anchor: [120.2011572,22.98924533],
  heading: 12.529,
  description: 'The former Tainan District Court of 1914, now the Judicial Museum: a long red brick building with pale stone trim and dark slate mansard roofs, an entrance portico of banded stone columns under a pediment, a gabled west pavilion and a domed octagonal tower toward the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.66,25.9],[-14.75,9.03],[-27.43,9.02],[-27.45,2.56],[-5.78,2.52],[-5.9,4.52],[16.1,4.7],[16.28,-2.1],[67.15,-1.3],[67.51,-17.42],[50.24,-17.81],[50.33,-21.21],[35.34,-21.54],[35.46,-18.47],[15.99,-18.64],[16.05,-23.45],[2.78,-23.59],[2.9,-25.59],[-7.03,-25.92],[-7.17,-22.79],[-40.45,-23],[-40.66,-25.2],[-62.12,-25.5],[-62.33,5.24],[-67.4,5.24],[-67.34,25.77]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 19,
  tone: { wall: '96564a', trim: 'c6bfae', roof: '50575e', base: 'a39c8c', glass: '3a474f', door: '2f2a26' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.6,
        h: 0.62,
        sillAt: 0.24,
        lights: [3,4],
        frame: 'd8d2c2',
        surround: 'arch',
        trim: 'c6bfae'
      },
      base: { h: 1.6, out: 0.15, color: 'a39c8c' },
      cornice: 'classical',
      corniceColor: 'c6bfae',
      quoins: 'c6bfae',
      roof: { type: 'mansard', lower: 2.4, lowerRise: 3.2, upper: 8, over: 0.3 }
    },
    {
      of: { rect: [-55,-23.4,11,5,0] },
      y: 0.02,
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 3, w: 1.3, h: 0.62, surround: 'arch', trim: 'c6bfae' },
      base: { h: 1.6, out: 0.1, color: 'a39c8c' },
      cornice: 'classical',
      corniceColor: 'c6bfae',
      quoins: 'c6bfae',
      roof: { type: 'gable', pitch: 27, over: 0.4, gables: [0,2], gableColor: 'b9b1a0' }
    },
    {
      of: { rect: [-2,-23.4,14.6,5,0] },
      y: 0.02,
      h: 11,
      floors: [6,4],
      color: 'aaa393',
      face: { style: 'classical', bay: 3.4, n: 3, w: 1.3, h: 0.6 },
      base: { h: 1.2, out: 0.1 },
      cornice: 'classical',
      corniceColor: 'c6bfae',
      roof: { type: 'mansard', lower: 2, lowerRise: 3, upper: 6 }
    },
    {
      of: { circle: [43,-14,6.2,8,22.5] },
      y: 0.02,
      h: 16.5,
      floors: [9,3,4.5],
      face: { style: 'arched', bay: 3.2, n: 1, w: 1.5, h: 0.7, surround: 'arch', trim: 'c6bfae' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'c6bfae',
      base: false,
      roof: { type: 'dome', rise: 6.4, color: '8a5a4a' }
    }
  ],
  parts: [
    { t: 'cupola', at: [43,-14], y: 22.4, r: 1.5, drum: 2.2, rise: 1.4, n: 8, dome: '8a5a4a', color: 'c6bfae' },
    { t: 'finial', at: [43,-14], y: 26, h: 1.6, kind: 'spire', color: '8a7a4a' },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      w: 13.4,
      depth: 3.2,
      h: 9.8,
      n: 4,
      r: 0.5,
      order: 'corinthian',
      ped: 3.4,
      color: 'bdb6a4'
    },
    { t: 'column', near: 1, at: [-7,-28.6], y: 0.5, h: 8.1, r: 0.46, order: 'corinthian', color: 'bdb6a4' },
    { t: 'column', near: 1, at: [3,-28.6], y: 0.5, h: 8.1, r: 0.46, order: 'corinthian', color: 'bdb6a4' },
    { t: 'turned', near: 2, at: [-8.2,-28.6], color: 'cfc9b8', layers: [[2.2,0.6],[2.6500000000000004,0.6]] },
    { t: 'turned', near: 2, at: [-8.2,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [-8.2,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    { t: 'turned', near: 2, at: [-7,-28.6], color: 'cfc9b8', layers: [[2.2,0.6],[2.6500000000000004,0.6]] },
    { t: 'turned', near: 2, at: [-7,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [-7,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    { t: 'turned', near: 2, at: [-4.07,-28.6], color: 'cfc9b8', layers: [[2.2,0.6],[2.6500000000000004,0.6]] },
    { t: 'turned', near: 2, at: [-4.07,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [-4.07,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    {
      t: 'turned',
      near: 2,
      at: [0.06999999999999984,-28.6],
      color: 'cfc9b8',
      layers: [[2.2,0.6],[2.6500000000000004,0.6]]
    },
    { t: 'turned', near: 2, at: [0.06999999999999984,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [0.06999999999999984,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    { t: 'turned', near: 2, at: [3,-28.6], color: 'cfc9b8', layers: [[2.2,0.6],[2.6500000000000004,0.6]] },
    { t: 'turned', near: 2, at: [3,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [3,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    { t: 'turned', near: 2, at: [4.2,-28.6], color: 'cfc9b8', layers: [[2.2,0.6],[2.6500000000000004,0.6]] },
    { t: 'turned', near: 2, at: [4.2,-28.6], color: 'cfc9b8', layers: [[3.6,0.6],[4.05,0.6]] },
    { t: 'turned', near: 2, at: [4.2,-28.6], color: 'cfc9b8', layers: [[5,0.6],[5.45,0.6]] },
    { t: 'door', mass: 2, edge: 2, w: 2.6, h: 4.2 },
    { t: 'clock', mass: 1, edge: 2, r: 0.6, y: 10 }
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

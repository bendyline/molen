// Bent's Fort: Bent’s Old Fort, the rebuilt adobe trading post on the Arkansas: high tan walls round a plaza with a porch of peeled posts, a round tower at two opposite corners, a lookout over the gate and upper rooms on the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bents_fort',
  title: 'Bent\'s Fort',
  anchor: [-103.4295515,38.0405229],
  heading: 29,
  description: 'Bent’s Old Fort, the rebuilt adobe trading post on the Arkansas: high tan walls round a plaza with a porch of peeled posts, a round tower at two opposite corners, a lookout over the gate and upper rooms on the walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  ground: false,
  tone: { wall: 'b49977', wall2: 'a88d6c', roof: '9d8564', base: 'a88d6c', trim: 'a88d6c', door: '4f3d2c', glass: '2e2b27' },
  mat: { wall: 'earth_adobe', wall2: 'earth_adobe', roof: 'earth_adobe' },
  masses: [
    {
      of: { rect: [-4.3,-26.1,41.4,6.2,0] },
      y: 0.02,
      h: 4.6,
      face: { style: 'slits', bay: 7, w: 0.45, h: 0.2, sillAt: 0.55 },
      faces: { "0": { style: 'cottage', bay: 3.6, w: 0.9, h: 1.3, sillAt: 0.25, frame: '6b5540' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-20.4,-9.5,9.2,27,0] },
      y: 0.02,
      h: 4.6,
      face: { style: 'slits', bay: 7, w: 0.45, h: 0.2, sillAt: 0.55 },
      faces: { "0": { style: 'cottage', bay: 3.6, w: 0.9, h: 1.3, sillAt: 0.25, frame: '6b5540' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6.75,-9.5,6.1,27,0] },
      y: 0.02,
      h: 4.6,
      face: { style: 'slits', bay: 7, w: 0.45, h: 0.2, sillAt: 0.55 },
      faces: { "0": { style: 'cottage', bay: 3.6, w: 0.9, h: 1.3, sillAt: 0.25, frame: '6b5540' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.6,7.5,34.8,7,0] },
      y: 0.02,
      h: 4.6,
      face: { style: 'slits', bay: 7, w: 0.45, h: 0.2, sillAt: 0.55 },
      faces: { "0": { style: 'cottage', bay: 3.6, w: 0.9, h: 1.3, sillAt: 0.25, frame: '6b5540' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-20.3,-18,9,13,0] },
      y: 4.55,
      h: 3,
      face: { style: 'cottage', bay: 3.4, w: 0.8, h: 0.9, sillAt: 0.3, frame: '6b5540' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-4,-27,6.4,4.2,0] },
      y: 4.55,
      h: 2.6,
      face: { style: 'cottage', bay: 2.4, w: 0.8, h: 0.9, frame: '6b5540' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-4,-27,3,2.6,0] },
      y: 7.1,
      h: 2,
      face: { style: 'cottage', bay: 1.4, w: 0.8, h: 0.9, frame: '6b5540' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 18, over: 0.3, color: '6b5540' }
    }
  ],
  parts: [
    { t: 'wall', path: [[-25,10.8],[-24.8,-29],[16.6,-28.9]], h: 0.6, thick: 0.5, y: 4.55, color: 'b49977' },
    {
      t: 'wall',
      path: [[16.6,-26.2],[28.6,25.2],[14,25.2],[13.7,30.9],[-25.5,30.7],[-25.3,10]],
      h: 4.2,
      thick: 0.8,
      color: 'b49977'
    },
    { t: 'wall', path: [[9.6,2],[9.8,11]], h: 4.2, thick: 0.8, color: 'b49977' },
    { t: 'wall', path: [[9.5,25.2],[-25,24.8]], h: 3, thick: 0.5, color: 'a88d6c' },
    { t: 'turned', at: [15.9,-29.2], color: 'b49977', layers: [[0,3.25],[6.6,3.1],[6.619999999999999,2.95]] },
    { t: 'box', at: [19.05,5,-29.2], size: [0.25,0.6,0.45], color: '3a2f25', deg: 0, near: 2 },
    { t: 'box', at: [16.87,5,-26.2], size: [0.25,0.6,0.45], color: '3a2f25', deg: -72, near: 2 },
    { t: 'box', at: [13.35,5,-27.35], size: [0.25,0.6,0.45], color: '3a2f25', deg: -144, near: 2 },
    { t: 'box', at: [13.35,5,-31.05], size: [0.25,0.6,0.45], color: '3a2f25', deg: -216, near: 2 },
    { t: 'box', at: [16.87,5,-32.2], size: [0.25,0.6,0.45], color: '3a2f25', deg: -288, near: 2 },
    { t: 'turned', at: [-26.4,25.2], color: 'b49977', layers: [[0,3.55],[6.6,3.4],[6.619999999999999,3.25]] },
    { t: 'box', at: [-22.95,5,25.2], size: [0.25,0.6,0.45], color: '3a2f25', deg: 0, near: 2 },
    { t: 'box', at: [-25.33,5,28.48], size: [0.25,0.6,0.45], color: '3a2f25', deg: -72, near: 2 },
    { t: 'box', at: [-29.19,5,27.23], size: [0.25,0.6,0.45], color: '3a2f25', deg: -144, near: 2 },
    { t: 'box', at: [-29.19,5,23.17], size: [0.25,0.6,0.45], color: '3a2f25', deg: -216, near: 2 },
    { t: 'box', at: [-25.33,5,21.92], size: [0.25,0.6,0.45], color: '3a2f25', deg: -288, near: 2 },
    { t: 'box', at: [-4,0,-29.25], size: [3.2,3.4,0.14], color: '2b221a', deg: 0 },
    { t: 'box', at: [-4,3.4,-29.6], size: [4.6,0.28,1], color: '6b5540', deg: 0 },
    { t: 'rods', color: '5a4a38', lines: [[[-2,9,-27],[-2,16,-27],0.09]] },
    { t: 'turned', at: [-24,-1], color: 'b49977', layers: [[4.6,0.9],[7.4,0.55]] },
    { t: 'turned', at: [8.5,0.5], color: 'b49977', layers: [[4.6,0.9],[7.4,0.55]] },
    { t: 'turned', at: [-12,9.5], color: 'b49977', layers: [[4.6,0.9],[7.4,0.55]] },
    { t: 'box', at: [-6.2,2.95,-22], size: [18.6,0.3,2], color: 'a88d6c', deg: 0 },
    {
      t: 'boxes',
      color: '6b5540',
      near: 1,
      at: [[-15.4,0,-21.05,0.26,2.9,0.26],[-12.77,0,-21.05,0.26,2.9,0.26],[-10.14,0,-21.05,0.26,2.9,0.26],[-7.51,0,-21.05,0.26,2.9,0.26],[-4.89,0,-21.05,0.26,2.9,0.26],[-2.26,0,-21.05,0.26,2.9,0.26],[0.37,0,-21.05,0.26,2.9,0.26],[3,0,-21.05,0.26,2.9,0.26]]
    },
    { t: 'box', at: [2.6,2.95,-10.4], size: [1.9,0.3,21], color: 'a88d6c', deg: 0 },
    {
      t: 'boxes',
      color: '6b5540',
      near: 1,
      at: [[1.9,0,-20,0.26,2.9,0.26],[1.9,0,-17.14,0.26,2.9,0.26],[1.9,0,-14.29,0.26,2.9,0.26],[1.9,0,-11.43,0.26,2.9,0.26],[1.9,0,-8.57,0.26,2.9,0.26],[1.9,0,-5.71,0.26,2.9,0.26],[1.9,0,-2.86,0.26,2.9,0.26],[1.9,0,0,0.26,2.9,0.26]]
    },
    { t: 'box', at: [-14.7,2.95,-8.1], size: [1.9,0.3,24], color: 'a88d6c', deg: 0 },
    {
      t: 'boxes',
      color: '6b5540',
      near: 1,
      at: [[-13.9,0,-20,0.26,2.9,0.26],[-13.9,0,-17.13,0.26,2.9,0.26],[-13.9,0,-14.25,0.26,2.9,0.26],[-13.9,0,-11.38,0.26,2.9,0.26],[-13.9,0,-8.5,0.26,2.9,0.26],[-13.9,0,-5.63,0.26,2.9,0.26],[-13.9,0,-2.75,0.26,2.9,0.26],[-13.9,0,0.13,0.26,2.9,0.26],[-13.9,0,3,0.26,2.9,0.26]]
    },
    { t: 'box', at: [-6.2,2.95,3.1], size: [14.9,0.3,1.9], color: 'a88d6c', deg: 0 },
    {
      t: 'boxes',
      color: '6b5540',
      near: 1,
      at: [[-13,0,2.3,0.26,2.9,0.26],[-10.2,0,2.3,0.26,2.9,0.26],[-7.4,0,2.3,0.26,2.9,0.26],[-4.6,0,2.3,0.26,2.9,0.26],[-1.8,0,2.3,0.26,2.9,0.26],[1,0,2.3,0.26,2.9,0.26]]
    },
    {
      t: 'boxes',
      color: '6b5540',
      near: 2,
      at: [[-22.38,3.9,-29.45,0.22,0.22,0.55],[-21.13,3.9,-29.44,0.22,0.22,0.55],[-19.88,3.9,-29.43,0.22,0.22,0.55],[-18.63,3.9,-29.42,0.22,0.22,0.55],[-17.38,3.9,-29.41,0.22,0.22,0.55],[-16.13,3.9,-29.4,0.22,0.22,0.55],[-14.88,3.9,-29.4,0.22,0.22,0.55],[-13.63,3.9,-29.39,0.22,0.22,0.55],[-12.38,3.9,-29.38,0.22,0.22,0.55],[-11.13,3.9,-29.37,0.22,0.22,0.55],[-9.88,3.9,-29.36,0.22,0.22,0.55],[-8.63,3.9,-29.35,0.22,0.22,0.55]]
    },
    {
      t: 'boxes',
      color: '6b5540',
      near: 2,
      at: [[0.61,3.9,-29.23,0.22,0.22,0.55],[1.83,3.9,-29.18,0.22,0.22,0.55],[3.06,3.9,-29.14,0.22,0.22,0.55],[4.28,3.9,-29.09,0.22,0.22,0.55],[5.5,3.9,-29.05,0.22,0.22,0.55],[6.72,3.9,-29.01,0.22,0.22,0.55],[7.94,3.9,-28.96,0.22,0.22,0.55],[9.17,3.9,-28.92,0.22,0.22,0.55],[10.39,3.9,-28.87,0.22,0.22,0.55]]
    },
    {
      t: 'boxes',
      color: '6b5540',
      near: 2,
      at: [[-25.25,3.9,-21.05,0.55,0.22,0.22],[-25.26,3.9,-19.16,0.55,0.22,0.22],[-25.27,3.9,-17.27,0.55,0.22,0.22],[-25.27,3.9,-15.38,0.55,0.22,0.22],[-25.28,3.9,-13.48,0.55,0.22,0.22],[-25.29,3.9,-11.59,0.55,0.22,0.22],[-25.3,3.9,-9.7,0.55,0.22,0.22],[-25.3,3.9,-7.8,0.55,0.22,0.22],[-25.31,3.9,-5.91,0.55,0.22,0.22],[-25.32,3.9,-4.02,0.55,0.22,0.22],[-25.33,3.9,-2.13,0.55,0.22,0.22],[-25.33,3.9,-0.23,0.55,0.22,0.22],[-25.34,3.9,1.66,0.55,0.22,0.22],[-25.35,3.9,3.55,0.55,0.22,0.22]]
    },
    {
      t: 'boxes',
      color: '6b5540',
      near: 2,
      at: [[17.89,3.5,-23,0.55,0.22,0.22],[18.37,3.5,-21,0.55,0.22,0.22],[18.85,3.5,-19,0.55,0.22,0.22],[19.33,3.5,-17,0.55,0.22,0.22],[19.81,3.5,-15,0.55,0.22,0.22],[20.29,3.5,-13,0.55,0.22,0.22],[20.76,3.5,-11,0.55,0.22,0.22],[21.24,3.5,-9,0.55,0.22,0.22],[21.72,3.5,-7,0.55,0.22,0.22],[22.2,3.5,-5,0.55,0.22,0.22],[22.68,3.5,-3,0.55,0.22,0.22],[23.16,3.5,-1,0.55,0.22,0.22],[23.64,3.5,1,0.55,0.22,0.22],[24.12,3.5,3,0.55,0.22,0.22],[24.6,3.5,5,0.55,0.22,0.22],[25.08,3.5,7,0.55,0.22,0.22],[25.56,3.5,9,0.55,0.22,0.22],[26.04,3.5,11,0.55,0.22,0.22],[26.51,3.5,13,0.55,0.22,0.22],[26.99,3.5,15,0.55,0.22,0.22],[27.47,3.5,17,0.55,0.22,0.22],[27.95,3.5,19,0.55,0.22,0.22],[28.43,3.5,21,0.55,0.22,0.22],[28.91,3.5,23,0.55,0.22,0.22]]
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

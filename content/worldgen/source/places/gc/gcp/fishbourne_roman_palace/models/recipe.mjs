// Fishbourne Roman Palace: Fishbourne Roman Palace: the long modern cover building over the north wing, glazed between white posts under a row of low gables, facing the replanted formal garden with its clipped box hedges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fishbourne_roman_palace',
  title: 'Fishbourne Roman Palace',
  anchor: [-0.80911227,50.8364428],
  heading: 0,
  description: 'Fishbourne Roman Palace: the long modern cover building over the north wing, glazed between white posts under a row of low gables, facing the replanted formal garden with its clipped box hedges.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e2e0d8', trim: 'eeeeea', roof: 'c6c6c0', base: '8a857a', glass: '33434c' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-33.83,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [-25.689999999999998,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [-17.549999999999997,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [-9.409999999999997,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [-1.269999999999996,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [6.8700000000000045,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [15.010000000000005,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [23.150000000000006,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [31.29,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    },
    {
      of: { rect: [39.430000000000014,-16.6,8.14,22,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', w: 1.6, h: 0.62, bay: 2, sillAt: 0.14, frame: 'eeeeea' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '55463a' }
    }
  ],
  parts: [
    { t: 'box', at: [2.8,3,-4.3], size: [82,0.22,3.2], color: 'c6c6c0', deg: 0 },
    { t: 'box', at: [-37.4,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-34.42,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-31.439999999999998,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-28.46,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-25.479999999999997,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-22.5,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-19.52,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-16.54,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-13.559999999999999,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-10.579999999999998,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-7.599999999999998,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-4.619999999999997,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-1.6400000000000006,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [1.3400000000000034,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [4.32,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [7.300000000000004,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [10.280000000000001,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [13.259999999999998,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [16.240000000000002,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [19.22,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [22.200000000000003,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [25.18,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [28.160000000000004,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [31.140000000000008,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [34.12,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [37.1,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [40.080000000000005,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [43.059999999999995,0,-3], size: [0.18,3.05,0.18], color: 'eeeeea', deg: 0 },
    { t: 'box', at: [-22,0,2.5], size: [34,0.8,1.4], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [-22,0,34], size: [34,0.8,1.4], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [-5.399999999999999,0,18.25], size: [1.4,0.8,30], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [-38.6,0,18.25], size: [1.4,0.8,30], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [-35,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-35,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-31.3,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-31.3,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-27.6,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-27.6,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-23.9,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-23.9,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-20.2,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-20.2,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-16.5,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-16.5,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-12.799999999999997,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-12.799999999999997,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-9.099999999999998,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-9.099999999999998,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [22,0,2.5], size: [34,0.8,1.4], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [22,0,34], size: [34,0.8,1.4], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [5.399999999999999,0,18.25], size: [1.4,0.8,30], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [38.6,0,18.25], size: [1.4,0.8,30], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [9,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [9,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [12.7,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [12.7,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [16.4,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [16.4,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [20.1,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [20.1,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [23.8,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [23.8,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [27.5,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [27.5,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,0,6.6], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,0,30], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [34.900000000000006,0,7.699999999999999], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [34.900000000000006,0,28.9], size: [2.8,0.6,1], color: '4a6a32', deg: 0, near: 1 },
    { t: 'box', at: [-4,0,18], size: [1.1,0.8,31], color: '3f5c2c', deg: 0 },
    { t: 'box', at: [4,0,18], size: [1.1,0.8,31], color: '3f5c2c', deg: 0 },
    { t: 'turned', at: [-12,14], slot: 'roof2', color: '34502a', layers: [[0,0.6],[1.2,1.1],[5.2,0.05]] }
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

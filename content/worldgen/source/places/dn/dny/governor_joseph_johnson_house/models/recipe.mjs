// Governor Joseph Johnson House: Two-storey taupe frame house remodelled in Italianate style: tall white-framed windows, a deep bracketed cornice, a low hip roof with a brick chimney and a small porch with a railed balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'governor_joseph_johnson_house',
  title: 'Governor Joseph Johnson House',
  anchor: [-80.25879852,39.28539608],
  heading: 6.34,
  description: 'Two-storey taupe frame house remodelled in Italianate style: tall white-framed windows, a deep bracketed cornice, a low hip roof with a brick chimney and a small porch with a railed balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8917c', trim: 'eeeadf', roof: '55514e', base: '8a7a6c', glass: '3a3a42', door: '4a2e22' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-9.2,4.2],[-6.1,4.3],[-6.3,8.1],[5.8,8.5],[6.2,-2.4],[9.2,-2.5],[9.3,-8.3],[-8.9,-8.9]] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.8,
        w: 1.25,
        h: 0.66,
        sillAt: 0.18,
        frame: 'f2efe6',
        trim: 'f2efe6',
        head: 'flat',
        surround: 'lintel'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 22, over: 0.9 }
    }
  ],
  parts: [
    { t: 'box', at: [-5.7,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [-4.15,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [-2.6,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [-1.0499999999999998,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [0.5,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [2.05,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [3.6000000000000005,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [5.1499999999999995,6.55,8.6], size: [0.18,0.8,0.45], color: 'eeeadf', deg: -1.9, near: 1 },
    { t: 'box', at: [-7.9,0,6.4], size: [3.4,0.6,3.8], color: '8a7a6c', deg: 0 },
    { t: 'turned', at: [-9.4,8.1], layers: [[0.6,0.13],[3.5,0.13]], n: 8, color: 'f2efe6' },
    { t: 'turned', at: [-8.9,8.1], layers: [[0.6,0.13],[3.5,0.13]], n: 8, color: 'f2efe6' },
    { t: 'turned', at: [-6.9,8.2], layers: [[0.6,0.13],[3.5,0.13]], n: 8, color: 'f2efe6' },
    { t: 'turned', at: [-6.4,8.2], layers: [[0.6,0.13],[3.5,0.13]], n: 8, color: 'f2efe6' },
    { t: 'turned', at: [-9.4,4.7], layers: [[0.6,0.13],[3.5,0.13]], n: 8, color: 'f2efe6' },
    { t: 'box', at: [-7.9,3.5,6.4], size: [3.6,0.45,4], color: 'eeeadf', deg: 0 },
    { t: 'box', at: [-7.9,4.9,8.3], size: [3.5,0.12,0.12], color: 'f2efe6', deg: 0 },
    { t: 'box', at: [-9.6,4.9,6.4], size: [0.12,0.12,3.9], color: 'f2efe6', deg: 0 },
    { t: 'box', at: [-9.55,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.22,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-8.89,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-8.56,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-8.23,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-7.9,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-7.57,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-7.24,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-6.91,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-6.58,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-6.25,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,4.7], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,5.1000000000000005], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,5.5], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,5.9], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,6.300000000000001], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,6.7], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,7.1000000000000005], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,7.5], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,7.9], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'box', at: [-9.6,3.95,8.3], size: [0.09,0.95,0.09], color: 'f2efe6', deg: 0, near: 2 },
    { t: 'door', x: 1.5, w: 1.2, h: 2.6, y: 0.6 },
    { t: 'chimneys', at: [[1,-2,11.6,1.2,0.8]], color: '9a5040' },
    { t: 'wall', path: [[-11,11],[8,11.4],[11,11.4]], h: 0.2, thick: 0.2, color: '2a2a2c', near: 2 },
    { t: 'box', at: [-10.8,0,11.02], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-10.3,0,11.03], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-9.8,0,11.04], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-9.3,0,11.049999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-8.8,0,11.059999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-8.3,0,11.07], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-7.800000000000001,0,11.08], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-7.300000000000001,0,11.09], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-6.800000000000001,0,11.1], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-6.300000000000001,0,11.11], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-5.800000000000001,0,11.12], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-5.300000000000001,0,11.129999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-4.800000000000001,0,11.139999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-4.300000000000001,0,11.15], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-3.8000000000000007,0,11.16], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-3.3000000000000007,0,11.17], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-2.8000000000000007,0,11.18], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-2.3000000000000007,0,11.19], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-1.8000000000000007,0,11.2], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-1.3000000000000007,0,11.209999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-0.8000000000000007,0,11.219999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [-0.3000000000000007,0,11.23], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [0.1999999999999993,0,11.24], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [0.6999999999999993,0,11.25], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [1.1999999999999993,0,11.26], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [1.6999999999999993,0,11.27], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [2.1999999999999993,0,11.28], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [2.6999999999999993,0,11.29], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [3.1999999999999993,0,11.299999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [3.6999999999999993,0,11.309999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [4.199999999999999,0,11.32], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [4.699999999999999,0,11.33], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [5.199999999999999,0,11.34], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [5.699999999999999,0,11.35], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [6.199999999999999,0,11.36], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [6.699999999999999,0,11.37], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [7.199999999999999,0,11.379999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [7.699999999999999,0,11.389999999999999], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [8.2,0,11.4], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [8.7,0,11.41], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [9.2,0,11.42], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [9.7,0,11.43], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [10.2,0,11.44], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 },
    { t: 'box', at: [10.7,0,11.45], size: [0.06,1.2,0.06], color: '26262a', deg: 0, near: 2 }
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

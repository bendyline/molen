// Balaputradeva Museum: The two Rumah Limas at the Balaputra Dewa state museum in Palembang, the house shown on the 10,000 rupiah note: long dark timber houses raised on posts, with red floor beams, red stairs and tall two-slope terracotta tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balaputradeva_museum',
  title: 'Balaputradeva Museum',
  anchor: [104.73066212,-2.95089981],
  heading: 63.435,
  description: 'The two Rumah Limas at the Balaputra Dewa state museum in Palembang, the house shown on the 10,000 rupiah note: long dark timber houses raised on posts, with red floor beams, red stairs and tall two-slope terracotta tile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '6e4630', trim: 'a3342a', roof: 'a65a3c', base: '54382a', glass: '241c18', door: '8a2e24' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [5,5,22,13,0] },
      y: 1.8,
      h: 2.9,
      face: { style: 'chalet', bay: 1.9, w: 1.1, h: 0.6, sillAt: 0.2, frame: '8a2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.5, top: 6.4 }
    },
    {
      of: { rect: [5,5,17,8.4,0] },
      y: 5.9,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 44, over: 0.6 }
    },
    {
      of: { rect: [-13,-9,16,12,0] },
      y: 1.8,
      h: 2.9,
      face: { style: 'chalet', bay: 1.9, w: 1.1, h: 0.6, sillAt: 0.2, frame: '8a2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.5, top: 6.4 }
    },
    {
      of: { rect: [-13,-9,11,7.4,0] },
      y: 5.9,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 44, over: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [5,1.65,5], size: [22.4,0.4,13.4], color: 'a3342a' },
    { t: 'box', at: [-5.7,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-5.7,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-5.7,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-2.6428571428571432,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-2.6428571428571432,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-2.6428571428571432,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [0.4142857142857137,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [0.4142857142857137,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [0.4142857142857137,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [3.471428571428569,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [3.471428571428569,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [3.471428571428569,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [6.528571428571428,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [6.528571428571428,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [6.528571428571428,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [9.585714285714285,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [9.585714285714285,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [9.585714285714285,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [12.642857142857139,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [12.642857142857139,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [12.642857142857139,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [15.7,0.75,-1.2000000000000002], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [15.7,0.75,5], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [15.7,0.75,11.2], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-0.9400000000000004,0.15,13.5], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-0.9400000000000004,0.44999999999999996,13.16], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-0.9400000000000004,0.75,12.82], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-0.9400000000000004,1.0499999999999998,12.48], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-0.9400000000000004,1.3499999999999999,12.14], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-0.9400000000000004,1.65,11.8], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,0.15,13.5], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,0.44999999999999996,13.16], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,0.75,12.82], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,1.0499999999999998,12.48], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,1.3499999999999999,12.14], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [10.940000000000001,1.65,11.8], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-13,1.65,-9], size: [16.4,0.4,12.4], color: 'a3342a' },
    { t: 'box', at: [-20.7,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-20.7,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-20.7,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-17.619999999999997,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-17.619999999999997,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-17.619999999999997,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-14.54,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-14.54,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-14.54,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-11.459999999999999,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-11.459999999999999,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-11.459999999999999,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-8.379999999999999,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-8.379999999999999,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-8.379999999999999,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-5.299999999999999,0.75,-14.7], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-5.299999999999999,0.75,-9], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-5.299999999999999,0.75,-3.3], size: [0.34,1.5,0.34], color: '54382a' },
    { t: 'box', at: [-17.32,0.15,-1], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-17.32,0.44999999999999996,-1.34], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-17.32,0.75,-1.6800000000000002], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-17.32,1.0499999999999998,-2.02], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-17.32,1.3499999999999999,-2.3600000000000003], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-17.32,1.65,-2.7], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,0.15,-1], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,0.44999999999999996,-1.34], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,0.75,-1.6800000000000002], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,1.0499999999999998,-2.02], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,1.3499999999999999,-2.3600000000000003], size: [1.8,0.16,0.42], color: 'a3342a' },
    { t: 'box', at: [-8.68,1.65,-2.7], size: [1.8,0.16,0.42], color: 'a3342a' }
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

// Rutland Railway Museum: Rocks by Rail, the Rutland railway museum at Cottesmore: a long grey-green corrugated engine shed with a low gable roof and big end doors, beside sidings of industrial locomotives and ironstone wagons.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rutland_railway_museum',
  title: 'Rutland Railway Museum',
  anchor: [-0.68931565,52.71471562],
  heading: 47.564,
  description: 'Rocks by Rail, the Rutland railway museum at Cottesmore: a long grey-green corrugated engine shed with a low gable roof and big end doors, beside sidings of industrial locomotives and ironstone wagons.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-13.73,6.94],[23.77,6.66],[23.5,-7.79],[-24.22,-7.32],[-24.08,7.26]]}], parts: [] };

const design = {
  tone: { wall: '5f6e5c', trim: '7a8474', roof: '6f7478', base: '55584e', glass: '2a3034', door: '36403a' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 1.4, h: 0.3, sillAt: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', edge: 3, x: 3.8, w: 4, h: 4.6, color: '36403a' },
    { t: 'door', edge: 3, x: 10.4, w: 4, h: 4.6, color: '2e3430' },
    { t: 'box', at: [-27,0.9,12.4], size: [8,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [-25.88,1.25,12.4], size: [5.28,1.7,1.9], color: '5f8a68', deg: 0 },
    { t: 'box', at: [-29.72,1.25,12.4], size: [2.24,2.7,2.5], color: '5f8a68', deg: 0 },
    { t: 'box', at: [-29.72,2.9,12.4], size: [2.32,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-29.72,3.95,12.4], size: [2.48,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-30,0.6,11.35],[-30,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-27,0.6,11.35],[-27,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-24,0.6,11.35],[-24,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'box', at: [-27,0,11.65], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-27,0,13.15], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-14,0.9,12.4], size: [8,0.35,2.4], color: '23211f', deg: 0 },
    { t: 'rods', color: '2f7a48', lines: [[[-15.44,2.3,12.4],[-10.32,2.3,12.4],0.95]] },
    { t: 'rods', color: '1c1b1a', lines: [[[-11.120000000000001,3.1,12.4],[-11.120000000000001,4.3,12.4],0.32]] },
    { t: 'rods', color: '2f7a48', lines: [[[-14,3.1,12.4],[-14,3.8,12.4],0.42]] },
    { t: 'box', at: [-16.64,1.25,12.4], size: [2.4,2.6,2.5], color: '2f7a48', deg: 0 },
    { t: 'box', at: [-16.64,2.6,12.4], size: [1.76,0.8,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-16.64,3.85,12.4], size: [2.72,0.2,2.6], color: '23211f', deg: 0 },
    { t: 'box', at: [-10,0.85,12.4], size: [0.25,0.55,2.5], color: 'a83c30', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-17,0.7,11.35],[-17,0.7,13.450000000000001],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-15,0.7,11.35],[-15,0.7,13.450000000000001],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-13,0.7,11.35],[-13,0.7,13.450000000000001],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-11,0.7,11.35],[-11,0.7,13.450000000000001],0.7]], near: 2 },
    { t: 'box', at: [-14,0,11.65], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-14,0,13.15], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-1,0.9,12.4], size: [8,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [0.1200000000000001,1.25,12.4], size: [5.28,1.7,1.9], color: '9c4a3a', deg: 0 },
    { t: 'box', at: [-3.72,1.25,12.4], size: [2.24,2.7,2.5], color: '9c4a3a', deg: 0 },
    { t: 'box', at: [-3.72,2.9,12.4], size: [2.32,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-3.72,3.95,12.4], size: [2.48,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-4,0.6,11.35],[-4,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-1,0.6,11.35],[-1,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[2,0.6,11.35],[2,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'box', at: [-1,0,11.65], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-1,0,13.15], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0.8,12.4], size: [5,0.3,2.2], color: '23211f', deg: 0 },
    { t: 'box', at: [9,1.1,12.4], size: [4.6,1.6,2.4], color: '7a7e80', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[7.8,0.45,11.35],[7.8,0.45,13.450000000000001],0.45]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[10.2,0.45,11.35],[10.2,0.45,13.450000000000001],0.45]], near: 2 },
    { t: 'box', at: [9,0,11.65], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0,13.15], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [15,0.8,12.4], size: [5,0.3,2.2], color: '23211f', deg: 0 },
    { t: 'box', at: [15,1.1,12.4], size: [4.6,1.6,2.4], color: '7a7e80', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[13.8,0.45,11.35],[13.8,0.45,13.450000000000001],0.45]], near: 2 },
    {
      t: 'rods',
      color: '23211f',
      lines: [[[16.200000000000003,0.45,11.35],[16.200000000000003,0.45,13.450000000000001],0.45]],
      near: 2
    },
    { t: 'box', at: [15,0,11.65], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [15,0,13.15], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [26,0.9,12.4], size: [8,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [27.12,1.25,12.4], size: [5.28,1.7,1.9], color: '3e3a48', deg: 0 },
    { t: 'box', at: [23.28,1.25,12.4], size: [2.24,2.7,2.5], color: '3e3a48', deg: 0 },
    { t: 'box', at: [23.28,2.9,12.4], size: [2.32,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [23.28,3.95,12.4], size: [2.48,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[23,0.6,11.35],[23,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[26,0.6,11.35],[26,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[29,0.6,11.35],[29,0.6,13.450000000000001],0.6]], near: 2 },
    { t: 'box', at: [26,0,11.65], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [26,0,13.15], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-34,0.9,2.4], size: [8,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [-32.88,1.25,2.4], size: [5.28,1.7,1.9], color: '8a3c36', deg: 0 },
    { t: 'box', at: [-36.72,1.25,2.4], size: [2.24,2.7,2.5], color: '8a3c36', deg: 0 },
    { t: 'box', at: [-36.72,2.9,2.4], size: [2.32,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-36.72,3.95,2.4], size: [2.48,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-37,0.6,1.3499999999999999],[-37,0.6,3.45],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-34,0.6,1.3499999999999999],[-34,0.6,3.45],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-31,0.6,1.3499999999999999],[-31,0.6,3.45],0.6]], near: 2 },
    { t: 'box', at: [-34,0,1.65], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-34,0,3.15], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-33,0.8,-2.6], size: [5,0.3,2.2], color: '23211f', deg: 0 },
    { t: 'box', at: [-33,1.1,-2.6], size: [4.6,1.6,2.4], color: '6a4a3a', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-34.2,0.45,-3.6500000000000004],[-34.2,0.45,-1.55],0.45]], near: 2 },
    {
      t: 'rods',
      color: '23211f',
      lines: [[[-31.800000000000004,0.45,-3.6500000000000004],[-31.800000000000004,0.45,-1.55],0.45]],
      near: 2
    },
    { t: 'box', at: [-33,0,-3.35], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-33,0,-1.85], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-6,0.9,17.6], size: [8,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [-4.88,1.25,17.6], size: [5.28,1.7,1.9], color: '35594a', deg: 0 },
    { t: 'box', at: [-8.72,1.25,17.6], size: [2.24,2.7,2.5], color: '35594a', deg: 0 },
    { t: 'box', at: [-8.72,2.9,17.6], size: [2.32,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-8.72,3.95,17.6], size: [2.48,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-9,0.6,16.55],[-9,0.6,18.650000000000002],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-6,0.6,16.55],[-6,0.6,18.650000000000002],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-3,0.6,16.55],[-3,0.6,18.650000000000002],0.6]], near: 2 },
    { t: 'box', at: [-6,0,16.85], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-6,0,18.35], size: [10,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [5,0.8,17.6], size: [5,0.3,2.2], color: '23211f', deg: 0 },
    { t: 'box', at: [5,1.1,17.6], size: [4.6,1.6,2.4], color: '8a5a3a', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[3.8,0.45,16.55],[3.8,0.45,18.650000000000002],0.45]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[6.2,0.45,16.55],[6.2,0.45,18.650000000000002],0.45]], near: 2 },
    { t: 'box', at: [5,0,16.85], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [5,0,18.35], size: [6,0.12,0.12], color: '6b625a', deg: 0, near: 2 }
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

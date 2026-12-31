// Takarazuka Grand Theater: The Takarazuka Grand Theater on the Muko River: pale grey-white walls under red tile hip roofs, an octagonal tower with a red pyramid roof, a long auditorium roof with three round dormers and lower wings stepping away to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'takarazuka_grand_theater',
  title: 'Takarazuka Grand Theater',
  anchor: [135.3462215,34.80729319],
  heading: 26.565,
  description: 'The Takarazuka Grand Theater on the Muko River: pale grey-white walls under red tile hip roofs, an octagonal tower with a red pyramid roof, a long auditorium roof with three round dormers and lower wings stepping away to the west.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'bcbab2', trim: 'c9c6bc', base: 'a5a299', roof: 'a65443', glass: '2e3a42', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-8,13.5,54,45,0] },
      h: 22,
      floors: 4,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      faces: {
        "0": { style: 'modern', bay: 8, w: 1.3, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70', rows: { "0": 'shop' } }
      },
      roof: { type: 'hip', pitch: 19, over: 1.3 }
    },
    {
      of: { ring: [[32,-23],[46,-24],[53,-20],[55,-13],[68,5],[66,28],[50,42],[32,41]] },
      h: 27,
      floors: 7,
      face: { style: 'modern', bay: 5.5, w: 1.1, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[32.5,-22.5],[46,-23.5],[52.6,-19.6],[54.6,-12.8],[67.5,5.2],[65.6,27.7],[49.8,41.5],[32.5,40.5]] },
      y: 27,
      h: 3.2,
      floors: 1,
      base: false,
      cornice: 'eaves',
      color: 'c9c6bc',
      face: { style: 'ribbon', ribbon: true, h: 0.6, sillAt: 0.22, glass: '303c44' },
      roof: { type: 'hip', pitch: 16, over: 1.6 }
    },
    {
      of: { circle: [23.5,31,10,8,22.5] },
      y: 0.05,
      h: 37,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      color: 'c9c6bc',
      roof: { type: 'pyramid', rise: 8.5, over: 1.4, finial: 'spire' }
    },
    {
      of: { rect: [-15,39.75,28,8.5,0] },
      y: 0.02,
      h: 17.5,
      floors: 4,
      face: 'blank',
      base: false,
      cornice: 'none',
      faces: {
        "0": {
          style: 'ribbon',
          ribbon: true,
          h: 0.55,
          sillAt: 0.3,
          glass: '2b343a',
          skip: [0,1,2],
          rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
        }
      },
      roof: { type: 'hip', pitch: 14, over: 1.4 }
    },
    {
      of: { rect: [-0.5,-17,67,18,0] },
      y: 0.04,
      h: 15,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      roof: { type: 'hip', pitch: 20, over: 1.1 }
    },
    {
      of: { rect: [18,-32.5,24,15,0] },
      y: 0.06,
      h: 12,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      roof: { type: 'hip', pitch: 22, over: 1.1 }
    },
    {
      of: { rect: [-48,-11,28,38,0] },
      y: 0.03,
      h: 15,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      roof: { type: 'hip', pitch: 22, over: 1.2 }
    },
    {
      of: { rect: [-46.25,21,23.5,30,0] },
      y: 0.07,
      h: 17.5,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'band',
      corniceColor: 'a65443',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-47.5,22,15,26,0] },
      y: 17.5,
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 1.1 }
    },
    {
      of: { rect: [-46.25,21,23.5,30,0] },
      y: 17.5,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1 }
    },
    {
      of: { circle: [-64.5,25,5.8,8,22.5] },
      y: 0.08,
      h: 19,
      floors: 4,
      face: { style: 'modern', bay: 3, w: 0.9, h: 0.5, lights: [1,2], glass: '2e3a42', frame: '6a6e70' },
      base: false,
      cornice: 'eaves',
      color: 'c9c6bc',
      roof: { type: 'pyramid', rise: 3.4, over: 1.3 }
    }
  ],
  parts: [
    { t: 'cupola', at: [-64.5,25], y: 21.5, r: 1.7, drum: 1.8, rise: 1.3, shape: 'pyramid', n: 8, dome: 'a65443' },
    { t: 'box', at: [-6,22.6,33.6], size: [3.2,1.4,4], color: 'c9c6bc' },
    { t: 'turned', at: [-6,33.6], color: 'a65443', layers: [[24,2],[24.9,1.6],[25.5,0.4]] },
    { t: 'box', at: [-6,22.9,35.66], size: [2,1,0.08], color: '2e3a42', near: 1 },
    { t: 'box', at: [-1,22.6,33.6], size: [3.2,1.4,4], color: 'c9c6bc' },
    { t: 'turned', at: [-1,33.6], color: 'a65443', layers: [[24,2],[24.9,1.6],[25.5,0.4]] },
    { t: 'box', at: [-1,22.9,35.66], size: [2,1,0.08], color: '2e3a42', near: 1 },
    { t: 'box', at: [4,22.6,33.6], size: [3.2,1.4,4], color: 'c9c6bc' },
    { t: 'turned', at: [4,33.6], color: 'a65443', layers: [[24,2],[24.9,1.6],[25.5,0.4]] },
    { t: 'box', at: [4,22.9,35.66], size: [2,1,0.08], color: '2e3a42', near: 1 },
    {
      t: 'rods',
      color: '5a4a44',
      lines: [
        [[-12,29.4,13.5],[-12,30.6,13.5],0.1],
        [[-10.2,29.4,13.5],[-10.2,30.6,13.5],0.1],
        [[-8.4,29.4,13.5],[-8.4,30.6,13.5],0.1],
        [[-6.6,29.4,13.5],[-6.6,30.6,13.5],0.1],
        [[-4.8,29.4,13.5],[-4.8,30.6,13.5],0.1],
        [[-3,29.4,13.5],[-3,30.6,13.5],0.1],
        [[-1.1999999999999993,29.4,13.5],[-1.1999999999999993,30.6,13.5],0.1],
        [[0.5999999999999996,29.4,13.5],[0.5999999999999996,30.6,13.5],0.1],
        [[2.4000000000000004,29.4,13.5],[2.4000000000000004,30.6,13.5],0.1],
        [[4.199999999999999,29.4,13.5],[4.199999999999999,30.6,13.5],0.1],
        [[6,29.4,13.5],[6,30.6,13.5],0.1],
        [[7.800000000000001,29.4,13.5],[7.800000000000001,30.6,13.5],0.1],
        [[9.600000000000001,29.4,13.5],[9.600000000000001,30.6,13.5],0.1],
        [[11.400000000000002,29.4,13.5],[11.400000000000002,30.6,13.5],0.1]
      ],
      near: 1
    },
    { t: 'box', at: [23.5,32,40.35], size: [1.6,3.6,0.2], color: '2b3238' },
    { t: 'box', at: [23.5,8,40.35], size: [4.2,2.6,0.2], color: '2b3238' },
    { t: 'box', at: [-26.5,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-23.2,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-19.9,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-16.6,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-13.3,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-10,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-6.700000000000003,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'box', at: [-3.400000000000002,1,44.08], size: [0.3,13,0.18], color: 'aeaba2', near: 1 },
    { t: 'sign', at: [58.2,35.2], deg: -41, y: 22, h: 1.6, w: 11, text: 'TAKARAZUKA', color: '4a4642' },
    { t: 'box', at: [40,17.5,41.9], size: [5,0.5,2], color: 'a65443' },
    { t: 'box', at: [40,15.6,41.4], size: [3.4,1.9,0.4], color: '2e3a42' }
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

// Barona Resort & Casino: Barona Resort casino, styled as a ranch barn: long green metal roofs, white cupolas with red caps, and a yellow entrance gable with three arched windows over a green porch with a stone base and a water wheel by the pond.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barona_resort_and_casino',
  title: 'Barona Resort & Casino',
  anchor: [-116.87400632,32.93974069],
  heading: 26.565,
  description: 'Barona Resort casino, styled as a ranch barn: long green metal roofs, white cupolas with red caps, and a yellow entrance gable with three arched windows over a green porch with a stone base and a water wheel by the pond.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-106.56,52.62],[-103.53,62.59],[-99.16,61.25],[-96.7,70.11],[-76.86,71.67],[-75.74,61.02],[4.17,67.3],[6.4,88.59],[27.36,86.24],[24.67,64.61],[41.03,62.59],[42.26,71.78],[70.84,68.98],[68.6,49.93],[93.14,46.34],[85.97,1.18],[111.74,-1.62],[108.72,-30.65],[78.46,-27.28],[75.55,-53.28],[79.69,-53.96],[77.79,-68.97],[81.49,-69.42],[78.91,-86.9],[45.18,-83.77],[44.61,-87.69],[-0.99,-82.53],[-1.66,-88.36],[-45.03,-83.2],[-43.35,-66.95],[-86.16,-62.36],[-85.26,-54.4],[-73.72,-55.97],[-62.96,37.82],[-103.75,41.97],[-104.09,40.18],[-109.58,41.52],[-108.68,44.44],[-110.93,45],[-108.79,53.18]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  ground: false,
  tone: { wall: 'b08a68', trim: 'eee9dc', roof: '5f8676', base: '9a8266', glass: '39464c', door: '3c2a20' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 1,
      face: { style: 'modern', bay: 7, w: 2.4, h: 0.45 },
      base: { h: 1.2, out: 0.2, color: '9a8266' },
      cornice: 'band',
      corniceColor: 'eee9dc',
      roof: { type: 'flat', parapet: 0.8, color: '6d8a7c' }
    },
    {
      of: { rect: [-38,-28,56,30,0] },
      y: 7,
      h: 1.6,
      cornice: 'eaves',
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 1 }
    },
    {
      of: { rect: [-35,26,60,32,0] },
      y: 7,
      h: 1.6,
      cornice: 'eaves',
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 1 }
    },
    {
      of: { rect: [40,-62,62,30,0] },
      y: 7,
      h: 1.6,
      cornice: 'eaves',
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 1 }
    },
    {
      of: { rect: [55,14,30,62,0] },
      y: 7,
      h: 1.6,
      cornice: 'eaves',
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 1 }
    },
    {
      of: { rect: [-8,-62,44,30,0] },
      y: 7,
      h: 1.6,
      cornice: 'eaves',
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 1 }
    },
    {
      of: { rect: [104,-16,12,24,0] },
      h: 12.5,
      floors: 1,
      color: 'd9b566',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'eee9dc',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.9, color: '5f8676', gableColor: 'd9b566', maxGable: 22 }
    },
    {
      of: { rect: [114.5,-16,9,28,0] },
      y: 4.6,
      h: 0.6,
      color: 'eee9dc',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.9 }
    }
  ],
  parts: [
    { t: 'box', at: [118.5,0,-29], size: [1.3,4.6,1.3], color: '9a8266', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [118.5,0,-22], size: [1.3,4.6,1.3], color: '9a8266', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [118.5,0,-16], size: [1.3,4.6,1.3], color: '9a8266', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [118.5,0,-10], size: [1.3,4.6,1.3], color: '9a8266', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [118.5,0,-3], size: [1.3,4.6,1.3], color: '9a8266', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [119.1,4.7,-16], size: [0.25,1.3,9], color: 'f4f1e6', slot: 'wall', deg: 0 },
    { t: 'box', at: [119.25,5.05,-16], size: [0.1,0.55,6.6], color: '3a3330', slot: 'wall', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '2f3c40',
      faces: [
        [[110.1,8.4,-18.599999999999998],[110.1,8.4,-21.8],[110.1,12.4,-21.8],[110.1,13.6,-20.2],[110.1,12.4,-18.599999999999998]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '2f3c40',
      faces: [[[110.1,8.4,-14.4],[110.1,8.4,-17.6],[110.1,13.8,-17.6],[110.1,15,-16],[110.1,13.8,-14.4]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '2f3c40',
      faces: [
        [[110.1,8.4,-10.200000000000001],[110.1,8.4,-13.4],[110.1,12.4,-13.4],[110.1,13.6,-11.8],[110.1,12.4,-10.200000000000001]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[121.5,3.6,5.6],[121.5,6.145584412271571,4.545584412271571],0.3],
        [[121.5,3.6,2],[121.5,3.6,5.6],0.12],
        [[121.5,6.145584412271571,4.545584412271571],[121.5,7.2,2],0.3],
        [[121.5,3.6,2],[121.5,6.145584412271571,4.545584412271571],0.12],
        [[121.5,7.2,2],[121.5,6.145584412271571,-0.545584412271571],0.3],
        [[121.5,3.6,2],[121.5,7.2,2],0.12],
        [[121.5,6.145584412271571,-0.545584412271571],[121.5,3.6000000000000005,-1.6],0.3],
        [[121.5,3.6,2],[121.5,6.145584412271571,-0.545584412271571],0.12],
        [[121.5,3.6000000000000005,-1.6],[121.5,1.0544155877284291,-0.5455844122715718],0.3],
        [[121.5,3.6,2],[121.5,3.6000000000000005,-1.6],0.12],
        [[121.5,1.0544155877284291,-0.5455844122715718],[121.5,0,1.9999999999999993],0.3],
        [[121.5,3.6,2],[121.5,1.0544155877284291,-0.5455844122715718],0.12],
        [[121.5,0,1.9999999999999993],[121.5,1.0544155877284282,4.5455844122715705],0.3],
        [[121.5,3.6,2],[121.5,0,1.9999999999999993],0.12],
        [[121.5,1.0544155877284282,4.5455844122715705],[121.5,3.599999999999999,5.6],0.3],
        [[121.5,3.6,2],[121.5,1.0544155877284282,4.5455844122715705],0.12]
      ],
      color: '3f3128',
      near: 1
    },
    { t: 'box', at: [121,0,2], size: [1.4,3.6,1], color: '7a6a56', slot: 'wall', deg: 0 },
    { t: 'box', at: [60,12,-62], size: [3.4,3,3.4], color: 'eee9dc', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [60,-62],
      layers: [[15,2.4],[15.3,2.4],[16.6,1.6],[17.8,0.6],[19,0.08]],
      color: 'a4463a',
      slot: 'wall',
      n: 8,
      near: 1
    },
    { t: 'box', at: [-38,13,-28], size: [3.4,3,3.4], color: 'eee9dc', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-38,-28],
      layers: [[16,2.4],[16.3,2.4],[17.6,1.6],[18.8,0.6],[20,0.08]],
      color: 'a4463a',
      slot: 'wall',
      n: 8,
      near: 1
    },
    { t: 'box', at: [104,19.6,-16], size: [3.4,3,3.4], color: 'eee9dc', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [104,-16],
      layers: [[22.6,2.4],[22.900000000000002,2.4],[24.200000000000003,1.6],[25.400000000000002,0.6],[26.6,0.08]],
      color: 'a4463a',
      slot: 'wall',
      n: 8,
      near: 1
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

// The Courthouse That Outlasted Its County Seat: Narrow two-storey frame courthouse with a long wooden stair to an upper porch under a low front gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'snelling_california',
  title: 'The Courthouse That Outlasted Its County Seat',
  anchor: [-120.4375134,37.5197645],
  heading: 0.352732,
  description: 'Narrow two-storey frame courthouse with a long wooden stair to an upper porch under a low front gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eadcb0', trim: 'eeeade', roof: '8a7a68', base: 'e6e2d4', glass: '2e3438', door: 'e6d9b4', wall2: 'e9e6da' },
  mat: { wall: 'wood_painted_lap', wall2: 'plaster_lime', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,-0.09999999999999964,7.8,18.8,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.2, w: 0.9, h: 0.45 },
      faces: { "0": 'blank' },
      roof: { type: 'flat' },
      cornice: 'band'
    },
    {
      of: { rect: [0,-1.1,7.8,16.8,0] },
      y: 2.9,
      h: 2.95,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.6, lights: [2,3] },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', at: [0,7.33], y: 2.9, w: 1.9, h: 2.5, color: 'e6d9b4' },
    { t: 'window', head: 'flat', at: [-2.55,7.33], y: 3.7, w: 1, h: 1.6, lights: [2,2] },
    { t: 'window', head: 'flat', at: [2.55,7.33], y: 3.7, w: 1, h: 1.6, lights: [2,2] },
    { t: 'window', head: 'flat', at: [3,9.32], y: 1.15, w: 0.8, h: 0.8 },
    {
      t: 'sheet',
      faces: [
        [[-4.42,5.62,7.2],[-4.42,5.62,9.95],[0,7.95,9.95],[0,7.95,7.2]],
        [[4.42,5.62,9.95],[4.42,5.62,7.2],[0,7.95,7.2],[0,7.95,9.95]]
      ],
      color: '8a7a68',
      slot: 'roof'
    },
    { t: 'sheet', faces: [[[-3.95,5.72,9.55],[3.95,5.72,9.55],[0,7.74,9.55]]], color: 'eadcb0', slot: 'wall' },
    { t: 'box', at: [0,5.5,9.5], size: [8.1,0.26,0.3], color: 'eeeade', slot: 'paint' },
    {
      t: 'rods',
      lines: [
        [[-4.42,5.53,9.93],[0,7.86,9.93],0.09],
        [[4.42,5.53,9.93],[0,7.86,9.93],0.09],
        [[-4.42,5.57,7.2],[-4.42,5.57,9.93],0.06],
        [[4.42,5.57,7.2],[4.42,5.57,9.93],0.06]
      ],
      color: 'eeeade'
    },
    { t: 'box', at: [0,2.82,8.4], size: [7.9,0.14,2], color: 'b9b4a4', slot: 'paint' },
    { t: 'box', at: [-3.75,2.95,9.3], size: [0.17,2.5,0.17], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-1.3,2.95,9.3], size: [0.17,2.5,0.17], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [1.3,2.95,9.3], size: [0.17,2.5,0.17], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [3.75,2.95,9.3], size: [0.17,2.5,0.17], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-2.52,3.85,9.32], size: [2.4,0.09,0.09], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-3.6,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-3.33,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-3.06,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-2.79,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-2.52,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-2.25,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-1.98,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-1.71,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [-1.44,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [2.52,3.85,9.32], size: [2.4,0.09,0.09], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [1.44,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [1.71,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [1.98,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [2.25,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [2.52,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [2.79,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [3.06,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [3.33,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [3.6,2.95,9.32], size: [0.07,0.9,0.07], color: 'eeeade', slot: 'paint' },
    { t: 'box', at: [0,0,14.120000000000001], size: [2.3,0.19333333333333333,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,13.79], size: [2.3,0.38666666666666666,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,13.46], size: [2.3,0.58,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,13.13], size: [2.3,0.7733333333333333,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,12.8], size: [2.3,0.9666666666666667,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,12.47], size: [2.3,1.16,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,12.14], size: [2.3,1.3533333333333333,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,11.81], size: [2.3,1.5466666666666666,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,11.48], size: [2.3,1.74,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,11.15], size: [2.3,1.9333333333333333,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,10.82], size: [2.3,2.1266666666666665,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,10.49], size: [2.3,2.32,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,10.16], size: [2.3,2.513333333333333,0.33], color: '7c7468', slot: 'paint' },
    { t: 'box', at: [0,0,9.83], size: [2.3,2.7066666666666666,0.33], color: '6e665c', slot: 'paint' },
    { t: 'box', at: [0,0,9.5], size: [2.3,2.9,0.33], color: '7c7468', slot: 'paint' },
    {
      t: 'rods',
      lines: [
        [[-1.22,3.9,9.4],[-1.22,1.05,14.3],0.07],
        [[-1.22,0,14.3],[-1.22,1.1,14.3],0.08],
        [[-1.22,1.6,11.9],[-1.22,2.5,11.9],0.06],
        [[1.22,3.9,9.4],[1.22,1.05,14.3],0.07],
        [[1.22,0,14.3],[1.22,1.1,14.3],0.08],
        [[1.22,1.6,11.9],[1.22,2.5,11.9],0.06]
      ],
      color: '4a443c'
    },
    { t: 'box', at: [-3.2,0,13.6], size: [0.1,1.1,0.1], color: '6a5a48', slot: 'paint' },
    { t: 'box', at: [-1.9,0,13.6], size: [0.1,1.1,0.1], color: '6a5a48', slot: 'paint' },
    { t: 'box', at: [-2.55,0.75,13.6], size: [1.7,0.6,0.08], color: '34382e', slot: 'paint' },
    { t: 'sign', at: [-2.55,13.66], y: 0.85, h: 0.16, text: 'MERCED COUNTY\nMUNICIPAL COURT', color: 'e8e4d4', w: 1.55 }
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

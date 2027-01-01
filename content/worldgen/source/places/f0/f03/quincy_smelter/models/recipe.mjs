// Quincy Smelter: The Quincy Smelter on the Portage waterfront at Hancock: a huddle of weathered red brick furnace houses with arched windows and dark board-sided sheds under rusty gabled roofs, some of them bare to the rafters, around a tall slender brick stack.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quincy_smelter',
  title: 'Quincy Smelter',
  anchor: [-88.56355882,47.12530473],
  heading: -1,
  description: 'The Quincy Smelter on the Portage waterfront at Hancock: a huddle of weathered red brick furnace houses with arched windows and dark board-sided sheds under rusty gabled roofs, some of them bare to the rafters, around a tall slender brick stack.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c5244', wall2: '6a4c3a', trim: 'b8a890', roof: '625650', base: '7e5c50', glass: '26303a', door: '4a3428' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_sandstone_raw' },
  masses: [
    {
      of: { rect: [-20,12.5,26,19,0] },
      h: 6.4,
      color: '6a4c3a',
      y: 0.02,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.2, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.4, color: '625650' },
      slot: 'wall2'
    },
    {
      of: { rect: [-19.5,-9,27,24,0] },
      h: 8.2,
      color: '8c5244',
      y: 0.02,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.62, frame: 'd0c8b8' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.4, color: '625650' }
    },
    {
      of: { rect: [6,-9,24,24,0] },
      y: 0.02,
      h: 7.4,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.62, frame: 'd0c8b8' },
      floors: 1,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [26.5,-11.5,17,19,0] },
      h: 6.8,
      color: '6a4c3a',
      y: 0.02,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.2, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.4, color: '625650' },
      slot: 'wall2'
    },
    {
      of: { rect: [1.5,-36.5,30,15,0] },
      h: 5.6,
      color: '6a4c3a',
      y: 0.02,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.2, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.4, color: '625650' },
      slot: 'wall2'
    },
    {
      of: { rect: [6.5,0.8,5.5,5.5,0] },
      y: 0.04,
      h: 10.5,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.62, frame: 'd0c8b8' },
      floors: 2,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6.5,0.8,5.1,5.1,0] },
      y: 10.5,
      h: 3.4,
      slot: 'wall2',
      color: '6a4c3a',
      face: { style: 'mill', bay: 2.4, w: 0.8, h: 0.5 },
      floors: 1,
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    }
  ],
  parts: [
    {
      t: 'rods',
      lines: [
        [[-5,8,-20.5],[-5,12,-9],0.16],
        [[-5,12,-9],[-5,8,2.6],0.16],
        [[-5,8,-9],[-5,12,-9],0.1],
        [[-1.2999999999999998,8,-20.5],[-1.2999999999999998,12,-9],0.16],
        [[-1.2999999999999998,12,-9],[-1.2999999999999998,8,2.6],0.16],
        [[-1.2999999999999998,8,-9],[-1.2999999999999998,12,-9],0.1],
        [[2.4000000000000004,8,-20.5],[2.4000000000000004,12,-9],0.16],
        [[2.4000000000000004,12,-9],[2.4000000000000004,8,2.6],0.16],
        [[2.4000000000000004,8,-9],[2.4000000000000004,12,-9],0.1],
        [[6.100000000000001,8,-20.5],[6.100000000000001,12,-9],0.16],
        [[6.100000000000001,12,-9],[6.100000000000001,8,2.6],0.16],
        [[6.100000000000001,8,-9],[6.100000000000001,12,-9],0.1],
        [[9.8,8,-20.5],[9.8,12,-9],0.16],
        [[9.8,12,-9],[9.8,8,2.6],0.16],
        [[9.8,8,-9],[9.8,12,-9],0.1],
        [[13.5,8,-20.5],[13.5,12,-9],0.16],
        [[13.5,12,-9],[13.5,8,2.6],0.16],
        [[13.5,8,-9],[13.5,12,-9],0.1],
        [[17.200000000000003,8,-20.5],[17.200000000000003,12,-9],0.16],
        [[17.200000000000003,12,-9],[17.200000000000003,8,2.6],0.16],
        [[17.200000000000003,8,-9],[17.200000000000003,12,-9],0.1],
        [[-5,12,-9],[17.2,12,-9],0.18],
        [[-5,10,-15],[17.2,10,-15],0.12],
        [[-5,10,-3],[17.2,10,-3],0.12]
      ],
      color: '4a3a32',
      near: 1
    },
    { t: 'turned', at: [-1.5,9], n: 16, layers: [[0,2.1],[6,1.95],[6.3,1.75]], color: 'a08a74' },
    {
      t: 'turned',
      at: [-1.5,9],
      n: 16,
      layers: [[6.3,1.72],[34,1.2],[34.2,1.42],[35.4,1.42],[35.5,1.05]],
      color: '8a4c3c'
    },
    { t: 'turned', at: [-1.5,9], n: 16, layers: [[35.4,1.45],[37,1.4]], color: '3a2e2a' },
    {
      t: 'wall',
      path: [[10,8],[24,8],[30,3]],
      thick: 0.6,
      h: [4.8,3.6,2.4],
      ragged: 0.35,
      color: '8c5244',
      holes: [{"edge":0,"n":3,"w":1.6,"h":1.7,"sill":0.9,"head":"round"}]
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

// Yarmouth Castle: Yarmouth Castle: the squat square Tudor fort on the Solent shore, sheer grey-green stone walls with a plain parapet, a few low gun ports, the open gun platform with cannon on the sea side and tiled lodgings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yarmouth_castle',
  title: 'Yarmouth Castle',
  anchor: [-1.5001769,50.7066776],
  heading: -0.220322,
  description: 'Yarmouth Castle: the squat square Tudor fort on the Solent shore, sheer grey-green stone walls with a plain parapet, a few low gun ports, the open gun platform with cannon on the sea side and tiled lodgings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f8975', wall2: '955f4a', trim: 'a9a28d', roof: '9a5640', base: '726d5f', glass: '2b2d2d', door: '3a3128' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-15.1,-10.6],[14.4,-10.6],[14.4,-0.6],[-4.5,-0.6],[-4.5,7.6],[-15.1,7.6]] },
      h: 8.2,
      floors: [4.2,4],
      face: 'blank',
      base: { h: 1.2, out: 0.45 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: { h: 1.1, t: 1 }, color: '7d7c68' }
    },
    {
      of: { rect: [5,3.5,18.6,8,0] },
      h: 8.6,
      floors: [3,2.8,2.8],
      slot: 'wall',
      face: { style: 'tudor', bay: 3.8, w: 0.9, h: 0.45 },
      faces: { "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [12.6,7.2,3.4,6.6,0] },
      y: 0.02,
      h: 8,
      floors: [4,4],
      slot: 'wall2',
      face: { style: 'tudor', bay: 3, w: 0.8, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25 }
    }
  ],
  parts: [
    { t: 'box', at: [-10.5,2.6,-10.68], size: [1.5,0.95,0.25], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-10.5,3.55,-10.74], size: [1.9,0.3,0.3], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [-3.5,2.6,-10.68], size: [1.5,0.95,0.25], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.5,3.55,-10.74], size: [1.9,0.3,0.3], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [3.5,2.6,-10.68], size: [1.5,0.95,0.25], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.5,3.55,-10.74], size: [1.9,0.3,0.3], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [10,2.6,-10.68], size: [1.5,0.95,0.25], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [10,3.55,-10.74], size: [1.9,0.3,0.3], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [-15.2,2.6,-6], size: [0.25,0.95,1.5], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-15.25,3.55,-6], size: [0.3,0.3,1.9], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [-15.2,2.6,0], size: [0.25,0.95,1.5], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-15.25,3.55,0], size: [0.3,0.3,1.9], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [-15.2,2.6,4.5], size: [0.25,0.95,1.5], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-15.25,3.55,4.5], size: [0.3,0.3,1.9], color: 'a9a28d', deg: 0 },
    { t: 'box', at: [-8,6.2,-10.66], size: [4.4,1.2,0.14], color: '955f4a', deg: 0 },
    { t: 'box', at: [9.5,5.4,-10.66], size: [2.6,1.6,0.14], color: '955f4a', deg: 0 },
    { t: 'box', at: [-11,8.2,-7.6], size: [1.1,0.55,1.5], color: '6a4a32', deg: 0 },
    { t: 'rods', lines: [[[-11,8.95,-6.9],[-11,9.05,-9.9],0.22]], color: '2a2a2a' },
    { t: 'box', at: [-4,8.2,-7.6], size: [1.1,0.55,1.5], color: '6a4a32', deg: 0 },
    { t: 'rods', lines: [[[-4,8.95,-6.9],[-4,9.05,-9.9],0.22]], color: '2a2a2a' },
    { t: 'box', at: [3,8.2,-7.6], size: [1.1,0.55,1.5], color: '6a4a32', deg: 0 },
    { t: 'rods', lines: [[[3,8.95,-6.9],[3,9.05,-9.9],0.22]], color: '2a2a2a' },
    { t: 'box', at: [10,8.2,-7.6], size: [1.1,0.55,1.5], color: '6a4a32', deg: 0 },
    { t: 'rods', lines: [[[10,8.95,-6.9],[10,9.05,-9.9],0.22]], color: '2a2a2a' },
    { t: 'flag', at: [-13.6,-9.2], y: 8.2, h: 7, color: 'a33b34' },
    { t: 'chimneys', at: [[0,3.5,13.4,1.2,0.9],[10,3.5,13.4,1.2,0.9]], color: '955f4a' }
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
